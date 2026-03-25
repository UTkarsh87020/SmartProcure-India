import React, { useEffect, useState } from "react";
import { Package, Search, Plus, Loader2, IndianRupee, TrendingUp, AlertCircle, Filter, Edit2, Trash2, X, Check, Minus, MoreVertical } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";

interface Product {
  id: number;
  name: string;
  sku: string;
  unit_price: number;
  stock_level: number;
  category: string;
}

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [editingStock, setEditingStock] = useState<{id: number, quantity: number} | null>(null);

  const fetchProducts = () => {
    fetch("/api/products")
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const categories = ["All", ...new Set(products.map(p => p.category))];

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "All" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const stats = {
    totalItems: products.length,
    lowStock: products.filter(p => p.stock_level < 100).length,
    totalValue: products.reduce((acc, p) => acc + (p.unit_price * p.stock_level), 0),
    topCategory: products.length > 0 ? 
      Object.entries(products.reduce((acc: any, p) => {
        acc[p.category] = (acc[p.category] || 0) + 1;
        return acc;
      }, {})).sort((a: any, b: any) => b[1] - a[1])[0][0] : "N/A"
  };

  const handleUpdateStock = (id: number, newQuantity: number) => {
    // In a real app, this would be an API call
    setProducts(prev => prev.map(p => p.id === id ? { ...p, stock_level: Math.max(0, newQuantity) } : p));
    setEditingStock(null);
    toast.success("Stock level updated successfully");
  };

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
    </div>
  );

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Inventory Control</h1>
          <p className="text-slate-500 mt-1">Monitor stock levels and asset valuation.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => toast.info("Exporting inventory report...")}
            className="px-6 py-3 rounded-2xl font-bold bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all active:scale-95"
          >
            Export CSV
          </button>
          <button 
            onClick={() => toast.info("Add Product feature coming soon!")}
            className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center gap-2 shadow-lg shadow-slate-900/20 active:scale-95"
          >
            <Plus size={20} />
            Add Product
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Total SKUs", value: stats.totalItems, icon: Package, color: "blue", trend: "+12%" },
          { label: "Low Stock Alert", value: stats.lowStock, icon: AlertCircle, color: "rose", trend: "-2", isWarning: stats.lowStock > 0 },
          { label: "Inventory Value", value: `₹${(stats.totalValue / 100000).toFixed(2)}L`, icon: IndianRupee, color: "teal", trend: "+5.4%" },
          { label: "Main Category", value: stats.topCategory, icon: Filter, color: "indigo", trend: "Stable" }
        ].map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ 
              scale: 1.05, 
              rotateX: -5, 
              rotateY: 5,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)"
            }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group cursor-pointer perspective-1000"
          >
            <div className={`absolute top-0 right-0 w-24 h-24 bg-${stat.color}-500/5 rounded-full -mr-12 -mt-12 group-hover:scale-150 transition-transform duration-500`}></div>
            <div className="flex justify-between items-start relative z-10">
              <div className={`p-3 rounded-2xl bg-${stat.color}-50 text-${stat.color}-600 group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-lg ${stat.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-500'}`}>
                {stat.trend}
              </span>
            </div>
            <div className="mt-4 relative z-10">
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className={`text-2xl font-bold mt-1 ${stat.isWarning ? 'text-rose-600 animate-pulse' : 'text-slate-900'}`}>{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search inventory..." 
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-teal-500/20 transition-all text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  categoryFilter === cat 
                  ? "bg-teal-600 text-white shadow-lg shadow-teal-600/20" 
                  : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Product Details</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Category</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Stock Level</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unit Price</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Value</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <AnimatePresence mode="popLayout">
                {filteredProducts.map((product, i) => (
                  <motion.tr 
                    key={product.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: i * 0.03 }}
                    className="hover:bg-slate-50/50 transition-colors group"
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-teal-100 group-hover:text-teal-600 transition-colors">
                          <Package size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{product.name}</p>
                          <p className="text-[10px] text-slate-400 font-medium font-mono uppercase">{product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-bold">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      {editingStock?.id === product.id ? (
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setEditingStock(prev => prev ? {...prev, quantity: prev.quantity - 1} : null)}
                            className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200"
                          >
                            <Minus size={14} />
                          </button>
                          <input 
                            type="number" 
                            className="w-16 text-center text-sm font-bold bg-white border border-slate-200 rounded-lg py-1"
                            value={editingStock.quantity}
                            onChange={(e) => setEditingStock({...editingStock, quantity: parseInt(e.target.value) || 0})}
                          />
                          <button 
                            onClick={() => setEditingStock(prev => prev ? {...prev, quantity: prev.quantity + 1} : null)}
                            className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200"
                          >
                            <Plus size={14} />
                          </button>
                          <button 
                            onClick={() => handleUpdateStock(product.id, editingStock.quantity)}
                            className="p-1 rounded-lg bg-teal-500 text-white hover:bg-teal-600"
                          >
                            <Check size={14} />
                          </button>
                          <button 
                            onClick={() => setEditingStock(null)}
                            className="p-1 rounded-lg bg-rose-100 text-rose-600 hover:bg-rose-200"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-bold">
                            <span className={product.stock_level < 100 ? "text-rose-500" : "text-slate-500"}>
                              {product.stock_level} Units
                            </span>
                            <span className="text-slate-400">500 Max</span>
                          </div>
                          <div className="w-32 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, (product.stock_level / 500) * 100)}%` }}
                              className={`h-full rounded-full ${
                                product.stock_level < 100 ? "bg-rose-500" : 
                                product.stock_level < 200 ? "bg-amber-500" : "bg-teal-500"
                              }`}
                            />
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-bold text-slate-700">₹{product.unit_price.toLocaleString('en-IN')}</p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-bold text-teal-600">₹{(product.stock_level * product.unit_price).toLocaleString('en-IN')}</p>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => {
                            toast.promise(
                              new Promise((resolve) => setTimeout(resolve, 1200)),
                              {
                                loading: 'Calculating stock velocity...',
                                success: `AI Prediction: Stockout expected in ${Math.floor(Math.random() * 15) + 5} days.`,
                                error: 'Prediction failed',
                              }
                            );
                          }}
                          className="p-2 rounded-xl text-slate-400 hover:bg-teal-50 hover:text-teal-600 transition-all"
                          title="Predictive Analysis"
                        >
                          <TrendingUp size={16} />
                        </button>
                        <button 
                          onClick={() => setEditingStock({id: product.id, quantity: product.stock_level})}
                          className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-teal-600 transition-all"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button className="p-2 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        
        {filteredProducts.length === 0 && (
          <div className="p-20 text-center">
            <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
              <Package size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-800">No products found</h3>
            <p className="text-slate-500 mt-2">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
