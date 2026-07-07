import { useEffect, useState, useCallback } from 'react';
import { Search, Package, AlertTriangle, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { api, type PageResponse } from '../../lib/api';

interface InvItem { itemId: number; itemCode: string; itemName: string; warehouseName: string; unit: string; qtyOnHand: number; minStock: number; status: string; }
interface InvSummary { totalSku: number; lowStockCount: number; outOfStockCount: number; totalQtyOnHand: number; }
const statusColor: Record<string, string> = { 'Normal': 'bg-green-100 text-green-700', 'Low Stock': 'bg-orange-100 text-orange-700', 'Out of Stock': 'bg-red-100 text-red-700' };

export default function InventoryStock() {
  const [items, setItems] = useState<InvItem[]>([]);
  const [summary, setSummary] = useState<InvSummary>({ totalSku: 0, lowStockCount: 0, outOfStockCount: 0, totalQtyOnHand: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setError(''); setLoading(true);
    try {
      const [invRes, sumRes] = await Promise.all([
        api.get<PageResponse<InvItem>>('/inventory?warehouseId=1&size=50'),
        api.get<InvSummary>('/inventory/summary'),
      ]);
      setItems(invRes.content);
      setSummary(sumRes);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat data inventori');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); const t = setInterval(fetchData, 30000); return () => clearInterval(t); }, [fetchData]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6"><div className="flex items-center gap-4"><div className="p-3 bg-blue-50 text-blue-600 rounded-lg"><Package size={24} /></div><div><p className="text-sm text-gray-600">Total SKU</p><p className="text-2xl text-gray-900">{summary.totalSku}</p></div></div></div>
        <div className="bg-white rounded-lg shadow p-6"><div className="flex items-center gap-4"><div className="p-3 bg-orange-50 text-orange-600 rounded-lg"><AlertTriangle size={24} /></div><div><p className="text-sm text-gray-600">Stok Rendah</p><p className="text-2xl text-orange-600">{summary.lowStockCount}</p></div></div></div>
        <div className="bg-white rounded-lg shadow p-6"><div className="flex items-center gap-4"><div className="p-3 bg-red-50 text-red-600 rounded-lg"><XCircle size={24} /></div><div><p className="text-sm text-gray-600">Stok Habis</p><p className="text-2xl text-red-600">{summary.outOfStockCount}</p></div></div></div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2"><AlertCircle size={18} /> {error}</div>
          <button onClick={fetchData} className="flex items-center gap-1 text-red-700 hover:bg-red-100 px-3 py-1 rounded"><RefreshCw size={14} /> Coba Lagi</button>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="Cari item..." className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent" />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden"><div className="overflow-x-auto"><table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200"><tr><th className="px-6 py-3 text-left text-sm text-gray-600">Kode</th><th className="px-6 py-3 text-left text-sm text-gray-600">Nama Item</th><th className="px-6 py-3 text-left text-sm text-gray-600">Gudang</th><th className="px-6 py-3 text-center text-sm text-gray-600">Unit</th><th className="px-6 py-3 text-center text-sm text-gray-600">Stok</th><th className="px-6 py-3 text-center text-sm text-gray-600">Min</th><th className="px-6 py-3 text-center text-sm text-gray-600">Status</th></tr></thead>
        <tbody className="divide-y divide-gray-200">
          {loading ? <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-500">Memuat data...</td></tr>
          : items.length === 0 ? <tr><td colSpan={7} className="px-6 py-8 text-center text-gray-500">Belum ada data inventori. Buat item dan terima PO terlebih dahulu.</td></tr>
          : items.map((item) => (
            <tr key={`${item.itemId}-${item.warehouseName}`} className={`hover:bg-gray-50 ${item.status === 'Low Stock' ? 'bg-orange-50/30' : ''}`}>
              <td className="px-6 py-4 text-sm text-gray-900">{item.itemCode}</td><td className="px-6 py-4 text-sm text-gray-900">{item.itemName}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{item.warehouseName}</td><td className="px-6 py-4 text-sm text-gray-600 text-center">{item.unit}</td>
              <td className="px-6 py-4 text-sm text-gray-900 text-center">{item.qtyOnHand}</td><td className="px-6 py-4 text-sm text-gray-900 text-center">{item.minStock}</td>
              <td className="px-6 py-4 text-center"><span className={`inline-flex px-3 py-1 text-xs rounded-full ${statusColor[item.status] || 'bg-gray-100 text-gray-700'}`}>{item.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table></div></div>
    </div>
  );
}
