 USE CASE DIAGRAMS & DESCRIPTIONS
## Smart Shopping App

### 1. Introduction

The Use Case Diagram represents the interactions between the Smart Shopping App and its external actors. It illustrates the major functions of the system and explains how different users interact with it.

The main purpose of the Smart Shopping App is to make shopping easier by allowing customers to search for products, create shopping lists, check prices and budgets, make purchases, and view their order history. It also provides administrative and store staff functions and supports external payment processing.

### 2. Actors Description

| Actor | Description |
|---|---|
| Customer | The main user who searches for products, manages shopping lists, checks budgets, makes purchases and views order history. |
| Administrator | Manages product information, prices, inventory and system reports. |
| Store Staff | Monitors stock and handles customer-related issues. |
| Payment Gateway | An external service that processes and confirms customer payments. |

### 3. Use Case Descriptions

#### UC-01: Register Account
**Actor:** Customer

**Description:** Allows a new customer to create an account to access the Smart Shopping App.

**Precondition:** The customer does not already have an account.

**Main Flow:**
1. The customer opens the registration page.
2. The customer enters the required information.
3. The system validates the submitted information.
4. The system creates the customer account.
5. The system confirms successful registration.

**Postcondition:** A new customer account is created.

#### UC-02: Login / Logout
**Actor:** Customer

**Description:** Allows customers to securely access and leave their accounts.

**Precondition:** The customer has a registered account.

**Main Flow:**
1. The customer opens the login page.
2. The customer enters login credentials.
3. The system verifies the credentials.
4. The system grants access to the customer.
5. When finished, the customer can select the logout option.
6. The system ends the customer's session.

**Postcondition:** The customer is either logged in or logged out.

#### UC-03: Search Products
**Actor:** Customer

**Description:** Allows customers to search for products available in the shopping application.

**Precondition:** The customer has access to the application.

**Main Flow:**
1. The customer opens the product search section.
2. The customer enters a product name or keyword.
3. The system searches the product catalog.
4. The system displays matching products.
5. The customer selects a product to view its details.

**Postcondition:** The customer can view the available information about the selected product.

#### UC-04: Create Shopping List
**Actor:** Customer

**Description:** Allows customers to create a shopping list containing products they plan to purchase.

**Precondition:** The customer is logged in.

**Main Flow:**
1. The customer opens the shopping list section.
2. The customer selects the create-list option.
3. The customer enters a list name.
4. The system creates the shopping list.
5. The customer can begin adding products to the list.

**Postcondition:** A new shopping list is created and saved.

#### UC-05: Manage Shopping List
**Actor:** Customer

**Description:** Allows customers to add or remove products from an existing shopping list.

**Precondition:** The customer is logged in and has access to a shopping list.

**Main Flow:**
1. The customer opens a saved shopping list.
2. The customer selects a product to add or remove.
3. The system updates the shopping list.
4. The system displays the updated list.

**Postcondition:** The shopping list reflects the customer's changes.

#### UC-06: Check Budget & Prices
**Actor:** Customer

**Description:** Allows customers to check product prices and compare their estimated shopping expenses with their planned budget.

**Precondition:** Product price information is available.

**Main Flow:**
1. The customer opens the budget and price section.
2. The customer enters or views the planned budget.
3. The system retrieves applicable product prices.
4. The system calculates the estimated shopping expenses.
5. The system compares the estimated expenses with the budget.
6. The system displays the budget status.

**Postcondition:** The customer can understand the estimated cost and whether it is within the planned budget.

#### UC-07: Make Purchase
**Actor:** Customer

**Description:** Allows customers to purchase selected products through the Smart Shopping App.

**Precondition:** The customer is logged in and has selected products to purchase.

**Main Flow:**
1. The customer reviews the selected products.
2. The system calculates the total purchase amount.
3. The customer confirms the purchase.
4. The system starts the payment process.
5. The payment is processed through the Payment Gateway.
6. The system receives the payment result.
7. The system completes the purchase after successful payment.

**Postcondition:** The purchase is completed after successful payment.

#### UC-08: View Order History
**Actor:** Customer

**Description:** Allows customers to view information about their previous purchases.

**Precondition:** The customer is logged in.

**Main Flow:**
1. The customer opens the order history section.
2. The system retrieves the customer's previous orders.
3. The system displays the order information.
4. The customer selects an order to view its details.

**Postcondition:** The customer can review previous purchase information.

#### UC-09: Manage Products (Add / Update / Delete)
**Actor:** Administrator

**Description:** Allows the administrator to maintain product information in the application.

**Precondition:** The administrator is logged in with appropriate permissions.

**Main Flow:**
1. The administrator opens product management.
2. The administrator selects add, update or delete.
3. The administrator enters or modifies product information.
4. The system validates the information.
5. The system saves the changes.
6. The system displays a confirmation message.

**Postcondition:** Product information is updated in the system.

#### UC-10: Manage Prices & Inventory
**Actor:** Administrator

**Description:** Allows the administrator to maintain product prices and inventory information.

**Precondition:** The administrator has appropriate access permissions.

**Main Flow:**
1. The administrator opens price and inventory management.
2. The administrator selects a product.
3. The administrator updates its price or inventory information.
4. The system validates the changes.
5. The system saves the updated information.
6. The system confirms the update.

**Postcondition:** Product price and inventory information are updated.

#### UC-11: View Reports
**Actor:** Administrator

**Description:** Allows the administrator to view available system reports and information for management purposes.

**Precondition:** The administrator is logged in.

**Main Flow:**
1. The administrator opens the reports section.
2. The system retrieves available report information.
3. The system generates or displays the reports.
4. The administrator reviews the information.

**Postcondition:** The administrator can view the available reports.

#### UC-12: Monitor Stock
**Actor:** Store Staff

**Description:** Allows store staff to monitor product stock information.

**Precondition:** Store staff have authorized access to the application.

**Main Flow:**
1. Store staff open the stock monitoring section.
2. The system displays available stock information.
3. Staff review product quantities.
4. Staff identify products requiring attention.

**Postcondition:** Store staff can review the available stock information.

#### UC-13: Handle Customer Issues
**Actor:** Store Staff

**Description:** Allows store staff to handle customer-related issues and provide operational support.

**Precondition:** Store staff are authorized to access the relevant functions.

**Main Flow:**
1. Store staff open the customer support section.
2. Staff review the reported customer issue.
3. Staff investigate the issue.
4. Staff take the appropriate action.
5. The issue is handled and the customer is informed.

**Postcondition:** The customer issue is addressed.

#### UC-14: Process Payment
**Actor:** Payment Gateway

**Description:** Processes the payment request received from the Smart Shopping App.

**Precondition:** The customer has confirmed the purchase and the system has submitted a valid payment request.

**Main Flow:**
1. The Smart Shopping App sends a payment request to the Payment Gateway.
2. The Payment Gateway receives the transaction details.
3. The Payment Gateway processes the payment.
4. The payment result is returned to the Smart Shopping App.
5. The system proceeds according to the payment result.

**Postcondition:** The payment result is returned to the application.

#### UC-15: Confirm Payment
**Actor:** Payment Gateway

**Description:** Confirms whether the payment transaction has been successfully processed.

**Precondition:** A payment request has been processed.

**Main Flow:**
1. The Payment Gateway verifies the transaction result.
2. The Payment Gateway returns the confirmation or failure status.
3. The Smart Shopping App receives the result.
4. The system updates the payment status accordingly.

**Postcondition:** The payment status is confirmed as successful or unsuccessful.

### 4. Relationships Between Use Cases

**Include Relationship:**

The Make Purchase use case includes the Payment Process. This means that the payment process is a required part of the purchase workflow shown in the diagram.

The Payment Process consists of:
- Process Payment
- Confirm Payment

These activities work together to process and verify the customer's transaction.

### 5. Conclusion

The Use Case Diagram and its descriptions provide a clear understanding of the Smart Shopping App's main functions and interactions with external actors.

Customers can perform their shopping activities, administrators can manage products and system information, store staff can monitor stock and handle customer issues, and the Payment Gateway supports secure payment processing.

These use cases provide a foundation for the system architecture, class diagrams, sequence diagrams and implementation of the Smart Shopping App.
