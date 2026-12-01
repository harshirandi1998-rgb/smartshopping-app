# C6 – SYSTEM ARCHITECTURE
## Smart Shopping App

### 1. Introduction

The System Architecture Diagram illustrates the overall structure of the Smart Shopping App and explains how its different components interact with each other.

The system follows a layered architecture consisting of the Presentation Layer, Application Layer, Database Layer and External Systems. Each layer has a specific responsibility, helping to organize the application and make it easier to develop, maintain and expand.

The architecture supports customers, administrators and store staff in performing their respective activities.

### 2. Architecture Overview

The Smart Shopping App is designed using a layered architecture. The main components are:

1. Presentation Layer
2. Application Layer
3. Database Layer
4. External Systems

These components communicate with one another to provide the required shopping functionality.

### 3. Description of Architecture Layers

#### 3.1 Presentation Layer (User Interface)

The Presentation Layer is the front-end part of the application. It provides interfaces through which different users interact with the system.

It consists of three main interfaces:

**A. Custom Mobile App**
- Provides the main interface for customers.
- Allows customers to register and log in.
- Supports product searching.
- Allows customers to create and manage shopping lists.
- Provides shopping cart and budget information.
- Allows customers to make purchases and view order history.

**B. Admin Staff Interface**
- Provides administrative access to the system.
- Allows administrators to manage products.
- Supports price and inventory management.
- Provides access to available reports.

**C. Staff Interface**
- Allows store staff to monitor product stock.
- Provides access to customer-related information.
- Supports handling customer issues.

#### 3.2 Application Layer (Backend Services)

The Application Layer contains the main business logic of the Smart Shopping App. It processes user requests, performs calculations and coordinates communication between the presentation and data layers.

Its main components include:

**A. Authentication and User Management**
- Handles user registration and login.
- Validates user credentials.
- Manages user accounts and access permissions.

**B. Product Search**
- Processes product search requests.
- Retrieves matching products.
- Provides product information to customers.

**C. Shopping List and Cart Management**
- Allows customers to create shopping lists.
- Supports adding and removing products.
- Updates shopping cart information.
- Maintains selected shopping items.

**D. Price Calculation and Budget Monitoring**
- Calculates product prices and estimated shopping totals.
- Compares estimated expenses with the customer's budget.
- Helps customers monitor their spending.

#### 3.3 Database Layer

The Database Layer is responsible for storing and retrieving application information. It provides persistent storage for the system and supports the main application functions.

The diagram identifies the following functional areas:

**A. Recommendation and Discount System**
- Supports product recommendations.
- Maintains discount-related information.
- Helps customers identify relevant offers.

**B. Order, Payment and Receipt Management**
- Maintains order information.
- Stores payment-related records.
- Supports receipt management.

**C. Price Calculation and Budget Monitoring**
- Supports access to product prices and budget-related information.
- Maintains relevant shopping and pricing data.

**D. Inventory and Product Administration**
- Stores product information.
- Maintains inventory records.
- Supports product administration.

**Application Database**

The application database acts as the central data storage component. The application services interact with it to store, retrieve and update information.

According to the project's architecture specification, PostgreSQL is the selected relational database technology.

#### 3.4 External Systems

External Systems are services outside the main application that support its operations.

**A. Payment Gateway**

The Payment Gateway handles external payment processing. When a customer makes a purchase, the application sends a payment request to the gateway and receives the transaction result.

**B. Supermarket Gateway**

The Supermarket Gateway represents an external integration point for supermarket-related information and services.

**C. Other External Systems**

The architecture reserves space for additional external services that may be integrated when required by the project.

### 4. System Communication and Workflow

The different architecture layers communicate to complete customer and administrative activities.

The general workflow is:

1. A user interacts with the application through the appropriate interface.
2. The presentation layer sends the request to the backend services.
3. The application layer validates and processes the request.
4. The application retrieves or updates the required information in the database.
5. If an external service is required, the application communicates with that service.
6. The backend processes the response and sends the result to the appropriate interface.
7. The user receives the requested information or confirmation.

### 5. Applied Design Patterns

The Smart Shopping App architecture specification identifies two design patterns.

#### 5.1 Observer Pattern

**Problem:**

When a customer scans an item or a smart cart load sensor detects a weight change, multiple interface components need to update simultaneously. Updating these components directly could create tight coupling between the hardware and user interface.

**Solution:**

The Observer Pattern is used to notify multiple components when the smart cart's state changes.

The SmartCart acts as the ConcreteSubject, while the following components act as ConcreteObservers:

- CartSummaryView
- BudgetProgressBarView
- StaffAlertMonitor

When the SmartCart detects a change, it notifies the observers through an update() interface.

**Benefits:**
- Reduces coupling between components.
- Keeps the shopping cart information updated.
- Allows multiple components to respond to the same event.
- Makes the system easier to maintain.

#### 5.2 Adapter Pattern

**Problem:**

Different third-party payment providers may use different API structures and communication methods. Integrating each provider separately can make the payment module complicated.

**Solution:**

The Adapter Pattern provides a common PaymentGatewayAdapter interface that normalizes communication with different payment providers.

For example:
- Stripe
