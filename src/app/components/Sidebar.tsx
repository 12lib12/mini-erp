import { useNavigate, useLocation } from 'react-router';
import {
  LayoutDashboard,
  Database,
  ShoppingCart,
  Package,
  TrendingUp,
  Calculator,
  Settings,
  User,
} from 'lucide-react';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Database, label: 'Master Data', path: '/items' },
  { icon: ShoppingCart, label: 'Purchase', path: '/purchase' },
  { icon: Package, label: 'Inventory', path: '/inventory' },
  { icon: TrendingUp, label: 'Sales', path: '/sales' },
  { icon: Calculator, label: 'Accounting', path: '/accounting/trial-balance' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="w-60 bg-ocean-deep text-white flex flex-col relative overflow-hidden">
      {/* Decorative top gradient orb */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-[#70E1F5]/10 rounded-full blur-3xl" />
      <div className="absolute top-40 -left-16 w-32 h-32 bg-[#FFD194]/8 rounded-full blur-3xl" />

      {/* Brand */}
      <div className="p-6 border-b border-white/8 relative">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-golden rounded-xl flex items-center justify-center shadow-lg shadow-[#70E1F5]/20">
            <span className="text-lg">🌅</span>
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight leading-tight">
              ERP <span className="text-[#FFD194]">Mini</span>
            </h1>
            <p className="text-xs text-white/40">Management System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 relative">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group relative ${
                isActive
                  ? 'bg-white/15 text-white shadow-lg shadow-black/10'
                  : 'text-white/60 hover:bg-white/8 hover:text-white'
              }`}
            >
              {/* Active indicator bar */}
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-golden rounded-r-full" />
              )}
              <Icon
                size={20}
                className={`transition-transform duration-200 ${
                  isActive ? 'text-[#FFD194]' : 'group-hover:scale-110'
                }`}
              />
              <span className="text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-white/8 relative">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/8 transition-colors cursor-pointer">
          <div className="w-9 h-9 bg-[#FFD194]/20 rounded-full flex items-center justify-center border border-[#FFD194]/30">
            <User size={16} className="text-[#FFD194]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm truncate">Admin User</p>
            <p className="text-xs text-white/40 truncate">Administrator</p>
          </div>
        </div>
      </div>
    </div>
  );
}
