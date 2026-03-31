-- 1. Database Management
USE master;
GO

IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'KorpDB_RichardQuispe')
BEGIN
    CREATE DATABASE KorpDB_RichardQuispe;
END
GO

USE KorpDB_RichardQuispe;
GO

-- 2. Drop existing tables (in reverse order due to Foreign Key constraints)
IF OBJECT_ID('InvoiceItems', 'U') IS NOT NULL DROP TABLE InvoiceItems;
IF OBJECT_ID('Invoices', 'U') IS NOT NULL DROP TABLE Invoices;
IF OBJECT_ID('Products', 'U') IS NOT NULL DROP TABLE Products;
GO

-- 3. Table: Products (Inventory Microservice)
CREATE TABLE Products (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Code NVARCHAR(50) NOT NULL UNIQUE,
    Description NVARCHAR(200) NOT NULL,
    Balance INT NOT NULL DEFAULT 0 -- Current stock level
);
GO

-- 4. Table: Invoices (Billing Microservice)
CREATE TABLE Invoices (
    Id INT PRIMARY KEY IDENTITY(1,1),
    Number INT NOT NULL UNIQUE, -- Sequential invoice number
    Date DATETIME NOT NULL DEFAULT GETDATE(),
    Status NVARCHAR(20) NOT NULL DEFAULT 'Open' -- Status: 'Open' or 'Closed'
);
GO

-- 5. Table: InvoiceItems (Invoice Details / Line Items)
CREATE TABLE InvoiceItems (
    Id INT PRIMARY KEY IDENTITY(1,1),
    InvoiceId INT NOT NULL,
    ProductId INT NOT NULL,
    Quantity INT NOT NULL,
    
    -- Relationships and Constraints
    CONSTRAINT FK_InvoiceItems_Invoices FOREIGN KEY (InvoiceId) 
        REFERENCES Invoices(Id) ON DELETE CASCADE,
        
    CONSTRAINT FK_InvoiceItems_Products FOREIGN KEY (ProductId) 
        REFERENCES Products(Id)
);
GO

-- Final check
SELECT 'Database schema successfully created in English' as ExecutionStatus;
GO