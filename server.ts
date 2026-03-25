import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";

import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = "procure-secret-key-2026";

// Initialize SQLite database
const db = new Database("procurement.db");

// Database Schema Setup
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'Admin'
  );

  CREATE TABLE IF NOT EXISTS vendors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact TEXT NOT NULL,
    rating REAL DEFAULT 0,
    city TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    unit_price REAL NOT NULL,
    stock_level INTEGER DEFAULT 0,
    category TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS purchase_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference_no TEXT UNIQUE NOT NULL,
    vendor_id INTEGER NOT NULL,
    total_amount REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_id) REFERENCES vendors(id)
  );

  CREATE TABLE IF NOT EXISTS purchase_order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    purchase_order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price REAL NOT NULL,
    subtotal REAL NOT NULL,
    FOREIGN KEY (purchase_order_id) REFERENCES purchase_orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );
`);

// Seed initial data if empty
const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
if (userCount.count === 0) {
  const hashedPassword = bcrypt.hashSync("admin123", 10);
  db.prepare("INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)").run("utkarsh", hashedPassword, "Utkarsh", "Admin");
}

const vendorCount = db.prepare("SELECT COUNT(*) as count FROM vendors").get() as { count: number };
if (vendorCount.count === 0) {
  const insertVendor = db.prepare("INSERT INTO vendors (name, contact, rating, city) VALUES (?, ?, ?, ?)");
  insertVendor.run("Sharma Traders", "+91-9876543210", 4.5, "Delhi");
  insertVendor.run("Gupta Enterprises", "+91-9123456789", 4.2, "Mumbai");
  insertVendor.run("Verma Suppliers", "+91-8888888888", 4.8, "Bangalore");
  insertVendor.run("Noida Industrial Hub", "+91-7777777777", 4.0, "Noida");
}

const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
if (productCount.count === 0) {
  const insertProduct = db.prepare("INSERT INTO products (name, sku, unit_price, stock_level, category) VALUES (?, ?, ?, ?, ?)");
  insertProduct.run("Industrial Steel Rods", "STEEL-001", 1200, 500, "Construction");
  insertProduct.run("Heavy Duty Bearings", "BEAR-002", 450, 1200, "Machinery");
  insertProduct.run("Hydraulic Oil (20L)", "OIL-003", 3500, 50, "Maintenance");
  insertProduct.run("Safety Helmets (Pack of 10)", "SAFE-004", 2500, 100, "Safety");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(morgan("dev"));
  app.use(express.json());

  // API Routes
  
  // Auth Routes
  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username) as any;
    
    if (!user || !bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user.id, username: user.username, name: user.name }, JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, user: { id: user.id, username: user.username, name: user.name } });
  });

  app.get("/api/auth/me", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: "Unauthorized" });

    const token = authHeader.split(" ")[1];
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      const user = db.prepare("SELECT id, username, name FROM users WHERE id = ?").get(decoded.id);
      res.json(user);
    } catch (error) {
      res.status(401).json({ error: "Invalid token" });
    }
  });

  // Vendors
  app.get("/api/vendors", (req, res) => {
    const vendors = db.prepare("SELECT * FROM vendors").all();
    res.json(vendors);
  });

  app.post("/api/vendors", (req, res) => {
    const { name, contact, rating, city } = req.body;
    const result = db.prepare("INSERT INTO vendors (name, contact, rating, city) VALUES (?, ?, ?, ?)").run(name, contact, rating, city);
    res.json({ id: result.lastInsertRowid });
  });

  // Products
  app.get("/api/products", (req, res) => {
    const products = db.prepare("SELECT * FROM products").all();
    res.json(products);
  });

  app.post("/api/products", (req, res) => {
    const { name, sku, unit_price, stock_level, category } = req.body;
    const result = db.prepare("INSERT INTO products (name, sku, unit_price, stock_level, category) VALUES (?, ?, ?, ?, ?)").run(name, sku, unit_price, stock_level, category);
    res.json({ id: result.lastInsertRowid });
  });

  // Purchase Orders
  app.get("/api/purchase-orders", (req, res) => {
    const orders = db.prepare(`
      SELECT po.*, v.name as vendor_name 
      FROM purchase_orders po 
      JOIN vendors v ON po.vendor_id = v.id
      ORDER BY po.created_at DESC
    `).all();
    res.json(orders);
  });

  app.get("/api/purchase-orders/:id", (req, res) => {
    const order = db.prepare(`
      SELECT po.*, v.name as vendor_name 
      FROM purchase_orders po 
      JOIN vendors v ON po.vendor_id = v.id
      WHERE po.id = ?
    `).get(req.params.id);
    
    if (!order) return res.status(404).json({ error: "Order not found" });
    
    const items = db.prepare(`
      SELECT poi.*, p.name as product_name 
      FROM purchase_order_items poi 
      JOIN products p ON poi.product_id = p.id
      WHERE poi.purchase_order_id = ?
    `).all(req.params.id);
    
    res.json({ ...order, items });
  });

  app.post("/api/purchase-orders", (req, res) => {
    const { vendor_id, items } = req.body;
    
    if (!vendor_id || !items || items.length === 0) {
      return res.status(400).json({ error: "Invalid order data" });
    }

    const reference_no = `PO-${Date.now()}`;
    let total_amount = 0;

    // Calculate total and validate items
    const processedItems = items.map((item: any) => {
      const product = db.prepare("SELECT unit_price FROM products WHERE id = ?").get(item.product_id) as any;
      if (!product) throw new Error(`Product ${item.product_id} not found`);
      
      const subtotal = item.quantity * product.unit_price;
      total_amount += subtotal;
      
      return {
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: product.unit_price,
        subtotal
      };
    });

    // Apply 5% GST
    const final_total = total_amount * 1.05;

    const transaction = db.transaction(() => {
      const poResult = db.prepare("INSERT INTO purchase_orders (reference_no, vendor_id, total_amount, status) VALUES (?, ?, ?, ?)").run(reference_no, vendor_id, final_total, 'Pending');
      const poId = poResult.lastInsertRowid;

      const insertItem = db.prepare("INSERT INTO purchase_order_items (purchase_order_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)");
      for (const item of processedItems) {
        insertItem.run(poId, item.product_id, item.quantity, item.unit_price, item.subtotal);
      }
      return poId;
    });

    try {
      const poId = transaction();
      res.json({ id: poId, reference_no, total_amount: final_total });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.put("/api/purchase-orders/:id/status", (req, res) => {
    const { status } = req.body;
    db.prepare("UPDATE purchase_orders SET status = ? WHERE id = ?").run(status, req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
