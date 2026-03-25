import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from "react-router-dom";
import { LayoutDashboard, PlusCircle, ShoppingCart, Users, Package, LogOut, Bell, Search as SearchIcon, Menu, X, Sparkles, MessageSquare, Zap, History, Cpu, Globe, ArrowRight, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import Dashboard from "./pages/Dashboard";
import CreatePO from "./pages/CreatePO";
import Vendors from "./pages/Vendors";
import Inventory from "./pages/Inventory";
import Login from "./pages/Login";
import { Toaster, toast } from "sonner";

const NavLink = ({ to, icon: Icon, children, active }: { to: string, icon: any, children: React.ReactNode, active: boolean }) => (
  <Link 
    to={to} 
    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
      active 
        ? "bg-teal-500/10 text-teal-400 font-semibold" 
        : "text-slate-400 hover:text-white hover:bg-slate-800/50"
    }`}
  >
    {active && (
      <motion.div 
        layoutId="activeNav"
        className="absolute left-0 w-1 h-6 bg-teal-500 rounded-r-full"
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      />
    )}
    <Icon size={20} className={active ? "text-teal-400" : "group-hover:scale-110 transition-transform"} />
    <span>{children}</span>
  </Link>
);

function AppContent({ user, handleLogout }: { user: any, handleLogout: () => void }) {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMagicDrawerOpen, setIsMagicDrawerOpen] = useState(false);
  const [isTimeMachineOpen, setIsTimeMachineOpen] = useState(false);
  const [is4DMode, setIs4DMode] = useState(false);
  const [showCommandCenter, setShowCommandCenter] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex items-center justify-between sticky top-0 z-50">
        <h1 className="text-xl font-bold text-teal-400">SmartProcure</h1>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-800 rounded-lg">
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-0 z-40 md:relative md:z-auto
        w-full md:w-72 bg-slate-900 text-white flex-shrink-0 flex flex-col
        transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
        <div className="p-8 hidden md:block">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20">
              <ShoppingCart className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white">SmartProcure</h1>
              <p className="text-[10px] text-teal-500 font-bold uppercase tracking-[0.2em]">India Edition</p>
            </div>
          </div>
        </div>
        
          <nav className="mt-4 px-4 space-y-1 flex-1 overflow-y-auto">
            <NavLink to="/" icon={LayoutDashboard} active={location.pathname === "/"}>Dashboard</NavLink>
            <NavLink to="/create" icon={PlusCircle} active={location.pathname === "/create"}>Create PO</NavLink>
            
            <div className="pt-8 pb-4 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Management</div>
            <NavLink to="/vendors" icon={Users} active={location.pathname === "/vendors"}>Vendors</NavLink>
            <NavLink to="/inventory" icon={Package} active={location.pathname === "/inventory"}>Inventory</NavLink>
            
            <div className="pt-8 pb-4 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">4D Intelligence</div>
            <button 
              onClick={() => setIsTimeMachineOpen(true)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
            >
              <History size={20} />
              <span>Time Machine</span>
            </button>
            <button 
              onClick={() => setIsMagicDrawerOpen(true)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
            >
              <Zap size={20} />
              <span>AI Insights</span>
            </button>
            <button 
              onClick={() => setIs4DMode(!is4DMode)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                is4DMode ? 'bg-teal-500 text-white font-bold' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Cpu size={20} />
              <span>4D Mode {is4DMode ? 'ON' : 'OFF'}</span>
            </button>
          </nav>
          
          <div className="p-6 border-t border-slate-800/50 bg-slate-900/50 backdrop-blur-sm">
            <button 
              onClick={() => setShowCommandCenter(true)}
              className="w-full mb-4 bg-slate-800/40 p-4 rounded-2xl border border-slate-700/30 hover:bg-slate-700/50 transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                  <Globe size={20} />
                </div>
                <div className="text-left overflow-hidden">
                  <p className="text-sm font-bold truncate">Command Center</p>
                  <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Global Metrics</p>
                </div>
              </div>
            </button>
            <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-700/30 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white font-bold shadow-lg shadow-teal-500/20">
                {user?.name?.charAt(0) || "U"}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-bold truncate">{user?.name || "Utkarsh"}</p>
                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Procurement Admin</p>
              </div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-all duration-300 text-sm font-bold group"
          >
            <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 overflow-y-auto relative perspective-1000 transition-all duration-700 ${
        is4DMode ? 'bg-slate-950' : 'bg-slate-50'
      }`}>
        {is4DMode && (
          <div className="absolute inset-0 pointer-events-none z-0 opacity-20">
            <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #0d9488 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
            <motion.div 
              animate={{ 
                background: [
                  'radial-gradient(circle at 0% 0%, #0d9488 0%, transparent 50%)',
                  'radial-gradient(circle at 100% 100%, #0d9488 0%, transparent 50%)',
                  'radial-gradient(circle at 0% 100%, #0d9488 0%, transparent 50%)',
                  'radial-gradient(circle at 100% 0%, #0d9488 0%, transparent 50%)',
                ]
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0"
            />
          </div>
        )}
        <header className={`backdrop-blur-md border-b px-8 py-4 flex items-center justify-between sticky top-0 z-30 transition-colors ${
          is4DMode ? 'bg-slate-900/80 border-slate-800 text-white' : 'bg-white/80 border-slate-200'
        }`}>
          <div className="flex items-center gap-4 flex-1">
            <div className="relative max-w-md w-full hidden lg:block">
              <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search anything..." 
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-100 border-transparent focus:bg-white focus:ring-2 focus:ring-teal-500/20 transition-all text-sm"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Current Session</span>
              <span className="text-sm font-semibold text-slate-700">
                {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>
            <button className="relative p-2 text-slate-400 hover:text-teal-500 hover:bg-teal-50 rounded-xl transition-all">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
          </div>
        </header>
        
        <div className="p-4 md:p-8 max-w-[1600px] mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, rotateX: 5, y: 20 }}
              animate={{ opacity: 1, rotateX: 0, y: 0 }}
              exit={{ opacity: 0, rotateX: -5, y: -20 }}
              transition={{ duration: 0.4, type: "spring", damping: 20 }}
              className="transform-gpu"
            >
              <Routes location={location}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/create" element={<CreatePO />} />
                <Route path="/vendors" element={<Vendors />} />
                <Route path="/inventory" element={<Inventory />} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Floating Magic Button */}
        <motion.button
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsMagicDrawerOpen(true)}
          className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white shadow-2xl shadow-teal-500/40 z-50 group"
        >
          <Sparkles size={28} className="group-hover:animate-pulse" />
          <div className="absolute -top-2 -right-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-white">AI</div>
        </motion.button>
      </main>

      {/* Magic AI Drawer */}
      <AnimatePresence>
        {isMagicDrawerOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMagicDrawerOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[70] flex flex-col"
            >
              <div className="p-8 bg-slate-900 text-white">
                <div className="flex justify-between items-center mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center">
                      <Sparkles size={20} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">Magic Assistant</h3>
                      <p className="text-xs text-teal-400 font-bold uppercase tracking-wider">4D Intelligence Active</p>
                    </div>
                  </div>
                  <button onClick={() => setIsMagicDrawerOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                    <X size={24} />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Efficiency</p>
                    <p className="text-xl font-bold text-teal-400">+24%</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Savings</p>
                    <p className="text-xl font-bold text-amber-400">₹4.2L</p>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 p-8 overflow-y-auto space-y-6">
                <div className="bg-teal-50 p-6 rounded-3xl border border-teal-100">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-teal-500 flex-shrink-0 flex items-center justify-center text-white">
                      <Cpu size={20} />
                    </div>
                    <div className="space-y-2">
                      <p className="text-sm font-bold text-slate-800">Smart Alert: Stock Optimization</p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        Based on current consumption patterns, I recommend increasing the order frequency for "Industrial Bearings" by 15% to avoid stockouts next month.
                      </p>
                      <button className="text-xs font-bold text-teal-600 hover:underline">Apply Optimization</button>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Quick 4D Actions</h4>
                  <button className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-teal-50 transition-colors group">
                    <div className="flex items-center gap-3">
                      <Zap size={18} className="text-teal-500" />
                      <span className="text-sm font-bold text-slate-700">Predictive Spend Analysis</span>
                    </div>
                    <ArrowRight size={16} className="text-slate-300 group-hover:text-teal-500" />
                  </button>
                  <button className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-teal-50 transition-colors group">
                    <div className="flex items-center gap-3">
                      <Globe size={18} className="text-blue-500" />
                      <span className="text-sm font-bold text-slate-700">Global Vendor Benchmarking</span>
                    </div>
                    <ArrowRight size={16} className="text-slate-300 group-hover:text-blue-500" />
                  </button>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Ask Magic AI..." 
                    className="w-full pl-4 pr-12 py-4 rounded-2xl bg-slate-100 border-none focus:ring-2 focus:ring-teal-500/20 text-sm font-medium"
                  />
                  <button className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-teal-500 text-white rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20">
                    <Zap size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Time Machine Drawer */}
      <AnimatePresence>
        {isTimeMachineOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsTimeMachineOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 w-full h-[70vh] bg-white shadow-2xl z-[70] rounded-t-[3rem] flex flex-col overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                    <History size={24} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900">Procurement Time Machine</h3>
                    <p className="text-sm text-slate-500">Visualizing the 4th dimension of your supply chain.</p>
                  </div>
                </div>
                <button onClick={() => setIsTimeMachineOpen(false)} className="p-3 hover:bg-slate-100 rounded-2xl transition-colors">
                  <X size={24} />
                </button>
              </div>
              
              <div className="flex-1 p-12 overflow-x-auto">
                <div className="flex items-center gap-12 min-w-max h-full">
                  {[
                    { date: "Jan 2026", event: "System Migration", status: "Completed", color: "teal" },
                    { date: "Feb 2026", event: "Vendor Expansion", status: "Active", color: "blue" },
                    { date: "Mar 2026", event: "Current Quarter", status: "In Progress", color: "indigo", current: true },
                    { date: "Apr 2026", event: "AI Forecasting", status: "Planned", color: "purple" },
                    { date: "May 2026", event: "Global Integration", status: "Planned", color: "rose" },
                  ].map((item, i) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className={`relative p-8 rounded-[2.5rem] w-72 border-2 transition-all ${
                        item.current ? `border-${item.color}-500 bg-${item.color}-50/30 shadow-2xl shadow-${item.color}-500/10` : "border-slate-100 bg-white"
                      }`}
                    >
                      {item.current && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-500 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">Present</div>
                      )}
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{item.date}</p>
                      <h4 className="text-xl font-bold text-slate-800 mb-4">{item.event}</h4>
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-${item.color}-50 text-${item.color}-600 text-[10px] font-bold uppercase`}>
                        <div className={`w-1.5 h-1.5 rounded-full bg-${item.color}-500 animate-pulse`} />
                        {item.status}
                      </div>
                      
                      {i < 4 && (
                        <div className="absolute top-1/2 -right-12 w-12 h-0.5 bg-slate-100" />
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
              
              <div className="p-8 bg-slate-50 border-t border-slate-100 text-center">
                <button className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-xl shadow-slate-900/20">
                  Generate Full Audit Trail
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <Toaster position="top-right" richColors closeButton />
      {/* Command Center Overlay */}
      <AnimatePresence>
        {showCommandCenter && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-slate-950 text-white p-12 overflow-y-auto"
          >
            <div className="max-w-7xl mx-auto">
              <div className="flex justify-between items-center mb-16">
                <div>
                  <h2 className="text-4xl font-black tracking-tighter">COMMAND<span className="text-teal-500">CENTER</span></h2>
                  <p className="text-slate-400 mt-2">Global Procurement Intelligence & Real-time Metrics</p>
                </div>
                <button 
                  onClick={() => setShowCommandCenter(false)}
                  className="w-16 h-16 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-all"
                >
                  <X size={32} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                {[
                  { label: "Global Efficiency", value: "94.2%", color: "teal" },
                  { label: "Network Health", value: "Optimal", color: "blue" },
                  { label: "Risk Factor", value: "Low", color: "emerald" },
                ].map((stat, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white/5 p-8 rounded-3xl border border-white/10"
                  >
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                    <p className={`text-5xl font-black mt-4 text-${stat.color}-400`}>{stat.value}</p>
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white/5 p-8 rounded-3xl border border-white/10 h-96 flex items-center justify-center">
                  <div className="text-center">
                    <TrendingUp size={64} className="text-teal-500 mx-auto mb-6 opacity-20" />
                    <p className="text-slate-400 font-bold">Real-time Data Stream Active</p>
                    <div className="mt-4 flex gap-1 justify-center">
                      {[1,2,3,4,5].map(i => (
                        <motion.div 
                          key={i}
                          animate={{ height: [10, 30, 10] }}
                          transition={{ duration: 1, repeat: Infinity, delay: i * 0.1 }}
                          className="w-1 bg-teal-500 rounded-full"
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="bg-white/5 p-8 rounded-3xl border border-white/10 h-96">
                  <h3 className="text-xl font-bold mb-6">System Logs</h3>
                  <div className="space-y-4 font-mono text-xs text-slate-400">
                    <p><span className="text-teal-500">[OK]</span> AI Engine initialized successfully</p>
                    <p><span className="text-teal-500">[OK]</span> 4D Time Machine synced with database</p>
                    <p><span className="text-blue-500">[INFO]</span> New vendor registration detected in Mumbai</p>
                    <p><span className="text-amber-500">[WARN]</span> Stock level low for SKU: LAP-2024</p>
                    <p><span className="text-teal-500">[OK]</span> Predictive spend analysis completed</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.error) {
            handleLogout();
          } else {
            setUser(data);
          }
          setLoading(false);
        })
        .catch(() => {
          handleLogout();
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [token]);

  const handleLogin = (newToken: string, newUser: any) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center gap-4">
      <motion.div 
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        className="h-12 w-12 border-4 border-teal-500/20 border-t-teal-500 rounded-full"
      />
      <p className="text-teal-500 font-bold tracking-widest text-xs uppercase animate-pulse">Initializing SmartProcure 4D</p>
    </div>
  );

  if (!token) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
        <Toaster position="top-right" richColors />
      </Router>
    );
  }

  return (
    <Router>
      <AppContent user={user} handleLogout={handleLogout} />
    </Router>
  );
}
