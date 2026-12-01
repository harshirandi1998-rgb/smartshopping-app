const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const pool = require('./src/db');

const app = express();
app.use(cors());
app.use(express.json());

// Serve uploaded product images statically from /uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

console.log('SERVER FILE LOADED: SMART SHOPPING BACKEND');

app.get('/api/test', (req, res) => {
    res.json({
        message: 'Smart Shopping API is working',
        registerRoute: 'Check POST /api/auth/register'
    });
});

// Database connection test
pool.getConnection()
  .then((conn) => {
    console.log('MySQL Connected to smart_shopping_db!');
    conn.release();
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
  });

// Login endpoint (email or phone + password)
app.post('/api/auth/login', async (req, res) => {
  try {
    const { identifier, email, password } = req.body;
    const loginId = (identifier || email || '').trim().toLowerCase();

    if (!loginId || !password) {
      return res.status(400).json({ message: 'Email/phone and password are required' });
    }

    const [rows] = await pool.query(
      'SELECT user_id, full_name, email, phone, password_hash, budget_limit, created_at FROM users WHERE LOWER(email) = ? OR phone = ? LIMIT 1',
      [loginId, (identifier || email || '').trim()]
    );

    if (!rows.length) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = rows[0];
    const isValidPassword = user.password_hash === password;

    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const { password_hash, ...safeUser } = user;
    res.json({
      message: 'Login successful',
      user: safeUser
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Register new user endpoint
app.post('/api/auth/register', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { full_name, email, phone, password, budget_limit = 5000.00 } = req.body;

    const cleanName = (full_name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPhone = phone ? String(phone).trim() : null;
    const cleanBudget = Number.isFinite(Number(budget_limit)) ? Number(budget_limit) : 5000.00;

    if (!cleanName || !cleanEmail || !password) {
      return res.status(400).json({ message: 'Full name, email, and password are required' });
    }

    const [existing] = await conn.query(
      'SELECT user_id FROM users WHERE email = ? LIMIT 1',
      [cleanEmail]
    );

    if (existing.length) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO users (full_name, email, phone, password_hash, budget_limit)
       VALUES (?, ?, ?, ?, ?)`,
      [cleanName, cleanEmail, cleanPhone, password, cleanBudget]
    );

    const newUserId = result.insertId;

    await conn.query(
      'INSERT INTO shopping_lists (user_id, title) VALUES (?, ?)',
      [newUserId, 'My Shopping List']
    );

    await conn.commit();

    res.status(201).json({
      message: 'Account created successfully',
      user: {
        user_id: newUserId,
        full_name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        budget_limit: cleanBudget
      }
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// Get all registered users (without password_hash)
app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT user_id, full_name, email, phone, budget_limit, created_at FROM users ORDER BY user_id DESC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Products list (search & category filter)
app.get('/api/products', async (req, res) => {
  try {
    const { category, search } = req.query;
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (search) {
      sql += ' AND (name LIKE ? OR barcode LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Single product details
app.get('/api/products/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM products WHERE product_id = ?',
      [req.params.id]
    );

    if (!rows.length) return res.status(404).json({ message: 'Product not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user's shopping lists
app.get('/api/lists/:userId', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM shopping_lists WHERE user_id = ? ORDER BY created_at DESC',
      [req.params.userId]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Shopping list items

// Get customer cart
app.get('/api/cart/:userId', async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }

    const [rows] = await pool.query(`
      SELECT
        sli.item_id AS cart_item_id,
        sli.list_id,
        sli.quantity,
        p.product_id,
        p.barcode,
        p.name,
        p.category,
        p.unit_price AS price,
        p.weight_grams,
        p.stock_qty,
        p.image_url,
        (sli.quantity * p.unit_price) AS line_total
      FROM shopping_list_items sli
      JOIN shopping_lists sl ON sli.list_id = sl.list_id
      JOIN products p ON sli.product_id = p.product_id
      WHERE sl.user_id = ?
      ORDER BY sli.item_id DESC
    `, [userId]);

    res.json(rows);

  } catch (err) {
    console.error('Get cart error:', err);
    res.status(500).json({ message: 'Failed to load cart' });
  }
});

// Add item to cart
app.post('/api/cart', async (req, res) => {
  try {
    const { user_id, product_id } = req.body;
    const quantity = Number(req.body.quantity ?? 1);

    if (
      !Number.isInteger(Number(user_id)) ||
      Number(user_id) <= 0 ||
      !Number.isInteger(Number(product_id)) ||
      Number(product_id) <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({ message: 'Invalid cart information' });
    }

    // Check product and available stock
    const [products] = await pool.query(
      'SELECT product_id, stock_qty FROM products WHERE product_id = ?',
      [product_id]
    );

    if (!products.length) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const stockQty = Number(products[0].stock_qty);

    if (stockQty < quantity) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    // Find customer's existing shopping list
    const [lists] = await pool.query(
      `SELECT list_id
       FROM shopping_lists
       WHERE user_id = ?
       ORDER BY list_id ASC
       LIMIT 1`,
      [user_id]
    );

    let targetListId;

    if (!lists.length) {
      const [newList] = await pool.query(
        'INSERT INTO shopping_lists (user_id, title) VALUES (?, ?)',
        [user_id, 'My Shopping List']
      );

      targetListId = newList.insertId;
    } else {
      targetListId = lists[0].list_id;
    }

    // Check existing quantity
    const [existing] = await pool.query(
      `SELECT item_id, quantity
       FROM shopping_list_items
       WHERE list_id = ? AND product_id = ?`,
      [targetListId, product_id]
    );

    if (existing.length) {
      const newQuantity = Number(existing[0].quantity) + quantity;

      if (newQuantity > stockQty) {
        return res.status(400).json({
          message: 'Requested quantity exceeds available stock'
        });
      }

      await pool.query(
        'UPDATE shopping_list_items SET quantity = ? WHERE item_id = ?',
        [newQuantity, existing[0].item_id]
      );

    } else {
      await pool.query(
        `INSERT INTO shopping_list_items (list_id, product_id, quantity)
         VALUES (?, ?, ?)`,
        [targetListId, product_id, quantity]
      );
    }

    res.status(201).json({
      message: 'Product added to cart successfully',
      list_id: targetListId
    });

  } catch (err) {
    console.error('Add cart error:', err);
    res.status(500).json({ message: 'Failed to add product to cart' });
  }
});

// Update cart item quantity
app.put('/api/cart/:cartItemId', async (req, res) => {
  try {
    const cartItemId = Number(req.params.cartItemId);
    const quantity = Number(req.body.quantity);
    const userId = Number(req.body.user_id);

    if (
      !Number.isInteger(cartItemId) ||
      cartItemId <= 0 ||
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      return res.status(400).json({ message: 'Invalid quantity or user ID' });
    }

    const [items] = await pool.query(`
      SELECT sli.item_id, p.stock_qty
      FROM shopping_list_items sli
      JOIN shopping_lists sl ON sli.list_id = sl.list_id
      JOIN products p ON sli.product_id = p.product_id
      WHERE sli.item_id = ? AND sl.user_id = ?
    `, [cartItemId, userId]);

    if (!items.length) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    if (quantity > Number(items[0].stock_qty)) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    await pool.query(
      'UPDATE shopping_list_items SET quantity = ? WHERE item_id = ?',
      [quantity, cartItemId]
    );

    res.json({ message: 'Cart quantity updated successfully' });

  } catch (err) {
    console.error('Update cart error:', err);
    res.status(500).json({ message: 'Failed to update cart quantity' });
  }
});

// Remove cart item
app.delete('/api/cart/:cartItemId', async (req, res) => {
  try {
    const cartItemId = Number(req.params.cartItemId);
    const userId = Number(req.query.user_id);

    if (
      !Number.isInteger(cartItemId) ||
      cartItemId <= 0 ||
      !Number.isInteger(userId) ||
      userId <= 0
    ) {
      return res.status(400).json({ message: 'Invalid cart item or user ID' });
    }

    const [result] = await pool.query(`
      DELETE sli
      FROM shopping_list_items sli
      JOIN shopping_lists sl ON sli.list_id = sl.list_id
      WHERE sli.item_id = ? AND sl.user_id = ?
    `, [cartItemId, userId]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Cart item not found' });
    }

    res.json({ message: 'Item removed from cart successfully' });

  } catch (err) {
    console.error('Remove cart error:', err);
    res.status(500).json({ message: 'Failed to remove cart item' });
  }
});

// Checkout -> create order + digital receipt & clear user's shopping list items
app.post('/api/checkout', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const {
      user_id,
      budget_limit,
      subtotal,
      discount_amount = 0,
      tax_amount = 0,
      total_paid,
      payment_method = 'CASH'
    } = req.body;

    await conn.beginTransaction();

    if (budget_limit !== undefined && budget_limit !== null) {
      await conn.query(
        'UPDATE users SET budget_limit = ? WHERE user_id = ?',
        [budget_limit, user_id]
      );
    }

    let computedSubtotal = Number(subtotal);
    if (!Number.isFinite(computedSubtotal)) {
      const [items] = await conn.query(`
        SELECT SUM(sli.quantity * p.unit_price) AS total
        FROM shopping_list_items sli
        JOIN shopping_lists sl ON sli.list_id = sl.list_id
        JOIN products p ON sli.product_id = p.product_id
        WHERE sl.user_id = ?
      `, [user_id]);
      computedSubtotal = Number(items[0]?.total || 0);
    }

    const computedTotalPaid = Number.isFinite(Number(total_paid))
      ? Number(total_paid)
      : Math.max(0, computedSubtotal - Number(discount_amount || 0) + Number(tax_amount || 0));

    const [orderResult] = await conn.query(`
      INSERT INTO orders (user_id, subtotal, discount_amount, tax_amount, total_paid, payment_method, payment_status)
      VALUES (?, ?, ?, ?, ?, ?, 'COMPLETED')
    `, [user_id, computedSubtotal, Number(discount_amount || 0), Number(tax_amount || 0), computedTotalPaid, payment_method]);

    const orderId = orderResult.insertId;
    const qrHash = `QR-${orderId}-${Date.now()}`;

    await conn.query(`
      INSERT INTO digital_receipts (order_id, qr_signature_hash)
      VALUES (?, ?)
    `, [orderId, qrHash]);

    await conn.query(`
      DELETE sli FROM shopping_list_items sli
      JOIN shopping_lists sl ON sli.list_id = sl.list_id
      WHERE sl.user_id = ?
    `, [user_id]);

    await conn.commit();
    res.json({
      message: 'Checkout completed',
      order_id: orderId,
      qr_signature_hash: qrHash,
      payment_method
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// Profile get & update
// Get user profile
app.get('/api/profile/:userId', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        user_id,
        full_name,
        email,
        phone,
        city,
        address,
        postal_code,
        budget_limit,
        created_at
      FROM users
      WHERE user_id = ?
    `, [req.params.userId]);

    if (!rows.length) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(rows[0]);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user profile
app.put('/api/profile/:userId', async (req, res) => {
  try {
    const {
      full_name,
      email,
      phone,
      city,
      address,
      postal_code
    } = req.body;

    if (!full_name?.trim() || !email?.trim()) {
      return res.status(400).json({
        message: 'Full name and email are required'
      });
    }

    await pool.query(`
      UPDATE users
      SET
        full_name = ?,
        email = ?,
        phone = ?,
        city = ?,
        address = ?,
        postal_code = ?
      WHERE user_id = ?
    `, [
      full_name.trim(),
      email.trim().toLowerCase(),
      phone || null,
      city || null,
      address || null,
      postal_code || null,
      req.params.userId
    ]);

    res.json({ message: 'Profile updated successfully' });

  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'This email address or phone number is already registered.'
      });
    }

    res.status(500).json({ error: err.message });
  }
});

// Change user password
app.post('/api/profile/:userId/change-password', async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({
        message: 'Both passwords are required'
      });
    }

    if (new_password.length < 6) {
      return res.status(400).json({
        message: 'New password must contain at least 6 characters'
      });
    }

    const [rows] = await pool.query(
      'SELECT password_hash FROM users WHERE user_id = ?',
      [req.params.userId]
    );

    if (!rows.length) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    if (rows[0].password_hash !== current_password) {
      return res.status(400).json({
        message: 'Current password is incorrect'
      });
    }

    await pool.query(
      'UPDATE users SET password_hash = ? WHERE user_id = ?',
      [new_password, req.params.userId]
    );

    res.json({ message: 'Password changed successfully' });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});