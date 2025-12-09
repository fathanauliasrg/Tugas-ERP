import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Box, BarChart3, Settings, ShieldCheck, UserCircle } from 'lucide-react';
import AIChatbot from './AIChatbot';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col z-20 shadow-2xl">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-tr from-gold-600 to-gold-400 rounded-lg flex items-center justify-center shadow-gold-500/20 shadow-lg">
                <ShieldCheck className="text-white w-5 h-5" />
            </div>
            <div>
                <h1 className="text-xl font-bold tracking-tight text-white">NEXUS<span className="text-gold-500">ERP</span></h1>
                <p className="text-[10px] text-slate-400 uppercase tracking-widest">Enterprise Suite</p>
            </div>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <NavItem to="/" icon={<LayoutDashboard size={20} />} label="Dashboard" />
          <div className="pt-4 pb-2">
            <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Operations</p>
          </div>
          <NavItem to="/pos" icon={<ShoppingCart size={20} />} label="Point of Sale" />
          <NavItem to="/inventory" icon={<Box size={20} />} label="Inventory & SCM" />
          <div className="pt-4 pb-2">
             <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Finance</p>
          </div>
          <NavItem to="/accounting" icon={<BarChart3 size={20} />} label="Accounting (GL)" />
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/50">
            <UserCircle className="text-slate-400" size={32} />
            <div>
              <p className="text-sm font-medium text-white">Admin User</p>
              <p className="text-xs text-slate-400">CFO Access Level</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-slate-950 relative">
        <header className="h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-10 flex items-center justify-between px-8">
            <h2 className="text-lg font-medium text-slate-200">Overview</h2>
            <div className="flex items-center gap-4">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs text-emerald-400 font-mono">SYSTEM ONLINE</span>
            </div>
        </header>
        <div className="p-8 pb-24 max-w-7xl mx-auto">
          {children}
        </div>
        
        {/* Floating AI Chatbot */}
        <AIChatbot />
      </main>
    </div>
  );
};

const NavItem: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
        isActive
          ? 'bg-gold-500 text-white shadow-lg shadow-gold-500/20 font-medium'
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      }`
    }
  >
    <span className="group-hover:scale-110 transition-transform">{icon}</span>
    {label}
  </NavLink>
);

export default Layout;
