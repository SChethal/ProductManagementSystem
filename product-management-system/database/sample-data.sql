-- Run once, after the Products table exists.
USE productdb;

INSERT INTO Products (ProductName, Category, Price, Quantity) VALUES
('Wireless Mouse',   'Electronics',  599.00, 45),
('USB Keyboard',     'Electronics',  849.00,  8),
('Notebook A4',      'Stationery',    60.00, 200),
('Gel Pen Pack',     'Stationery',   120.00,  4),
('Office Chair',     'Furniture',   4500.00, 12),
('Study Table',      'Furniture',   3200.00,  0);
