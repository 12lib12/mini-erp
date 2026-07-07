import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Plus, Search, AlertCircle, RefreshCw } from 'lucide-react';
import { api, type PageResponse } from '../../lib/api';

interface POItem { id: number; poNumber: string; supplierName: string; poDate: string; grandTotal: number; status: string; }
const statusColor: Record<string, string> = { Draft: 'bg-gray-100 text-gray-700', Confirmed: 'bg-blue-100 text-blue-700', Received: 'bg-green-100 text-green-700', Cancelled: 'bg-red-100 text-red-700' };

export default function PurchaseListPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<POItem[]>([]);
  const [page, setPage] = useState(0); const [totalPages, setTotalPages] = useState(1); const [totalElements, setTotalElements] = useState(0);
  const [search, setSearch] = useState(''); const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  const pageRef = useRef(page); pageRef.current = page;

  const fetchOrders = useCallback(async (p?: number) => {
    const pg = p ?? pageRef.current; setError(''); setLoading(true);
    try {
      const params: Record<string, string> = { page: String(pg), size: '10' };
      if (search) params.search = search; if (status) params.status = status;
      const res = await api.get<PageResponse<POItem>>(`/purchase-orders?${new URLSearchParams(params)}`);
      setOrders(res.content); setPage(res.page); setTotalPages(res.totalPages); setTotalElements(res.totalElements);
    } catch (e) { setError(e instanceof Error ? e.message : 'Gagal memuat data'); }
    finally { setLoading(false); }
  }, [search, status]);

  useEffect(() => { fetchOrders(0); const t = setInterval(() => fetchOrders(), 30000); return () => clearInterval(t); }, [fetchOrders]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl text-gray-800">Purchase Orders</h1>
        <button onClick={() => navigate('/purchase/create')} className="flex items-center gap-2 bg-[#0B8CA0] text-white px-4 py-2 rounded-lg hover:bg-[#097584] transition-colors"><Plus size={20} /> Buat Purchase Order</button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2"><AlertCircle size={18} /> {error}</div>
          <button onClick={() => fetchOrders(pageRef.current)} className="flex items-center gap-1 text-red-700 hover:bg-red-100 px-3 py-1 rounded"><RefreshCw size={14} /> Coba Lagi</button>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
        <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="Cari purchase orders..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && fetchOrders(0)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent" />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setTimeout(() => fetchOrders(0), 10); }} className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60">
          <option value="">Semua Status</option><option>Draft</option><option>Confirmed</option><option>Received</option><option>Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden"><div className="overflow-x-auto"><table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200"><tr><th className="px-6 py-3 text-left text-sm text-gray-600">No PO</th><th className="px-6 py-3 text-left text-sm text-gray-600">Pemasok</th><th className="px-6 py-3 text-left text-sm text-gray-600">Tanggal</th><th className="px-6 py-3 text-right text-sm text-gray-600">Total</th><th className="px-6 py-3 text-center text-sm text-gray-600">Status</th></tr></thead>
        <tbody className="divide-y divide-gray-200">
          {loading ? <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">Memuat data...</td></tr>
          : orders.length === 0 ? <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">Belum ada purchase order.</td></tr>
          : orders.map((o, idx) => (
            <tr key={o.id} className={idx % 2 === 1 ? 'bg-gray-50/50' : 'bg-white'}>
              <td className="px-6 py-4 text-sm text-gray-900">{o.poNumber}</td><td className="px-6 py-4 text-sm text-gray-900">{o.supplierName}</td>
              <td className="px-6 py-4 text-sm text-gray-600">{new Date(o.poDate).toLocaleDateString('id-ID')}</td>
              <td className="px-6 py-4 text-sm text-gray-900 text-right">Rp {o.grandTotal.toLocaleString('id-ID')}</td>
              <td className="px-6 py-4 text-center"><span className={`inline-flex px-3 py-1 text-xs rounded-full ${statusColor[o.status] || 'bg-gray-100 text-gray-700'}`}>{o.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table></div>
        <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between">
          <p className="text-sm text-gray-600">{totalElements > 0 ? `Menampilkan ${page * 10 + 1}-${Math.min((page + 1) * 10, totalElements)} dari ${totalElements}` : 'Tidak ada data'}</p>
          <div className="flex gap-2">
            <button onClick={() => fetchOrders(page - 1)} disabled={page === 0} className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 text-sm disabled:opacity-50">Sebelumnya</button>
            {Array.from({length: totalPages}, (_, i) => <button key={i} onClick={() => fetchOrders(i)} className={`px-3 py-1 rounded text-sm ${i === page ? 'bg-[#0B8CA0] text-white' : 'border border-gray-300 hover:bg-gray-50'}`}>{i + 1}</button>)}
            <button onClick={() => fetchOrders(page + 1)} disabled={page >= totalPages - 1} className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 text-sm disabled:opacity-50">Selanjutnya</button>
          </div>
        </div>
      </div>
    </div>
  );
}
