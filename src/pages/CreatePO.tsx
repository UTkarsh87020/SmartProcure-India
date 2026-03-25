import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Loader2, Sparkles, IndianRupee, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { generateProductDescription } from "../services/gemini";

interface Vendor {
  id: number;
  name: string;
  city: string;
}

interface Product {
  id: number;
  name: string;
  unit_price: number;
  category: string;
}

interface Row {
  id: string;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  description?: string;
  isGenerating?: boolean;
}

export default function CreatePO() {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedVendor, setSelectedVendor] = useState<number>(0);
  const [rows, setRows] = useState<Row[]>([
    { id: Math.random().toString(36).substr(2, 9), product_id: 0, quantity: 1, unit_price: 0, subtotal: 0 }
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/vendors").then(res => res.json()),
      fetch("/api/products").then(res => res.json())
    ]).then(([vendorsData, productsData]) => {
      setVendors(vendorsData);
      setProducts(productsData);
    });
  }, []);

  const addRow = () => {
    setRows([...rows, { id: Math.random().toString(36).substr(2, 9), product_id: 0, quantity: 1, unit_price: 0, subtotal: 0 }]);
  };

  const removeRow = (id: string) => {
    if (rows.length > 1) {
      setRows(rows.filter(r => r.id !== id));
    }
  };

  const updateRow = (id: string, field: keyof Row, value: any) => {
    setRows(rows.map(row => {
      if (row.id === id) {
        const updatedRow = { ...row, [field]: value };
        if (field === "product_id") {
          const product = products.find(p => p.id === Number(value));
          updatedRow.unit_price = product?.unit_price || 0;
        }
        updatedRow.subtotal = updatedRow.quantity * updatedRow.unit_price;
        return updatedRow;
      }
      return row;
    }));
  };

  const handleGenerateDescription = async (rowId: string) => {
    const row = rows.find(r => r.id === rowId);
    const product = products.find(p => p.id === row?.product_id);
    
    if (!product) {
      toast.error("Please select a product first");
      return;
    }

    updateRow(rowId, "isGenerating", true);
    const description = await generateProductDescription(product.name, product.category);
    updateRow(rowId, "description", description);
    updateRow(rowId, "isGenerating", false);
  };

  const calculateTotals = () => {
    const subtotal = rows.reduce((acc, r) => acc + r.subtotal, 0);
    const gst = subtotal * 0.05;
    const total = subtotal + gst;
    return { subtotal, gst, total };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVendor) return toast.error("Please select a vendor");
    if (rows.some(r => r.product_id === 0)) return toast.error("Please select products for all rows");
    
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/purchase-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendor_id: selectedVendor,
          items: rows.map(r => ({ product_id: r.product_id, quantity: r.quantity }))
        })
      });
      
      if (response.ok) {
        toast.success("Purchase Order created successfully!");
        navigate("/");
      } else {
        toast.error("Failed to create Purchase Order");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const { subtotal, gst, total } = calculateTotals();

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate("/")} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeft size={20} className="text-slate-600" />
        </button>
        <h2 className="text-2xl font-bold text-slate-800">Create New Purchase Order</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Vendor Selection */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <label className="block text-sm font-semibold text-slate-700 mb-2">Select Vendor</label>
          <select 
            className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all bg-white"
            value={selectedVendor}
            onChange={(e) => setSelectedVendor(Number(e.target.value))}
            required
          >
            <option value="0">Choose a vendor...</option>
            {vendors.map(v => (
              <option key={v.id} value={v.id}>{v.name} ({v.city})</option>
            ))}
          </select>
        </div>

        {/* Product Rows */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Order Items</h3>
            <button 
              type="button" 
              onClick={addRow}
              className="flex items-center gap-2 text-sm font-medium text-teal-600 hover:text-teal-700 transition-colors"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>
          
          <div className="p-6 space-y-4">
            {rows.map((row, index) => (
              <div key={row.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-5">
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Product</label>
                    <select 
                      className="w-full p-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all bg-white text-sm"
                      value={row.product_id}
                      onChange={(e) => updateRow(row.id, "product_id", e.target.value)}
                      required
                    >
                      <option value="0">Select Product</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (₹{p.unit_price})</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Quantity</label>
                    <input 
                      type="number" 
                      min="1"
                      className="w-full p-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all text-sm"
                      value={row.quantity}
                      onChange={(e) => updateRow(row.id, "quantity", Number(e.target.value))}
                      required
                    />
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Unit Price</label>
                    <div className="p-2 text-sm font-medium text-slate-600">₹{row.unit_price}</div>
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Subtotal</label>
                    <div className="p-2 text-sm font-bold text-slate-800">₹{row.subtotal.toLocaleString('en-IN')}</div>
                  </div>
                  
                  <div className="md:col-span-1 flex justify-end">
                    <button 
                      type="button" 
                      onClick={() => removeRow(row.id)}
                      className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                      disabled={rows.length === 1}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                {/* AI Description Feature */}
                <div className="pt-2 border-t border-slate-200 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <button 
                      type="button"
                      onClick={() => handleGenerateDescription(row.id)}
                      disabled={row.isGenerating || !row.product_id}
                      className="flex items-center gap-2 text-xs font-medium text-purple-600 hover:text-purple-700 disabled:opacity-50 transition-colors"
                    >
                      <Sparkles size={14} />
                      {row.isGenerating ? "Generating..." : "AI Generate Description"}
                    </button>
                  </div>
                  {row.description && (
                    <p className="text-xs text-slate-500 italic bg-purple-50 p-2 rounded-lg border border-purple-100">
                      {row.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary & Submit */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-medium">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">GST (5%)</span>
              <span className="font-medium">₹{gst.toLocaleString('en-IN')}</span>
            </div>
            <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
              <span className="font-bold text-slate-800">Final Total</span>
              <span className="text-2xl font-bold text-teal-600 flex items-center gap-1">
                <IndianRupee size={20} />
                {total.toLocaleString('en-IN')}
              </span>
            </div>
          </div>
          
          <div className="flex items-end">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Processing...
                </>
              ) : (
                "Create Purchase Order"
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
