-- SQL Schema for SmartProcure India

-- Vendors Table
CREATE TABLE vendors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact TEXT NOT NULL,
    rating REAL DEFAULT 0,
    city TEXT NOT NULL
);

-- Products Table
CREATE TABLE products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    unit_price REAL NOT NULL,
    stock_level INTEGER DEFAULT 0,
    category TEXT NOT NULL
);

-- Purchase Orders Table
CREATE TABLE purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference_no TEXT UNIQUE NOT NULL,
    vendor_id INTEGER NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_id) REFERENCES vendors(id)
);

-- Purchase Order Items Table
CREATE TABLE purchase_order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    purchase_order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    subtotal REAL NOT NULL,
    FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Sample Seed Data
INSERT INTO vendors (name, contact, rating, city) VALUES 
('Sharma Traders', '+91-9876543210', 4.5, 'Delhi'),
('Gupta Enterprises', '+91-9123456789', 4.2, 'Mumbai'),
('Verma Suppliers', '+91-8888888888', 4.8, 'Bangalore'),
('Noida Industrial Hub', '+91-7777777777', 4.0, 'Noida');

INSERT INTO products (name, sku, unit_price, stock_level, category) VALUES 
('Industrial Steel Rods', 'STEEL-001', 1200, 500, 'Construction'),
('Heavy Duty Bearings', 'BEAR-002', 450, 1200, 'Machinery'),
('Hydraulic Oil (20L)', 'OIL-003', 3500, 50, 'Maintenance'),
('Safety Helmets (Pack of 10)', 'SAFE-004', 2500, 100, 'Safety');
