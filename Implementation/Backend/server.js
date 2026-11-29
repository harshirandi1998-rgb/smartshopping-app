const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./src/db');

const app = express();
app.use(cors());
app.use(express.json());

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
app.get('/api/cart/:userId', async (req, res) => {
  try {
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
        (sli.quantity * p.unit_price) AS line_total
      FROM shopping_list_items sli
      JOIN shopping_lists sl ON sli.list_id = sl.list_id
      JOIN products p ON sli.product_id = p.product_id
      WHERE sl.user_id = ?
      ORDER BY sli.item_id DESC
    `, [req.params.userId]);

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add item to shopping list
app.post('/api/cart', async (req, res) => {
  try {
    const { user_id, list_id, product_id, quantity = 1 } = req.body;

    let targetListId = list_id;
    if (!targetListId) {
      const [lists] = await pool.query(
        'SELECT list_id FROM shopping_lists WHERE user_id = ? ORDER BY list_id ASC LIMIT 1',
        [user_id]
      );
      if (!lists.length) {
        const [newList] = await pool.query(
          'INSERT INTO shopping_lists (user_id, title) VALUES (?, ?)',
          [user_id, 'My Shopping List']
        );
        targetListId = newList.insertId;
      } else {
        targetListId = lists[0].list_id;
      }
    }

    await pool.query(`
      INSERT INTO shopping_list_items (list_id, product_id, quantity)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)
    `, [targetListId, product_id, quantity]);

    res.status(201).json({ message: 'Added to shopping list', list_id: targetListId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update shopping list item quantity
app.put('/api/cart/:cartItemId', async (req, res) => {
  try {
    const { quantity } = req.body;
    if (quantity <= 0) {
      await pool.query('DELETE FROM shopping_list_items WHERE item_id = ?', [req.params.cartItemId]);
      return res.json({ message: 'Item removed' });
    }
    await pool.query(
      'UPDATE shopping_list_items SET quantity = ? WHERE item_id = ?',
      [quantity, req.params.cartItemId]
    );
    res.json({ message: 'Quantity updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove item from shopping list
app.delete('/api/cart/:cartItemId', async (req, res) => {
  try {
    await pool.query('DELETE FROM shopping_list_items WHERE item_id = ?', [req.params.cartItemId]);
    res.json({ message: 'Removed from shopping list' });
  } catch (err) {
    res.status(500).json({ error: err.message });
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
app.get('/api/profile/:userId', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT user_id, full_name, email, phone, budget_limit, created_at
      FROM users WHERE user_id = ?
    `, [req.params.userId]);
    if (!rows.length) return res.status(404).json({ message: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/profile/:userId', async (req, res) => {
  try {
    const { full_name, email, phone, budget_limit } = req.body;
    await pool.query(`
      UPDATE users
      SET full_name = COALESCE(?, full_name),
          email = COALESCE(?, email),
          phone = COALESCE(?, phone),
          budget_limit = COALESCE(?, budget_limit)
      WHERE user_id = ?
    `, [full_name, email, phone, budget_limit, req.params.userId]);
    res.json({ message: 'Profile updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});