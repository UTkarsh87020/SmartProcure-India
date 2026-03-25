# SmartProcure India - AI-Powered Procurement System

A modern, production-ready Purchase Order Management System tailored for Indian businesses.

## Features

- **Dashboard**: Real-time analytics, order tracking, and status distribution.
- **PO Creation**: Dynamic product rows, vendor selection, and automated GST calculation (5%).
- **AI-Powered**: Generate professional product descriptions using Gemini AI.
- **India Localization**: INR (₹) currency, Indian vendor names, and localized date formats.
- **Responsive Design**: Mobile-first UI built with React, Tailwind CSS, and Framer Motion.
- **Full-Stack**: Node.js/Express backend with SQLite database.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS, Lucide Icons, Recharts, Sonner.
- **Backend**: Node.js, Express, tsx.
- **Database**: SQLite (via better-sqlite3).
- **AI**: Google Gemini API (@google/genai).

## Setup Instructions

1. **Environment Variables**:
   - Ensure `GEMINI_API_KEY` is set in your environment.
2. **Installation**:
   - `npm install`
3. **Run Development**:
   - `npm run dev`
4. **Build for Production**:
   - `npm run build`

## API Endpoints

- `GET /api/vendors`: List all vendors.
- `GET /api/products`: List all products.
- `GET /api/purchase-orders`: List all POs.
- `POST /api/purchase-orders`: Create a new PO.
- `PUT /api/purchase-orders/:id/status`: Update PO status.

## Demo Data

The system comes pre-seeded with:
- **Vendors**: Sharma Traders, Gupta Enterprises, Verma Suppliers, Noida Industrial Hub.
- **Products**: Industrial Steel Rods, Heavy Duty Bearings, Hydraulic Oil, Safety Helmets.

---
Built by Utkarsh
