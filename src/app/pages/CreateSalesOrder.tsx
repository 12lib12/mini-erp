import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ChevronRight, Plus, Trash2, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';

interface DropdownItem { value: number; label: string; }
interface LineItem { id: number; itemId: number; itemName: string; qty: number; unit: string; unitPrice: number; subtotal: number; }

export default function CreateSalesOrder() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<DropdownItem[]>([]);
  const [items, setItems] = useState<DropdownItem[]>([]);
  const [customerId, setCustomerId] = useState<number>(0);
  const [soDate, setSoDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [lineItems, setLineItems] = useState<LineItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get<DropdownItem[]>('/dropdowns/customers').then(setCustomers);
    api.get<DropdownItem[]>('/dropdowns/items').then(setItems);
  }, []);

  const addLine = () => setLineItems([...lineItems, { id: Date.now(), itemId: 0, itemName: '', qty: 1, unit: 'pcs', unitPrice: 0, subtotal: 0 }]);
  const removeLine = (id: number) => setLineItems(lineItems.filter(l => l.id !== id));
  const updateLine = (id: number, field: string, value: string | number) => {
    setLineItems(lineItems.map(l => {
      if (l.id !== id) return l;
      const updated = { ...l, [field]: value };
      if (field === 'itemId') {
        const found = items.find(i => i.value === Number(value));
        updated.itemName = found?.label || '';
      }
      if (field === 'qty' || field === 'unitPrice') {
        updated.subtotal = (field === 'qty' ? Number(value) : updated.qty) * (field === 'unitPrice' ? Number(value) : updated.unitPrice);
      }
      return updated;
    }));
  };

  const total = lineItems.reduce((s, l) => s + l.subtotal, 0);

  const handleSubmit = async (action: 'pending' | 'confirm') => {
    if (saving) return;
    setSaving(true); setSuccess('');
    try {
      const res = await api.post<{ id: number; soNumber: string; status: string }>('/sales-orders', {
        customerId, soDate, notes,
        items: lineItems.map(l => ({ itemId: l.itemId, qty: l.qty, unitPrice: l.unitPrice }))
      });
      // Auto-finish: Confirm + Ship → langsung kurangi inventory + buat invoice
      if (action === 'confirm') {
        await api.patch(`/sales-orders/${res.id}/confirm`, {});
        await api.patch(`/sales-orders/${res.id}/ship`, {});
        setSuccess(`✅ SO ${res.soNumber} selesai! Status: Shipped — Stok berkurang, Invoice dibuat.`);
      } else {
        setSuccess(`✅ SO ${res.soNumber} disimpan sebagai Pending.`);
      }
      setLineItems([]);
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to create sales order');
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <span>Sales</span><ChevronRight size={16} />
        <span>SO List</span><ChevronRight size={16} />
        <span className="text-gray-900">Create</span>
      </div>

      {success && <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg">{success}</div>}

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <h2 className="text-lg text-gray-800 mb-4">Sales Order Information</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-2 text-gray-700">Customer <span className="text-red-500">*</span></label>
            <select value={customerId} onChange={(e) => setCustomerId(Number(e.target.value))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent">
              <option value={0}>Select customer...</option>
              {customers.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm mb-2 text-gray-700">SO Date</label>
            <input type="date" value={soDate} onChange={(e) => setSoDate(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent" />
          </div>
        </div>
        <div>
          <label className="block text-sm mb-2 text-gray-700">Notes</label>
          <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional notes..." className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent resize-none" />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg text-gray-800">Order Items</h2>
          <button onClick={addLine} className="flex items-center gap-2 text-[#0B8CA0] hover:bg-blue-50 px-3 py-1.5 rounded-lg transition-colors"><Plus size={18} /> Add Item</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr><th className="px-4 py-3 text-left text-sm text-gray-600 w-12">#</th><th className="px-4 py-3 text-left text-sm text-gray-600">Item</th><th className="px-4 py-3 text-center text-sm text-gray-600 w-24">Qty</th><th className="px-4 py-3 text-center text-sm text-gray-600 w-20">Unit</th><th className="px-4 py-3 text-right text-sm text-gray-600 w-40">Unit Price</th><th className="px-4 py-3 text-right text-sm text-gray-600 w-40">Subtotal</th><th className="px-4 py-3 text-center text-sm text-gray-600 w-16">Del</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {lineItems.map((l, idx) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 text-sm text-gray-600">{idx + 1}</td>
                  <td className="px-4 py-3">
                    <select value={l.itemId} onChange={(e) => updateLine(l.id, 'itemId', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 text-sm">
                      <option value={0}>Select item...</option>
                      {items.map(i => <option key={i.value} value={i.value}>{i.label}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3"><input type="number" value={l.qty} onChange={(e) => updateLine(l.id, 'qty', Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded text-center focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 text-sm" /></td>
                  <td className="px-4 py-3 text-sm text-gray-600 text-center">{l.unit}</td>
                  <td className="px-4 py-3"><input type="number" value={l.unitPrice} onChange={(e) => updateLine(l.id, 'unitPrice', Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded text-right focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 text-sm" /></td>
                  <td className="px-4 py-3 text-sm text-gray-900 text-right">Rp {l.subtotal.toLocaleString('id-ID')}</td>
                  <td className="px-4 py-3 text-center"><button onClick={() => removeLine(l.id)} className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"><Trash2 size={16} /></button></td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t-2 border-gray-300">
              <tr><td colSpan={5} className="px-4 py-3 text-right text-gray-700">Subtotal</td><td className="px-4 py-3 text-right text-gray-900">Rp {total.toLocaleString('id-ID')}</td><td></td></tr>
              <tr><td colSpan={5} className="px-4 py-3 text-right text-gray-700">Tax (0%)</td><td className="px-4 py-3 text-right text-gray-900">Rp 0</td><td></td></tr>
              <tr className="bg-gray-50"><td colSpan={5} className="px-4 py-4 text-right text-lg text-gray-800">Total Amount</td><td className="px-4 py-4 text-right text-xl text-[#0B8CA0]">Rp {total.toLocaleString('id-ID')}</td><td></td></tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="flex items-center justify-end gap-4 pb-6">
        <button onClick={() => handleSubmit('pending')} disabled={saving || customerId === 0 || lineItems.length === 0} className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2">
          {saving && <Loader2 size={16} className="animate-spin" />} Save as Pending
        </button>
        <button onClick={() => handleSubmit('confirm')} disabled={saving || customerId === 0 || lineItems.length === 0} className="px-6 py-2 bg-[#0B8CA0] text-white rounded-lg hover:bg-[#097584] transition-colors disabled:opacity-50 flex items-center gap-2">
          {saving && <Loader2 size={16} className="animate-spin" />} Confirm SO
        </button>
      </div>
    </div>
  );
}
