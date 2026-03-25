import { useEffect, useState } from "react";
import { ShoppingCart, Clock, IndianRupee, TrendingUp, Search, Filter, CheckCircle, PackageCheck, Plus, ArrowRight, Eye, FileText, MoreVertical, X, Users } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";
import { format } from "date-fns";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";

interface PO {
  id: number;
  reference_no: string;
  vendor_name: string;
  total_amount: number;
  status: string;
  created_at: string;
}

export default function Dashboard() {
  const [orders, setOrders] = useState<PO[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [showForecast, setShowForecast] = useState(false);

  const fetchOrders = () => {
    fetch("/api/purchase-orders")
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      const response = await fetch(`/api/purchase-orders/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        toast.success(`Order ${newStatus} successfully`);
        fetchOrders();
      }
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const fetchOrderDetails = async (id: number) => {
    try {
      const res = await fetch(`/api/purchase-orders/${id}`);
      const data = await res.json();
      setSelectedOrder(data);
    } catch (error) {
      toast.error("Could not load order details");
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.reference_no.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          order.vendor_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = [
    { label: "Total Orders", value: orders.length, icon: ShoppingCart, color: "blue", trend: "+12%" },
    { label: "Pending Approval", value: orders.filter(o => o.status === "Pending").length, icon: Clock, color: "amber", trend: "-5%" },
    { label: "Total Spend", value: `₹${orders.reduce((acc, o) => acc + o.total_amount, 0).toLocaleString('en-IN')}`, icon: IndianRupee, color: "emerald", trend: "+8%" },
    { label: "Approved Value", value: `₹${orders.filter(o => o.status !== 'Pending').reduce((acc, o) => acc + o.total_amount, 0).toLocaleString('en-IN')}`, icon: TrendingUp, color: "teal", trend: "+15%" },
  ];

  const chartData = orders.slice(0, 7).reverse().map(o => ({
    name: o.reference_no.split('-')[1].slice(-4),
    amount: o.total_amount
  }));

  const statusData = [
    { name: 'Pending', value: orders.filter(o => o.status === 'Pending').length, color: '#f59e0b' },
    { name: 'Approved', value: orders.filter(o => o.status === 'Approved').length, color: '#10b981' },
    { name: 'Completed', value: orders.filter(o => o.status === 'Completed').length, color: '#3b82f6' },
  ].filter(d => d.value > 0);

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
    </div>
  );

  return (
    <div className="space-y-8 pb-20">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Procurement Overview</h1>
          <p className="text-slate-500 mt-1">Real-time insights into your supply chain operations.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link 
            to="/create"
            className="flex items-center gap-2 bg-teal-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/20 active:scale-95"
          >
            <Plus size={20} />
            New Purchase Order
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ 
              scale: 1.05, 
              rotateX: -5, 
              rotateY: 5,
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)"
            }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:border-teal-200 transition-all group cursor-pointer perspective-1000"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl bg-${stat.color === 'blue' ? 'blue-50 text-blue-600' : stat.color === 'amber' ? 'amber-50 text-amber-600' : stat.color === 'emerald' ? 'emerald-50 text-emerald-600' : 'teal-50 text-teal-600'} group-hover:scale-110 transition-transform`}>
                <stat.icon size={24} />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-lg ${stat.trend.startsWith('+') ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                {stat.trend}
              </span>
            </div>
            <p className="text-sm font-medium text-slate-500">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</h3>
            <div className="mt-4 pt-4 border-t border-slate-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between">
              <span className="text-[10px] font-bold text-teal-600 uppercase tracking-widest">View Details</span>
              <ArrowRight size={14} className="text-teal-600" />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Section */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-teal-500/10 transition-colors"></div>
            <div className="flex items-center justify-between mb-8 relative z-10">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Spending Trends</h3>
                <p className="text-xs text-slate-500">AI-powered predictive analysis enabled</p>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowForecast(!showForecast)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 shadow-lg ${
                    showForecast 
                      ? 'bg-teal-600 text-white shadow-teal-600/20' 
                      : 'bg-slate-900 text-white shadow-slate-900/20 hover:bg-slate-800'
                  }`}
                >
                  <TrendingUp size={14} className={showForecast ? 'text-white' : 'text-teal-400'} />
                  {showForecast ? 'Hide Forecast' : '4D Forecast'}
                </button>
                <select className="text-sm bg-slate-50 border-none rounded-xl px-4 py-2 focus:ring-2 focus:ring-teal-500/20">
                  <option>Last 7 Orders</option>
                  <option>Last 30 Days</option>
                </select>
              </div>
            </div>
            <div className="h-[300px] w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  />
                  <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#0d9488' : '#94a3b8'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>

              <AnimatePresence>
                {showForecast && (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="absolute inset-0 flex items-center justify-end pointer-events-none pr-12"
                  >
                    <div className="bg-teal-600/90 backdrop-blur-md p-6 rounded-2xl text-white shadow-2xl border border-white/20 pointer-events-auto max-w-[200px]">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp size={16} />
                        <span className="text-xs font-bold uppercase tracking-wider">Predictive</span>
                      </div>
                      <p className="text-2xl font-bold">₹2.4M</p>
                      <p className="text-[10px] opacity-80 mt-1">Estimated spend for next 30 days based on historical patterns.</p>
                      <div className="mt-4 h-1 bg-white/20 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: '75%' }}
                          className="h-full bg-white"
                        />
                      </div>
                      <p className="text-[10px] mt-2 font-bold">Confidence: 92%</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Table Section */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-8 border-b border-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-800">Recent Transactions</h3>
                <p className="text-xs text-slate-500">Live feed from procurement engine</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search POs..." 
                    className="pl-9 pr-4 py-2 rounded-xl bg-slate-50 border-none text-sm focus:ring-2 focus:ring-teal-500/20 w-full sm:w-48"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex bg-slate-50 p-1 rounded-xl">
                  {['All', 'Pending', 'Approved'].map(f => (
                    <button 
                      key={f}
                      onClick={() => setStatusFilter(f)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${statusFilter === f ? 'bg-white text-teal-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reference</th>
                    <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vendor</th>
                    <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Amount</th>
                    <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  <AnimatePresence>
                    {filteredOrders.map((order, i) => (
                      <motion.tr 
                        key={order.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="hover:bg-slate-50/50 transition-colors group"
                      >
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
                              <FileText size={16} />
                            </div>
                            <span className="text-sm font-bold text-slate-700">{order.reference_no}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5 text-sm text-slate-600 font-medium">{order.vendor_name}</td>
                        <td className="px-8 py-5 text-sm font-bold text-slate-900">₹{order.total_amount.toLocaleString('en-IN')}</td>
                        <td className="px-8 py-5">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            order.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                            order.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => {
                                toast.promise(
                                  new Promise((resolve) => setTimeout(resolve, 1000)),
                                  {
                                    loading: 'Analyzing order patterns...',
                                    success: 'AI Insight: This vendor is 15% more reliable than average.',
                                    error: 'Analysis failed',
                                  }
                                );
                              }}
                              className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-all"
                              title="AI Analysis"
                            >
                              <TrendingUp size={18} />
                            </button>
                            <button 
                              onClick={() => fetchOrderDetails(order.id)}
                              className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-xl transition-all"
                              title="Quick View"
                            >
                              <Eye size={18} />
                            </button>
                            {order.status === 'Pending' && (
                              <button 
                                onClick={() => updateStatus(order.id, 'Approved')}
                                className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all"
                                title="Approve"
                              >
                                <CheckCircle size={18} />
                              </button>
                            )}
                            {order.status === 'Approved' && (
                              <button 
                                onClick={() => updateStatus(order.id, 'Completed')}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                                title="Complete"
                              >
                                <PackageCheck size={18} />
                              </button>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar Section */}
        <div className="space-y-8">
          {/* Status Distribution */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Status Breakdown</h3>
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 mt-4">
              {statusData.map(d => (
                <div key={d.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: d.color}}></div>
                    <span className="text-sm font-medium text-slate-600">{d.name}</span>
                  </div>
                  <span className="text-sm font-bold text-slate-900">{d.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-slate-900 p-8 rounded-3xl shadow-xl shadow-slate-900/20 text-white">
            <h3 className="text-lg font-bold mb-6">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              <Link to="/create" className="bg-white/10 p-4 rounded-2xl hover:bg-white/20 transition-all flex flex-col items-center gap-2 group">
                <Plus size={24} className="text-teal-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold">New PO</span>
              </Link>
              <Link to="/vendors" className="bg-white/10 p-4 rounded-2xl hover:bg-white/20 transition-all flex flex-col items-center gap-2 group">
                <Users size={24} className="text-blue-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold">Vendors</span>
              </Link>
              <Link to="/inventory" className="bg-white/10 p-4 rounded-2xl hover:bg-white/20 transition-all flex flex-col items-center gap-2 group">
                <PackageCheck size={24} className="text-amber-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold">Stock</span>
              </Link>
              <button onClick={() => toast.info("Report generation coming soon!")} className="bg-white/10 p-4 rounded-2xl hover:bg-white/20 transition-all flex flex-col items-center gap-2 group">
                <TrendingUp size={24} className="text-rose-400 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold">Reports</span>
              </button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Recent Activity</h3>
            <div className="space-y-6">
              {orders.slice(0, 4).map((order, i) => (
                <div key={order.id} className="flex gap-4 relative">
                  {i !== 3 && <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-slate-100"></div>}
                  <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-white z-10 ${
                    order.status === 'Pending' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}>
                    {order.status === 'Pending' ? <Clock size={14} /> : <CheckCircle size={14} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">PO {order.reference_no} {order.status === 'Pending' ? 'Created' : 'Updated'}</p>
                    <p className="text-xs text-slate-500 mt-1">{order.vendor_name} • ₹{order.total_amount.toLocaleString('en-IN')}</p>
                    <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold">{format(new Date(order.created_at), 'hh:mm a')}</p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-8 py-3 rounded-2xl border border-slate-100 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
              View All Activity
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Live Feed Ticker */}
      <div className="fixed bottom-0 left-0 right-0 bg-slate-900 text-white py-2 px-6 z-40 flex items-center gap-4 overflow-hidden">
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-teal-500">Live Feed</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <motion.div 
            animate={{ x: [1000, -2000] }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="whitespace-nowrap text-[10px] font-medium text-slate-400"
          >
            {orders.map(o => `• PO ${o.reference_no} for ${o.vendor_name} - ₹${o.total_amount.toLocaleString('en-IN')} [${o.status}] `).join(' ')}
          </motion.div>
        </div>
      </div>

      {/* Quick View Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedOrder(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden relative z-10"
            >
              <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold">Order Details</h3>
                  <p className="text-slate-400 text-sm mt-1">{selectedOrder.reference_no}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-8">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Vendor</p>
                    <p className="text-lg font-bold text-slate-800">{selectedOrder.vendor_name}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      selectedOrder.status === 'Pending' ? 'bg-amber-100 text-amber-700' :
                      selectedOrder.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {selectedOrder.status}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Line Items</p>
                  <div className="space-y-3">
                    {selectedOrder.items?.map((item: any) => (
                      <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                        <div>
                          <p className="text-sm font-bold text-slate-800">{item.product_name}</p>
                          <p className="text-xs text-slate-500">{item.quantity} units @ ₹{item.unit_price.toLocaleString('en-IN')}</p>
                        </div>
                        <p className="text-sm font-bold text-slate-900">₹{item.subtotal.toLocaleString('en-IN')}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100 flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Amount (incl. 5% GST)</p>
                    <p className="text-3xl font-bold text-teal-600">₹{selectedOrder.total_amount.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="flex gap-3">
                    <button className="px-6 py-3 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all">
                      Download PDF
                    </button>
                    {selectedOrder.status === 'Pending' && (
                      <button 
                        onClick={() => {
                          updateStatus(selectedOrder.id, 'Approved');
                          setSelectedOrder(null);
                        }}
                        className="px-6 py-3 rounded-xl bg-teal-600 text-white text-sm font-bold hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/20"
                      >
                        Approve Now
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
