# – SEQUENCE DIAGRAMS & DESCRIPTIONS
## Smart Shopping App

### 1. Introduction

The Sequence Diagram illustrates how different components of the Smart Shopping App communicate with one another over time to complete a particular operation.

This diagram focuses on the **Make a Purchase** scenario. It demonstrates the interaction between the Customer, Mobile App, Backend Server, Database, Payment Gateway and Supermarket Store.

The main purpose of this sequence is to show how a customer can log in, search for products, add items to the shopping cart, complete checkout, process payment and receive order confirmation.

### 2. Scenario: Make a Purchase

The Make a Purchase scenario describes the complete process through which a customer purchases products using the Smart Shopping App.

The process begins when the customer logs in and searches for products. After selecting the desired products, the customer adds them to the shopping cart and proceeds to checkout. The backend creates the order, processes payment through the Payment Gateway and sends the order information to the Supermarket Store.

### 3. Participants Description

The sequence diagram contains six main participants.

**1. Customer**

The Customer is the main actor who interacts with the application. The customer logs in, searches for products, adds items to the cart, proceeds to checkout and confirms the order.

**2. Mobile App**

The Mobile App provides the user interface through which the customer performs shopping activities. It sends requests to the Backend Server and displays the responses to the customer.

**3. Backend Server**

The Backend Server handles the application's business logic. It processes login requests, retrieves products, manages cart information, creates orders, communicates with the Payment Gateway and sends order information to the supermarket.

**4. Database**

The Database stores and retrieves application information, including user details, product information, shopping cart data and order records.

**5. Payment Gateway**

The Payment Gateway is an external service responsible for processing customer payments and returning the payment status to the Backend Server.

**6. Supermarket Store**

The Supermarket Store receives order information from the application and updates stock information after the order is processed.

### 4. Detailed Sequence Description

The following steps explain the 25 interactions shown in the diagram.

#### Phase 1: Customer Login

**Step 1: Login (Email and Password)**

The customer enters their registered email address and password into the Mobile App.

**Step 2: Send Login Request**

The Mobile App sends the customer's login information to the Backend Server for authentication.

**Step 3: Verify User**

The Backend Server requests the Database to verify the customer's account information.

**Step 4: User Data**

The Database retrieves the relevant user information and returns it to the Backend Server.

**Step 5: Login Success**

After successful verification, the Backend Server sends a login success response to the Mobile App.

#### Phase 2: Search Products

**Step 6: Search Products (Keyword)**

The customer enters a product name or keyword to search for available products.

**Step 7: Request Products**

The Mobile App forwards the product search request to the Backend Server.

**Step 8: Get Products**

The Backend Server requests the Database to retrieve matching product information.

**Step 9: Product List**

The Database returns the matching product list to the Backend Server.

**Step 10: Display Products**

The Mobile App displays the retrieved products to the customer so they can select their desired items.

#### Phase 3: Add Items to Cart

**Step 11: Add Items to Cart (Product and Quantity)**

The customer selects products and specifies the required quantities.

**Step 12: Save Cart Items**

The Mobile App sends the selected products and quantities to the Backend Server.

**Step 13: Update Cart**

The Backend Server updates the shopping cart information in the Database.

**Step 14: Confirmation**

The Database returns confirmation that the cart information has been updated.

**Step 15: Cart Updated**

The Mobile App displays the updated shopping cart to the customer.

#### Phase 4: Checkout and Order Creation

**Step 16: Checkout**

After reviewing the shopping cart, the customer proceeds to checkout.

**Step 17: Create Order**

The Mobile App sends the checkout request to the Backend Server, which creates a new order.

**Step 18: Save Order**

The Backend Server stores the new order information in the Database.

**Step 19: Order Details**

The Database returns the saved order details to the Backend Server.

#### Phase 5: Payment Processing

**Step 20: Process Payment**

The Mobile App initiates the payment process through the Backend Server.

**Step 21: Payment Request**

The Backend Server sends the payment request to the external Payment Gateway.

**Step 22: Payment Status**

The Payment Gateway processes the transaction and returns the payment status to the Backend Server.

#### Phase 6: Order Confirmation and Stock Update

**Step 23: Confirm Order**

The Mobile App displays the order confirmation to the customer.

**Step 24: Send Order to Store**

The Backend Server sends the completed order information to the Supermarket Store for further processing.

**Step 25: Update Stock**

The Supermarket Store updates its stock information based on the purchased products and sends the stock update response to the Backend Server.

### 5. Overall Sequence Workflow

The complete purchasing process can be summarized as follows:

1. The customer logs into the application.
2. The system verifies the customer's account.
3. The customer searches for products.
4. The application retrieves and displays matching products.
5. The customer adds selected products to the shopping cart.
6. The system saves the updated cart information.
7. The customer proceeds to checkout.
8. The Backend Server creates and saves the order.
9. The payment request is sent to the Payment Gateway.
10. The Payment Gateway processes the transaction and returns its status.
11. The application displays order confirmation.
12. The order information is sent to the Supermarket Store.
13. The store updates the stock information.

### 6. Importance of the Sequence Diagram

The Sequence Diagram is important because it:

1. Shows the chronological order of system interactions.
2. Explains how the Mobile App communicates with the Backend Server.
3. Demonstrates how the Database stores and retrieves information.
4. Illustrates the integration of the external Payment Gateway.
5. Explains how orders are transferred to the Supermarket Store.
6. Helps developers understand the complete purchase workflow.
7. Provides a reference for implementing and testing the purchasing functionality.

### 7. Conclusion

The Sequence Diagram explains the complete purchasing process of the Smart Shopping App through interactions between six participants: Customer, Mobile App, Backend Server, Database, Payment Gateway and Supermarket Store.

It demonstrates how the system authenticates users, retrieves products, manages shopping cart information, creates orders, processes payments and updates supermarket stock.

This diagram provides a clear understanding of the communication flow between different components and serves as a foundation for implementing the purchasing functionality of the Smart Shopping App.
