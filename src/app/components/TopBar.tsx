import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Search, Bell, LogOut, AlertTriangle, ArrowDown, ArrowUp, LogOutIcon } from 'lucide-react';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/items': 'Items',
  '/purchase': 'Purchase Orders',
  '/purchase/create': 'Create Purchase Order',
  '/inventory': 'Inventory Stock',
  '/sales': 'Sales Orders',
  '/sales/create': 'Create Sales Order',
  '/accounting/trial-balance': 'Trial Balance',
  '/settings': 'Settings',
};

interface Notification {
  id: string;
  icon: 'in' | 'out' | 'low';
  message: string;
  time: string;
}

export default function TopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const pageTitle = pageTitles[location.pathname] || 'ERP Mini';
  const [showNotif, setShowNotif] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const [showLogout, setShowLogout] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const [inv, summary] = await Promise.all([
          api.get<{ content: { itemName: string; qtyOnHand: number; minStock: number }[] }>('/inventory?warehouseId=1&size=50'),
          api.get<{ lowStockCount: number }>('/inventory/summary'),
        ]);
        const notifs: Notification[] = [];
        if (summary.lowStockCount > 0) {
          setUnread(summary.lowStockCount);
          inv.content.filter(i => i.qtyOnHand <= i.minStock).forEach(i => {
            notifs.push({
              id: `low-${i.itemName}`,
              icon: 'low',
              message: `Low stock: ${i.itemName} (${i.qtyOnHand}/${i.minStock})`,
              time: 'Now',
            });
          });
        }
        if (notifs.length === 0) {
          notifs.push({ id: 'empty', icon: 'in', message: 'All stock levels normal', time: 'Now' });
        }
        setNotifications(notifs.slice(0, 5));
      } catch { /* ignore */ }
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setShowNotif(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="h-16 bg-white/80 backdrop-blur-md border-b border-gray-100 flex items-center justify-between px-6 relative">
      {/* Title with gradient underline */}
      <div>
        <h2 className="text-xl text-[#0B2E3B] tracking-tight font-semibold">{pageTitle}</h2>
        <div className="h-0.5 w-8 bg-golden rounded-full mt-0.5" />
      </div>

      <div className="flex items-center gap-5">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search anything..."
            className="pl-10 pr-4 py-2 w-72 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/40 focus:border-[#70E1F5] transition-all bg-gray-50 hover:bg-white text-sm"
          />
        </div>

        {/* Notification Bell */}
        <div className="relative" ref={ref}>
          <button
            onClick={() => setShowNotif(!showNotif)}
            className="relative p-2.5 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <Bell size={20} className="text-gray-500" />
            {unread > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 shadow-md shadow-red-500/20">
                {unread}
              </span>
            )}
          </button>

          {showNotif && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 z-50 max-h-96 overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <h3 className="text-sm font-semibold text-[#0B2E3B]">Notifications</h3>
                <span className="text-xs text-muted-foreground bg-gray-200/50 px-2 py-0.5 rounded-full">
                  {notifications.length} alerts
                </span>
              </div>
              <div className="divide-y divide-gray-50">
                {notifications.map((n) => (
                  <div key={n.id} className="px-4 py-3 hover:bg-gray-50/50 flex items-start gap-3 transition-colors">
                    <div className={`p-2 rounded-xl mt-0.5 ${
                      n.icon === 'low' ? 'bg-orange-50 text-orange-500' :
                      n.icon === 'in' ? 'bg-green-50 text-green-500' :
                      'bg-cyan-50 text-cyan-500'
                    }`}>
                      {n.icon === 'low' ? <AlertTriangle size={14} /> :
                       n.icon === 'in' ? <ArrowDown size={14} /> :
                       <ArrowUp size={14} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-[#0B2E3B]">{n.message}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Avatar */}
        <div className="flex items-center gap-3 border-l border-gray-200 pl-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-golden rounded-xl flex items-center justify-center text-sm font-semibold text-[#0A3545] shadow-md shadow-[#70E1F5]/20">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <div className="text-sm hidden sm:block">
              <p className="text-[#0B2E3B] font-medium leading-tight">{user?.fullName || 'User'}</p>
              <p className="text-muted-foreground text-xs leading-tight">{user?.role || ''}</p>
            </div>
          </div>
          <button
            onClick={() => setShowLogout(true)}
            className="p-2.5 hover:bg-red-50 rounded-xl transition-colors text-gray-400 hover:text-red-500"
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>

      {/* Logout Modal */}
      {showLogout && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center" onClick={() => setShowLogout(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
                <LogOutIcon size={28} className="text-red-500" />
              </div>
              <h3 className="text-lg font-semibold text-[#0B2E3B] mb-2">Confirm Logout</h3>
              <p className="text-muted-foreground text-sm mb-6">Apakah Anda yakin ingin keluar?</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogout(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={() => { logout(); navigate('/login'); }}
                  className="flex-1 px-4 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors text-sm font-medium shadow-md shadow-red-500/20"
                >
                  Yes, Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
