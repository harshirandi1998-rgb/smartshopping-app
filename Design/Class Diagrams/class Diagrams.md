  CLASS DIAGRAMS & DESCRIPTIONS
## Smart Shopping App

### 1. Introduction

The Class Diagram represents the static structure of the Smart Shopping App. It illustrates the main classes, their attributes, methods, and relationships.

The diagram provides a blueprint for the system's object-oriented implementation. It explains how different objects interact to support customer accounts, shopping lists, products, orders, payments, stores, and inventory management.

### 2. Class Descriptions

#### 2.1 User Class

**Description:**

The User class represents customers and other registered users of the Smart Shopping App. It stores personal information and account details.

**Attributes:**
- userId: Unique identification number of the user.
- fullName: Full name of the user.
- email: User's email address.
- passwordHash: Hashed password used for authentication.
- phone: User's contact number.
- role: Defines the user's role in the system.

**Methods:**
- register(): Creates a new user account.
- login(): Authenticates the user.
- updateProfile(): Updates user profile information.

#### 2.2 ShoppingList Class

**Description:**

The ShoppingList class represents a shopping list created by a user. It stores the list name, budget limit, and creation date.

**Attributes:**
- listId: Unique identification number of the shopping list.
- listName: Name of the shopping list.
- budgetLimit: Maximum planned shopping budget.
- createdAt: Date when the list was created.

**Methods:**
- addItem(): Adds a product to the shopping list.
- removeItem(): Removes a product from the shopping list.
- getTotal(): Calculates the total estimated cost of the list.

#### 2.3 ShoppingListItem Class

**Description:**

The ShoppingListItem class represents an individual product included in a shopping list. It stores the selected quantity and whether the item has been checked.

**Attributes:**
- listItemId: Unique identification number of the list item.
- quantity: Number of units selected.
- checked: Indicates whether the item has been marked as completed.

**Methods:**
- updateQuantity(): Changes the quantity of the selected product.
- toggleCheck(): Changes the item's checked status.

#### 2.4 Product Class

**Description:**

The Product class represents products available in the Smart Shopping App. It stores product details, pricing, barcode information, and image information.

**Attributes:**
- productId: Unique identification number of the product.
- name: Product name.
- description: Detailed product information.
- price: Current product price.
- barcode: Product barcode used for identification.
- imageUrl: Location of the product image.
- status: Indicates the current availability or status of the product.

**Methods:**
- updatePrice(): Updates the product price.
- getDetails(): Retrieves product information.

#### 2.5 Category Class

**Description:**

The Category class organizes products into different categories to make product searching and browsing easier.

**Attributes:**
- categoryId: Unique identification number of the category.
- categoryName: Name of the category.
- description: Description of the category.

**Methods:**
- getProducts(): Retrieves products belonging to the category.

#### 2.6 Orders Class

**Description:**

The Orders class represents customer purchase transactions. It stores order details, customer identification, store information, total amount, order status, and order date.

**Attributes:**
- orderId: Unique identification number of the order.
- userId: Identification number of the customer who placed the order.
- storeId: Identification number of the associated store.
- totalAmount: Total cost of the order.
- orderStatus: Current status of the order.
- orderDate: Date when the order was placed.

**Methods:**
- placeOrder(): Creates and submits a new order.
- cancelOrder(): Cancels an existing order.
- getOrderDetails(): Retrieves detailed order information.

#### 2.7 OrderItem Class

**Description:**

The OrderItem class represents an individual product included in an order. It stores the product quantity, unit price, and subtotal.

**Attributes:**
- orderItemId: Unique identification number of the order item.
- orderId: Identification number of the associated order.
- productId: Identification number of the product.
- quantity: Number of product units purchased.
- unitPrice: Price of one unit of the product.
- subtotal: Total price for the selected quantity.

**Methods:**
- calculateSubtotal(): Calculates the subtotal using quantity multiplied by unit price.
- getProduct(): Retrieves the associated product information.

#### 2.8 Payments Class

**Description:**

The Payments class represents payment transactions associated with customer orders. It stores payment details and transaction status.

**Attributes:**
- paymentId: Unique identification number of the payment.
- orderId: Identification number of the associated order.
- paymentMethod: Method used to make the payment.
- paymentStatus: Current status of the payment.
- transactionRef: Unique reference for the payment transaction.
- paymentDate: Date when the payment was processed.

**Methods:**
- processPayment(): Initiates payment processing.
- getPaymentStatus(): Retrieves the current payment status.

#### 2.9 Stores Class

**Description:**

The Stores class represents supermarkets or stores associated with the Smart Shopping App. It maintains store information and contact details.

**Attributes:**
- storeId: Unique identification number of the store.
- storeName: Name of the supermarket or store.
- address: Physical address of the store.
- phone: Store contact number.

**Methods:**
- getStoreInfo(): Retrieves store information.
- updateStore(): Updates store details.

#### 2.10 Inventory Class

**Description:**

The Inventory class maintains information about product stock available in each store. It tracks stock quantities and the last update date.

**Attributes:**
- inventoryId: Unique identification number of the inventory record.
- storeId: Identification number of the associated store.
- productId: Identification number of the product.
- stockQuantity: Number of units currently available.
- lastUpdated: Date when the inventory information was last updated.

**Methods:**
- updateStock(): Updates the available stock quantity.
- checkAvailability(): Checks whether a product is available in stock.

### 3. Relationships Between Classes

The Class Diagram illustrates the following relationships:

**1. User and ShoppingList**
- One User can create multiple ShoppingLists.
- Each ShoppingList belongs to one User.
- Relationship: One-to-Many (1 to 0..*).

**2. ShoppingList and ShoppingListItem**
- One ShoppingList contains one or more ShoppingListItems.
- Each ShoppingListItem belongs to one ShoppingList.
- Relationship: One-to-Many (1 to 1..*).

**3. ShoppingListItem and Product**
- Each ShoppingListItem refers to one Product.
- One Product can appear in multiple ShoppingListItems.
- Relationship: Many-to-One.

**4. ShoppingList and Orders**
- One ShoppingList can be associated with multiple Orders.
- Each Order is associated with one ShoppingList in the diagram.
- Relationship: One-to-Many.

**5. Orders and Payments**
- Orders and Payments are connected through a payment relationship.
- The diagram represents the payment information associated with an order.

**6. Orders and OrderItem**
- One Order contains one or more OrderItems.
- Each OrderItem belongs to one Order.
- Relationship: One-to-Many.

**7. OrderItem and Stores**
- The diagram shows OrderItems referring to Stores.
- This relationship should be reviewed because OrderItem contains a productId attribute, which suggests that it should also be associated with Product.

**8. Product and Category**
- One Category can contain multiple Products.
- Each Product belongs to one Category.
- Relationship: One-to-Many.

**9. Category and Inventory**
- One Category can be associated with multiple Inventory records through its Products.
- Each Inventory record refers to a store and a product.

**10. Stores and Inventory**
- One Store can have multiple Inventory records.
- Each Inventory record belongs to one Store.
- Relationship: One-to-Many.

### 4. Importance of the Class Diagram

The Class Diagram is important because it:

1. Defines the main objects required for the application.
2. Organizes data into structured classes.
3. Shows relationships between different system components.
4. Supports object-oriented programming and implementation.
5. Helps developers understand how customer, product, shopping, order, payment, and inventory information is managed.
6. Provides a foundation for database design and system development.

### 5. Conclusion

The Class Diagram provides a structural representation of the Smart Shopping App. It defines ten classes, including User, ShoppingList, ShoppingListItem, Product, Category, Orders, OrderItem, Payments, Stores, and Inventory.

Each class has specific attributes and methods that support the application's functionality. Their relationships demonstrate how users create shopping lists, select products, place orders, make payments, and interact with store inventory.

This diagram serves as an important foundation for implementing the Smart Shopping App using object-oriented programming principles.
