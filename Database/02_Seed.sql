USE KorpDB_RichardQuispe;
GO

-- 1. Clean existing data (Starting from child tables to avoid FK conflicts)
-- We delete in order: Items first, then Invoices and Products
DELETE FROM InvoiceItems;
DELETE FROM Invoices;
DELETE FROM Products;
GO

-- 2. Reset Identity counters (To start IDs from 1 again)
DBCC CHECKIDENT ('Products', RESEED, 0);
DBCC CHECKIDENT ('Invoices', RESEED, 0);
DBCC CHECKIDENT ('InvoiceItems', RESEED, 0);
GO

-- 3. Insert Initial Products (Inventory/Stock)
-- Note: 'Saldo' changed to 'Balance', 'Descricao' to 'Description'
INSERT INTO Products (Code, Description, Balance) 
VALUES 
('P001', 'Mechanical Keyboard RGB', 10),
('P002', 'Pro Gamer Mouse', 25),
('P003', '24 Inch Monitor 144Hz', 5);
GO

-- 4. Verify the insertion
SELECT * FROM Products;
SELECT * FROM Invoices;
SELECT * FROM InvoiceItems;
GO

-- Final Status Message
SELECT 'Seed data successfully loaded in English' as ExecutionStatus;

GO

