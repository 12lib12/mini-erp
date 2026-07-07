import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';

interface ItemData {
  id?: number;
  itemCode?: string;
  itemName?: string;
  unit?: string;
  category?: string;
  costPrice?: number;
  sellPrice?: number;
  minStock?: number;
  description?: string;
}

interface ItemModalProps {
  item?: ItemData | null;
  onClose: () => void;
  onSave: () => void;
}

export default function ItemModal({ item, onClose, onSave }: ItemModalProps) {
  const isEdit = !!item?.id;
  const [code, setCode] = useState(item?.itemCode || '');
  const [name, setName] = useState(item?.itemName || '');
  const [unit, setUnit] = useState(item?.unit || 'pcs');
  const [category, setCategory] = useState(item?.category || 'Others');
  const [cost, setCost] = useState(item?.costPrice || 0);
  const [sell, setSell] = useState(item?.sellPrice || 0);
  const [minStock, setMinStock] = useState(item?.minStock || 0);
  const [description, setDescription] = useState(item?.description || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const body = { itemCode: code, itemName: name, unit, category, costPrice: cost, sellPrice: sell, minStock, description };
      if (isEdit) {
        await api.put(`/items/${item!.id}`, body);
      } else {
        await api.post('/items', body);
      }
      onSave();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl text-gray-800">{isEdit ? 'Edit Item' : 'Add New Item'}</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded transition-colors"><X size={20} className="text-gray-600" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm mb-2 text-gray-700">Item Code <span className="text-red-500">*</span></label>
              <input type="text" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="ITM-001" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm mb-2 text-gray-700">Item Name <span className="text-red-500">*</span></label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter item name" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent" />
            </div>
            <div>
              <label className="block text-sm mb-2 text-gray-700">Unit</label>
              <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent">
                <option>pcs</option><option>kg</option><option>liter</option><option>box</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-2 text-gray-700">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent">
                <option>Electronics</option><option>Office Supplies</option><option>Furniture</option><option>Others</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-2 text-gray-700">Cost Price</label>
              <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600">Rp</span>
                <input type="number" value={cost || ''} onChange={(e) => setCost(Number(e.target.value))} placeholder="0" className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent" />
              </div>
            </div>
            <div>
              <label className="block text-sm mb-2 text-gray-700">Sell Price</label>
              <div className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600">Rp</span>
                <input type="number" value={sell || ''} onChange={(e) => setSell(Number(e.target.value))} placeholder="0" className="w-full pl-12 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent" />
              </div>
            </div>
            <div>
              <label className="block text-sm mb-2 text-gray-700">Minimum Stock</label>
              <input type="number" value={minStock || ''} onChange={(e) => setMinStock(Number(e.target.value))} placeholder="0" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent" />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm mb-2 text-gray-700">Description</label>
            <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter item description..." className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 focus:border-transparent resize-none" />
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-200">
            <button type="button" onClick={onClose} className="px-6 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
            <button type="submit" disabled={saving} className="px-6 py-2 bg-[#0B8CA0] text-white rounded-lg hover:bg-[#097584] transition-colors disabled:opacity-50 flex items-center gap-2">
              {saving && <Loader2 size={16} className="animate-spin" />}
              {isEdit ? 'Update Item' : 'Save Item'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
