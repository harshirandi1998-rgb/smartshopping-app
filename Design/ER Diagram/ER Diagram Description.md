# – ENTITY RELATIONSHIP (ER) DIAGRAM
## Smart Shopping App

### 1. Introduction

The Entity Relationship Diagram (ERD) represents the logical structure of the database used in the Smart Shopping App. It illustrates the entities, their attributes, primary keys, foreign keys and relationships.

The main purpose of the ER Diagram is to organize application data in a structured way and establish connections between different database entities.

The proposed database supports user management, shopping list management, product categorization, inventory tracking, order processing and payment management.

### 2. Database Entities and Attributes

The Smart Shopping App contains ten main entities.

#### 2.1 User

**Description:**

The User entity stores information about registered users of the application. It supports customer accounts and role-based access for administrators and store staff.

**Attributes:**
- user_id (PK): Unique identification number of the user.
- full_name: Full name of the user.
- email: Email address of the user.
- password_hash: Securely hashed user password.
- phone: Contact number.
- role: User role, such as Customer, Administrator or Store Staff.

**Primary Key:** user_id

#### 2.2 ShoppingList

**Description:**

The ShoppingList entity stores shopping lists created by customers. Each list contains a name, budget limit and creation date.

**Attributes:**
- list_id (PK): Unique identification number of the shopping list.
- user_id (FK): References the user who created the list.
- list_name: Name of the shopping list.
- budget_limit: Maximum planned shopping budget.
- created_at: Date and time when the list was created.

**Primary Key:** list_id

**Foreign Key:** user_id references User(user_id).

#### 2.3 ShoppingListItem

**Description:**

The ShoppingListItem entity stores individual products added to a shopping list. It maintains the selected quantity and checked status.

**Attributes:**
- list_item_id (PK): Unique identification number of the list item.
- list_id (FK): References the associated shopping list.
- product_id (FK): References the selected product.
- quantity: Number of units selected.
- checked: Indicates whether the item has been marked as completed.

**Primary Key:** list_item_id

**Foreign Keys:**
- list_id references ShoppingList(list_id).
- product_id references Product(product_id).

#### 2.4 Product

**Description:**

The Product entity stores information about products available in the Smart Shopping App. It contains product details, prices, barcode information and image references.

**Attributes:**
- product_id (PK): Unique identification number of the product.
- category_id (FK): References the product category.
- name: Product name.
- description: Product description.
- price: Current product price.
- barcode: Product barcode.
- image_url: Location of the product image.
- status: Product availability or status.

**Primary Key:** product_id

**Foreign Key:** category_id references Category(category_id).

#### 2.5 Category

**Description:**

The Category entity organizes products into different groups. It helps customers search for and browse products more easily.

**Attributes:**
- category_id (PK): Unique identification number of the category.
- category_name: Name of the category.
- description: Description of the category.

**Primary Key:** category_id

#### 2.6 Store

**Description:**

The Store entity stores information about supermarkets or stores connected to the application.

**Attributes:**
- store_id (PK): Unique identification number of the store.
- store_name: Name of the supermarket or store.
- address: Physical address of the store.
- phone: Store contact number.

**Primary Key:** store_id

#### 2.7 Inventory

**Description:**

The Inventory entity maintains information about product stock available at each store. It helps store staff monitor product availability and update stock quantities.

**Attributes:**
- inventory_id (PK): Unique identification number of the inventory record.
- store_id (FK): References the store.
- product_id (FK): References the product.
- stock_quantity: Available quantity of the product.
- last_updated: Date and time of the last stock update.

**Primary Key:** inventory_id

**Foreign Keys:**
- store_id references Store(store_id).
- product_id references Product(product_id).

A unique constraint should be applied to the combination of store_id and product_id to prevent duplicate inventory records for the same product in the same store.

#### 2.8 Orders

**Description:**

The Orders entity stores customer purchase information. It records which customer placed the order, which store will fulfill it, the total amount and the current order status.

**Attributes:**
- order_id (PK): Unique identification number of the order.
- user_id (FK): References the customer who placed the order.
- store_id (FK): References the store fulfilling the order.
- list_id (FK, nullable): References the shopping list used to create the order, if applicable.
- total_amount: Total cost of the order.
- order_status: Current status of the order.
- order_date: Date and time when the order was placed.

**Primary Key:** order_id

**Foreign Keys:**
- user_id references User(user_id).
- store_id references Store(store_id).
- list_id references ShoppingList(list_id).

#### 2.9 OrderItem

**Description:**

The OrderItem entity stores individual products included in a customer's order. It records product quantity, unit price and subtotal.

**Attributes:**
- order_item_id (PK): Unique identification number of the order item.
- order_id (FK): References the associated order.
- product_id (FK): References the purchased product.
- quantity: Number of product units purchased.
- unit_price: Price of one product unit at the time of purchase.
- subtotal: Total price for the selected quantity.

**Primary Key:** order_item_id

**Foreign Keys:**
- order_id references Orders(order_id).
- product_id references Product(product_id).

The unit_price is stored separately to preserve the original purchase price even if the product's current price changes later.

#### 2.10 Payment

**Description:**

The Payment entity stores payment transaction information associated with customer orders. It records payment methods, transaction references and payment status.

**Attributes:**
- payment_id (PK): Unique identification number of the payment.
- order_id (FK): References the associated order.
- payment_method: Payment method used by the customer.
- payment_status: Current payment status.
- transaction_ref: Unique payment transaction reference.
- payment_date: Date and time of the payment.

**Primary Key:** payment_id

**Foreign Key:** order_id references Orders(order_id).

### 3. Relationships Between Entities

The ER Diagram contains the following relationships:

**1. User – ShoppingList (One-to-Many)**

One user can create multiple shopping lists, but each shopping list belongs to one user.

**2. User – Orders (One-to-Many)**

One user can place multiple orders, but each order belongs to one customer.

**3. ShoppingList – ShoppingListItem (One-to-Many)**

One shopping list can contain multiple shopping list items, but each item belongs to one shopping list.

**4. Product – ShoppingListItem (One-to-Many)**

One product can appear in multiple shopping list items, but each shopping list item refers to one product.

**5. Category – Product (One-to-Many)**

One category can contain multiple products, but each product belongs to one category.

**6. Store – Inventory (One-to-Many)**

One store can maintain multiple inventory records, but each inventory record belongs to one store.

**7. Product – Inventory (One-to-Many)**

One product can have inventory records in multiple stores, but each inventory record refers to one product.

**8. Store – Orders (One-to-Many)**

One store can fulfill multiple orders, but each order is assigned to one store.

**9. ShoppingList – Orders (Optional One-to-Many)**

One shopping list may generate multiple orders, while an order may optionally reference one shopping list. This supports purchases made directly without a previously saved shopping list.

**10. Orders – OrderItem (One-to-Many)**

One order contains one or more order items, but each order item belongs to one order.

**11. Product – OrderItem (One-to-Many)**

One product can appear in multiple order items, but each order item refers to one product.

**12. Orders – Payment (One-to-Many)**

One order can have multiple payment records, allowing payment retries or multiple transaction attempts. Each payment record belongs to one order.

### 4. Primary Keys and Foreign Keys

**Primary Keys (PK):**

Primary keys uniquely identify each record in a database table.

The primary keys used in this design are:
- User: user_id
- ShoppingList: list_id
- ShoppingListItem: list_item_id
- Product: product_id
- Category: category_id
- Store: store_id
- Inventory: inventory_id
- Orders: order_id
- OrderItem: order_item_id
- Payment: payment_id

**Foreign Keys (FK):**

Foreign keys establish relationships between database tables.

The foreign keys used in this design are:
- ShoppingList.user_id → User.user_id
- ShoppingListItem.list_id → ShoppingList.list_id
- ShoppingListItem.product_id → Product.product_id
- Product.category_id → Category.category_id
- Inventory.store_id → Store.store_id
- Inventory.product_id → Product.product_id
- Orders.user_id → User.user_id
- Orders.store_id → Store.store_id
- Orders.list_id → ShoppingList.list_id
- OrderItem.order_id → Orders.order_id
- OrderItem.product_id → Product.product_id
- Payment.order_id → Orders.order_id

### 5. Database Design Considerations

The database is designed to maintain data consistency and reduce unnecessary duplication.

The following considerations are applied:

1. Each entity has a unique primary key.
2. Foreign keys maintain relationships between related entities.
3. Product information is stored separately from shopping list and order information.
4. OrderItem stores the purchase-time unit price to preserve historical transaction information.
5. Inventory is maintained separately for each store and product combination.
6. Payment information is stored separately from order information.
7. Appropriate constraints should prevent invalid quantities and negative prices.
8. Email addresses and payment transaction references should be unique.

### 6. Importance of the ER Diagram

The ER Diagram is important because it:

1. Provides a clear representation of the database structure.
2. Identifies the entities and their attributes.
3. Defines relationships between different database tables.
4. Helps prevent unnecessary data duplication.
5. Supports data integrity through primary and foreign keys.
6. Makes database implementation easier.
7. Provides a reference for developing database queries and application functionality.

### 7. Conclusion

The ER Diagram provides the logical database structure of the Smart Shopping App. It consists of ten entities: User, ShoppingList, ShoppingListItem, Product, Category, Store, Inventory, Orders, OrderItem and Payment.

These entities are connected through primary keys and foreign keys to support user management, product browsing, shopping list creation, inventory monitoring, order processing and payment management.

The proposed database design provides a structured foundation for implementing the Smart Shopping App using a relational database management system such as PostgreSQL.
