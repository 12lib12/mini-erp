import { useEffect, useState, useRef, useCallback } from 'react';
import { Plus, Search, Edit2, Trash2, AlertCircle, RefreshCw } from 'lucide-react';
import ItemModal from '../components/ItemModal';
import { api, type PageResponse } from '../../lib/api';

interface ItemRes {
  id: number; itemCode: string; itemName: string; unit: string; category: string;
  costPrice: number; sellPrice: number; minStock: number; stock: number; description?: string; active: boolean;
}

export default function ItemsPage() {
  const [items, setItems] = useState<ItemRes[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<ItemRes | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const pageRef = useRef(page);
  pageRef.current = page;
  const searchRef = useRef(searchTerm);
  searchRef.current = searchTerm;
  const catRef = useRef(category);
  catRef.current = category;

  const fetchItems = useCallback(async (p?: number) => {
    const pg = p ?? pageRef.current;
    setError('');
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(pg), size: '10' };
      if (searchRef.current) params.search = searchRef.current;
      if (catRef.current) params.category = catRef.current;
      const res = await api.get<PageResponse<ItemRes>>(`/items?${new URLSearchParams(params)}`);
      setItems(res.content); setPage(res.page); setTotalPages(res.totalPages); setTotalItems(res.totalElements);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal memuat data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchItems(0); const t = setInterval(() => fetchItems(), 30000); return () => clearInterval(t); }, [fetchItems]);

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus item ini?')) return;
    try { await api.delete(`/items/${id}`); fetchItems(pageRef.current); } catch (e) { alert('Gagal menghapus'); }
  };

  const handleSave = () => { setIsModalOpen(false); setEditItem(null); fetchItems(pageRef.current); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl text-gray-800">Items</h1>
        <button onClick={() => { setEditItem(null); setIsModalOpen(true); }} className="flex items-center gap-2 bg-[#0B8CA0] text-white px-4 py-2 rounded-lg hover:bg-[#097584] transition-colors">
          <Plus size={20} /> Add Item
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2"><AlertCircle size={18} /> {error}</div>
          <button onClick={() => fetchItems(pageRef.current)} className="flex items-center gap-1 text-red-700 hover:bg-red-100 px-3 py-1 rounded transition-colors"><RefreshCw size={14} /> Retry</button>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input type="text" placeholder="Cari items..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && fetchItems(0)}
            className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent" />
        </div>
        <select value={category} onChange={(e) => { setCategory(e.target.value); setTimeout(() => fetchItems(0), 10); }}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent">
          <option value="">Semua Kategori</option><option>Electronics</option><option>Office Supplies</option><option>Furniture</option><option>Others</option>
        </select>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr><th className="px-6 py-3 text-left text-sm text-gray-600">Kode</th><th className="px-6 py-3 text-left text-sm text-gray-600">Nama</th><th className="px-6 py-3 text-left text-sm text-gray-600">Unit</th><th className="px-6 py-3 text-right text-sm text-gray-600">Harga Beli</th><th className="px-6 py-3 text-right text-sm text-gray-600">Harga Jual</th><th className="px-6 py-3 text-center text-sm text-gray-600">Min Stok</th><th className="px-6 py-3 text-center text-sm text-gray-600">Stok</th><th className="px-6 py-3 text-center text-sm text-gray-600">Aksi</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? <tr><td colSpan={8} className="px-6 py-8 text-center text-gray-500">Memuat data...</td></tr>
              : items.length === 0 ? <tr><td colSpan={8} className="px-6 py-8 text-center text-gray-500">Belum ada item. Klik "Add Item" untuk menambah.</td></tr>
              : items.map((item, idx) => (
                <tr key={item.id} className={idx % 2 === 1 ? 'bg-gray-50/50' : 'bg-white'}>
                  <td className="px-6 py-4 text-sm text-gray-900">{item.itemCode}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{item.itemName}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{item.unit}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-right">Rp {item.costPrice.toLocaleString('id-ID')}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-right">Rp {item.sellPrice.toLocaleString('id-ID')}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-center">{item.minStock}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 text-center">{item.stock}</td>
                  <td className="px-6 py-4"><div className="flex items-center justify-center gap-2">
                    <button onClick={() => { setEditItem(item); setIsModalOpen(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between">
          <p className="text-sm text-gray-600">{totalItems > 0 ? `Menampilkan ${page * 10 + 1}-${Math.min((page + 1) * 10, totalItems)} dari ${totalItems}` : 'Tidak ada data'}</p>
          <div className="flex gap-2">
            <button onClick={() => fetchItems(page - 1)} disabled={page === 0} className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 text-sm disabled:opacity-50">Sebelumnya</button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i} onClick={() => fetchItems(i)} className={`px-3 py-1 rounded text-sm ${i === page ? 'bg-[#0B8CA0] text-white' : 'border border-gray-300 hover:bg-gray-50'}`}>{i + 1}</button>
            ))}
            <button onClick={() => fetchItems(page + 1)} disabled={page >= totalPages - 1} className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 text-sm disabled:opacity-50">Selanjutnya</button>
          </div>
        </div>
      </div>
      {isModalOpen && <ItemModal item={editItem} onClose={() => setIsModalOpen(false)} onSave={handleSave} />}
    </div>
  );
}
