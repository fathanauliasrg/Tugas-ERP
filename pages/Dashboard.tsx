import React from 'react';
import { useERP } from '../context/ERPContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';
import { TrendingUp, Users, Package, DollarSign, Activity } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { orders, products, customers } = useERP();

  const totalRevenue = orders.reduce((acc, o) => acc + o.totalAmount, 0);
  const lowStockCount = products.filter(p => p.stock <= p.minStockLevel).length;
  
  // Prepare Chart Data (Simulated daily revenue)
  const chartData = orders.map((o, idx) => ({
    name: `Order ${idx + 1}`,
    amount: o.totalAmount,
    cost: o.totalAmount * 0.7 // Mock margin
  })).slice(-10); // Last 10 orders

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard 
            title="Total Revenue" 
            value={`$${totalRevenue.toLocaleString()}`} 
            trend="+12.5%" 
            icon={<DollarSign className="text-gold-500" />} 
        />
        <StatCard 
            title="Active Orders" 
            value={orders.length.toString()} 
            trend="+5%" 
            icon={<Package className="text-blue-500" />} 
        />
        <StatCard 
            title="Customers" 
            value={customers.length.toString()} 
            trend="+2.1%" 
            icon={<Users className="text-purple-500" />} 
        />
        <StatCard 
            title="Low Stock Alerts" 
            value={lowStockCount.toString()} 
            trend={lowStockCount > 0 ? "Action Needed" : "Stable"} 
            isWarning={lowStockCount > 0}
            icon={<Activity className="text-red-500" />} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <TrendingUp size={18} className="text-gold-500"/> Revenue Analytics
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f8fafc' }}
                    itemStyle={{ color: '#fbbf24' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#fbbf24" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Operational Status */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-xl">
           <h3 className="text-lg font-semibold text-white mb-4">System Health</h3>
           <div className="space-y-4">
              <HealthItem label="API Gateway (Spring Boot)" status="Operational" latency="24ms" />
              <HealthItem label="AI Core (Vertex AI)" status="Processing" latency="120ms" />
              <HealthItem label="Database (PostgreSQL)" status="Operational" latency="12ms" />
              <HealthItem label="Inventory Sync" status="Syncing" latency="--ms" />
           </div>

           <div className="mt-8 p-4 bg-slate-950 rounded-lg border border-slate-800">
             <h4 className="text-sm font-medium text-slate-400 mb-2">Pending Actions</h4>
             <ul className="space-y-2 text-sm text-slate-300">
               <li className="flex items-center gap-2 text-amber-400">
                 <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span> Review Q3 Financials
               </li>
               <li className="flex items-center gap-2">
                 <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span> Approve Restock #PO-992
               </li>
             </ul>
           </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string; trend: string; icon: React.ReactNode; isWarning?: boolean }> = ({ title, value, trend, icon, isWarning }) => (
  <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow relative overflow-hidden group">
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity scale-150 transform translate-x-2 -translate-y-2">
        {icon}
    </div>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-400 uppercase tracking-wide">{title}</p>
        <h3 className="text-3xl font-bold text-white mt-2">{value}</h3>
      </div>
      <div className={`p-3 rounded-lg bg-slate-800 ${isWarning ? 'text-red-500 bg-red-900/20' : ''}`}>
        {icon}
      </div>
    </div>
    <div className={`mt-4 text-xs font-medium ${isWarning ? 'text-red-400' : 'text-emerald-400'}`}>
        {trend} {isWarning ? 'Attention Required' : 'vs last month'}
    </div>
  </div>
);

const HealthItem: React.FC<{ label: string; status: string; latency: string }> = ({ label, status, latency }) => (
    <div className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0">
        <span className="text-sm text-slate-300">{label}</span>
        <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">{latency}</span>
            <span className={`text-xs px-2 py-1 rounded-full ${status === 'Operational' ? 'bg-emerald-900/30 text-emerald-400' : 'bg-blue-900/30 text-blue-400'}`}>
                {status}
            </span>
        </div>
    </div>
)

export default Dashboard;
