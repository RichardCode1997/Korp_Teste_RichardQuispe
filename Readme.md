# Korp | Billing & Inventory System

## Project Overview
Full-stack solution developed for the Korp technical challenge, featuring a microservices architecture to manage real-time inventory and invoicing.

## Technical Details
- **Frontend**: Angular 17+ with RxJS for reactive state management.
- **Microservices**: Built with **C# and .NET 8 Web API** using Visual Studio.
- **Data Access**: **Entity Framework Core** using **C# LINQ** for queries and business logic validation.
- **Persistence**: Real-time database persistence using SQL Server.

## Key Features
- **Microservices Architecture**: Separate services for Inventory (Stock) and Billing (Invoices).
- **Advanced Failure Handling**: Backend validation via LINQ to prevent duplicate product codes (Unique Constraint) and specialized UI alerts.
- **Reactive Stock Logic**: Real-time visual indicators (color-coded) that track "Open" invoice impact on current balance.

## Core Business Rules (Data Integrity)
- **Strict Stock Validation**: An invoice status can only transition from **"Open"** to **"Closed"** if the current stock balance is equal to or greater than the requested quantity.
- **Synchronized Updates**: Upon closing an invoice, the system automatically triggers a stock deduction in the Inventory microservice, ensuring both services remain consistent.
- **Oversell Prevention**: The UI blocks the finalization process and alerts the user if insufficient stock is detected, preventing negative inventory levels.

## How to Run

### 1. Database Setup
Before running the applications, you must set up the database:
* Open your SQL Server management tool.
* Execute the `Schema.sql` file located in the **Database** folder to create the tables.
* Execute the `Seed.sql` file to populate the initial products and test data.

### 2. Backend Execution
* Open the .NET Solution inside the **Backend** folder using Visual Studio.
* Ensure the connection string in `appsettings.json` points to your local database.
* Run the APIs (Inventory and Billing).

### 3. Frontend Execution
* Open the **Frontend** folder in VS Code.
* Run `npm install` to restore dependencies.
* Run `ng serve` to start the application.
* Access the system at `http://localhost:4200`.