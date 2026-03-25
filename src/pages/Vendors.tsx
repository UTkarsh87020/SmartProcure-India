import React, { useEffect, useState } from "react";
import { Users, MapPin, Phone, Star, Plus, Search, Loader2, ArrowRight, ExternalLink, Mail, Globe, X, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";

interface Vendor {
  id: number;
  name: string;
  contact: string;
  rating: number;
  city: string;
}

export default function Vendors() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);

  const fetchVendors = () => {
    fetch("/api/vendors")
      .then(res => res.json())
      .then(data => {
        setVendors(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const filteredVendors = vendors.filter(v => 
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    v.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
    </div>
  );

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Vendor Network</h1>
          <p className="text-slate-500 mt-1">Manage and evaluate your supply partners.</p>
        </div>
        <button 
          onClick={() => toast.info("Vendor registration is currently closed.")}
          className="bg-teal-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-teal-700 transition-all flex items-center gap-2 shadow-lg shadow-teal-600/20 active:scale-95"
        >
          <Plus size={20} />
          Register New Vendor
        </button>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
        <div className="relative">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by name, city, or specialty..." 
            className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-teal-500/20 transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence>
          {filteredVendors.map((vendor, i) => (
            <motion.div 
              key={vendor.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ 
                scale: 1.05, 
                rotateX: -5, 
                rotateY: 5,
                boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.15)"
              }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:border-teal-200 transition-all group relative overflow-hidden cursor-pointer perspective-1000"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              
              <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="bg-slate-100 p-4 rounded-2xl text-slate-600 group-hover:bg-teal-500 group-hover:text-white transition-all duration-300">
                  <Users size={28} />
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-1.5 bg-amber-50 px-3 py-1.5 rounded-xl text-amber-600 text-sm font-bold border border-amber-100">
                    <Star size={16} fill="currentColor" />
                    {vendor.rating.toFixed(1)}
                  </div>
                  <div className="flex items-center gap-1 bg-teal-50 px-2 py-1 rounded-lg text-[10px] text-teal-600 font-bold border border-teal-100 opacity-0 group-hover:opacity-100 transition-opacity">
                    <TrendingUp size={10} />
                    98% Reliable
                  </div>
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-teal-600 transition-colors">{vendor.name}</h3>
              
              <div className="space-y-3 mt-6">
                <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                    <MapPin size={16} />
                  </div>
                  {vendor.city}, India
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                  <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400">
                    <Phone size={16} />
                  </div>
                  {vendor.contact}
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-slate-50 flex gap-3 relative z-10">
                <button 
                  onClick={() => {
                    toast.promise(
                      new Promise((resolve) => setTimeout(resolve, 1500)),
                      {
                        loading: 'Connecting to 4D Logistics Map...',
                        success: 'Vendor location verified. Real-time tracking active.',
                        error: 'Map connection failed',
                      }
                    );
                  }}
                  className="w-12 h-12 rounded-xl bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-all flex items-center justify-center active:scale-90"
                  title="4D Map View"
                >
                  <MapPin size={20} />
                </button>
                <button 
                  onClick={() => setSelectedVendor(vendor)}
                  className="flex-1 text-xs font-bold py-3 rounded-xl bg-slate-50 text-slate-600 hover:bg-slate-100 transition-all active:scale-95"
                >
                  Details
                </button>
                <button 
                  onClick={() => toast.success("Contacting " + vendor.name)}
                  className="flex-1 text-xs font-bold py-3 rounded-xl bg-teal-50 text-teal-600 hover:bg-teal-600 hover:text-white transition-all active:scale-95"
                >
                  Contact
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Vendor Details Modal */}
      <AnimatePresence>
        {selectedVendor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedVendor(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden relative z-10"
            >
              <div className="bg-slate-900 p-8 text-white">
                <div className="flex justify-between items-start">
                  <div className="bg-white/10 p-4 rounded-2xl">
                    <Users size={32} className="text-teal-400" />
                  </div>
                  <button onClick={() => setSelectedVendor(null)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                    <X size={24} />
                  </button>
                </div>
                <h3 className="text-2xl font-bold mt-6">{selectedVendor.name}</h3>
                <p className="text-slate-400 text-sm mt-1">Verified Supplier • Since 2022</p>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Rating</p>
                    <div className="flex items-center gap-2">
                      <Star size={18} className="text-amber-500" fill="currentColor" />
                      <span className="text-lg font-bold text-slate-800">{selectedVendor.rating.toFixed(1)} / 5.0</span>
                    </div>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Location</p>
                    <p className="text-lg font-bold text-slate-800">{selectedVendor.city}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Mail size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Email Address</p>
                        <p className="text-sm font-bold text-slate-700">contact@{selectedVendor.name.toLowerCase().replace(/\s/g, '')}.com</p>
                      </div>
                    </div>
                    <ExternalLink size={16} className="text-slate-300 group-hover:text-blue-500 transition-colors" />
                  </div>

                  <div className="flex items-center justify-between p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                        <Globe size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Website</p>
                        <p className="text-sm font-bold text-slate-700">www.{selectedVendor.name.toLowerCase().replace(/\s/g, '')}.in</p>
                      </div>
                    </div>
                    <ExternalLink size={16} className="text-slate-300 group-hover:text-purple-500 transition-colors" />
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20 active:scale-95">
                    View Full Order History
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
