import { useEffect, useState } from 'react';
import { TrendingUp, ShoppingBag, Package, FileText, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { api } from '../../lib/api';

interface DashboardData {
  stats: { totalItems: number; totalSalesMonth: number; monthlyRevenue: number; lowStockCount: number };
  monthlyRevenue: { month: string; revenue: number }[];
  salesByCategory: { category: string; percentage: number }[];
  lowStockItems: { itemId: number; itemName: string; stock: number; minStock: number; status: string }[];
  overdueReceivables: { customerName: string; invoiceNumber: string; dueDate: string; amount: number }[];
}

const PIE_COLORS = ['#70E1F5', '#FFD194', '#F59E0B', '#0B8CA0'];

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = () => api.get<DashboardData>('/dashboard').then(setData).catch((e: Error) => setError(e.message));
  useEffect(() => { fetchDashboard().finally(() => setLoading(false)); const t = setInterval(fetchDashboard, 30000); return () => clearInterval(t); }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-2 border-[#70E1F5] border-t-transparent rounded-full animate-spin" />
        <p className="text-muted-foreground text-sm">Loading dashboard...</p>
      </div>
    </div>
  );
  if (error) return (
    <div className="flex items-center justify-center h-64">
      <div className="bg-red-50 text-red-600 rounded-2xl px-6 py-4 text-sm font-medium flex items-center gap-2">
        <AlertTriangle size={18} /> Gagal memuat dashboard: {error}
      </div>
    </div>
  );
  if (!data) return <div className="text-muted-foreground">No data available</div>;

  const stats = [
    {
      title: 'Revenue This Month',
      value: `Rp ${data.stats.totalSalesMonth.toLocaleString('id-ID')}`,
      change: '+12.5%',
      icon: TrendingUp,
      gradient: 'from-[#70E1F5] to-[#0B8CA0]',
      bg: 'bg-cyan-50',
      text: 'text-cyan-600',
    },
    {
      title: 'Total Items',
      value: String(data.stats.totalItems),
      change: 'Active',
      icon: ShoppingBag,
      gradient: 'from-[#0B8CA0] to-[#0A3545]',
      bg: 'bg-teal-50',
      text: 'text-teal-600',
    },
    {
      title: 'Monthly Revenue',
      value: `Rp ${data.stats.monthlyRevenue.toLocaleString('id-ID')}`,
      change: '+8.2%',
      icon: Package,
      gradient: 'from-[#FFD194] to-[#F59E0B]',
      bg: 'bg-amber-50',
      text: 'text-amber-600',
    },
    {
      title: 'Low Stock Items',
      value: String(data.stats.lowStockCount),
      change: data.stats.lowStockCount > 0 ? 'Needs attention' : 'All good',
      icon: FileText,
      gradient: 'from-[#F59E0B] to-[#DC3545]',
      bg: 'bg-orange-50',
      text: 'text-orange-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-300 group relative overflow-hidden"
            >
              {/* Subtle top gradient line */}
              <div className={`absolute top-0 left-6 right-6 h-0.5 rounded-b-full bg-gradient-to-r ${stat.gradient} opacity-60`} />

              <div className="flex items-start justify-between mb-5 mt-1">
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.text}`}>
                  <Icon size={22} />
                </div>
                <div className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowUpRight size={12} />
                  <span>{stat.change}</span>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mb-1.5">{stat.title}</p>
              <p className="text-2xl font-semibold text-[#0B2E3B] tracking-tight">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Bar Chart */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-[#0B2E3B] font-semibold">Monthly Revenue Trend</h3>
              <p className="text-muted-foreground text-xs mt-0.5">Revenue performance over time</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.monthlyRevenue} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F4F6" vertical={false} />
              <XAxis dataKey="month" stroke="#9CAABA" tick={{ fontSize: 12 }} />
              <YAxis stroke="#9CAABA" tickFormatter={(v) => `${Number(v) / 1000000}M`} tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(v) => `Rp ${(Number(v) / 1000000).toFixed(1)}M`}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
              <defs>
                <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#70E1F5" />
                  <stop offset="100%" stopColor="#0B8CA0" />
                </linearGradient>
              </defs>
              <Bar dataKey="revenue" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <div className="mb-4">
            <h3 className="text-[#0B2E3B] font-semibold">Sales by Category</h3>
            <p className="text-muted-foreground text-xs mt-0.5">Distribution overview</p>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.salesByCategory}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ category, percentage }) => `${category} ${percentage}%`}
                outerRadius={95}
                innerRadius={55}
                dataKey="percentage"
                paddingAngle={2}
              >
                {data.salesByCategory.map((entry, i) => (
                  <Cell
                    key={entry.category}
                    fill={PIE_COLORS[i % PIE_COLORS.length]}
                    stroke="white"
                    strokeWidth={3}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e5e7eb',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Tables Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Low Stock Alert */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3 bg-orange-50/50">
            <div className="p-2 bg-orange-100 rounded-xl">
              <AlertTriangle size={18} className="text-orange-500" />
            </div>
            <div>
              <h3 className="text-[#0B2E3B] font-semibold">Low Stock Alert</h3>
              <p className="text-muted-foreground text-xs">Items below minimum threshold</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Item Name</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Stock</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Min Stock</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.lowStockItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-3.5 text-sm text-[#0B2E3B] font-medium">{item.itemName}</td>
                    <td className="px-6 py-3.5 text-sm text-[#0B2E3B]">{item.stock}</td>
                    <td className="px-6 py-3.5 text-sm text-muted-foreground">{item.minStock}</td>
                    <td className="px-6 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full ${
                        item.status === 'Out'
                          ? 'bg-red-50 text-red-600'
                          : 'bg-orange-50 text-orange-600'
                      }`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${item.status === 'Out' ? 'bg-red-500' : 'bg-orange-500'}`} />
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Overdue Receivables */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100">
            <div>
              <h3 className="text-[#0B2E3B] font-semibold">Overdue Receivables</h3>
              <p className="text-muted-foreground text-xs">Pending payments past due date</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Invoice</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">Due Date</th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-muted-foreground uppercase tracking-wider">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.overdueReceivables.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-3.5 text-sm text-[#0B2E3B] font-medium">{item.customerName}</td>
                    <td className="px-6 py-3.5 text-sm text-[#0B8CA0]">{item.invoiceNumber}</td>
                    <td className="px-6 py-3.5 text-sm text-muted-foreground">{item.dueDate}</td>
                    <td className="px-6 py-3.5 text-sm text-[#0B2E3B] text-right font-medium">
                      Rp {item.amount.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
