import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { X, Printer } from 'lucide-react';
import { api } from '../../lib/api';

interface InvLine { lineNo: number; description: string; qty: number; unit: string; unitPrice: number; amount: number; }
interface InvoiceData {
  id: number; invoiceNumber: string; soNumber: string | null;
  customerName: string; customerAddress: string;
  invoiceDate: string; dueDate: string;
  subtotal: number; taxPercent: number; taxAmount: number; grandTotal: number;
  paidAmount: number; status: string; items: InvLine[];
}

export default function InvoicePreview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<InvoiceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<InvoiceData>(`/invoices/${id}`).then(setData).catch((e: Error) => setError(e.message)).finally(() => setLoading(false));
  }, [id]);

  const handlePrint = () => window.print();

  if (loading) return <div className="flex items-center justify-center h-screen text-gray-500">Memuat faktur...</div>;
  if (error) return <div className="flex items-center justify-center h-screen text-red-500">⚠️ Gagal memuat: {error}</div>;
  if (!data) return <div className="flex items-center justify-center h-screen text-red-500">Faktur tidak ditemukan</div>;

  const subtotal = data.subtotal;
  const tax = data.taxAmount;
  const total = data.grandTotal;

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-end gap-3 mb-6 print:hidden">
          <button onClick={handlePrint} className="flex items-center gap-2 px-6 py-2 bg-[#0B8CA0] text-white rounded-lg hover:bg-[#097584] transition-colors"><Printer size={18} /> Print</button>
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 px-6 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"><X size={18} /> Close</button>
        </div>

        <div className="bg-white shadow-lg mx-auto" style={{ width: '794px', padding: '60px' }}>
          <div className="flex items-start justify-between mb-8 pb-6 border-b-2 border-gray-200">
            <div>
              <div className="w-16 h-16 bg-[#0B8CA0]/10 rounded-lg mb-3 flex items-center justify-center"><span className="text-3xl">📊</span></div>
              <h1 className="text-xl text-gray-800">ERP Mini</h1>
              <p className="text-sm text-gray-600 mt-1">Enterprise Resource Planning</p>
            </div>
            <div className="text-right">
              <h2 className="text-3xl text-[#0B8CA0] mb-3">INVOICE</h2>
              <div className="text-sm text-gray-600 space-y-1">
                <p><span className="text-gray-800">Invoice #:</span> {data.invoiceNumber}</p>
                <p><span className="text-gray-800">Date:</span> {new Date(data.invoiceDate).toLocaleDateString('id-ID')}</p>
                <p><span className="text-gray-800">Due Date:</span> {new Date(data.dueDate).toLocaleDateString('id-ID')}</p>
                <p><span className="text-gray-800">Status:</span> <span className={data.status === 'Paid' ? 'text-green-600' : 'text-red-600'}>{data.status}</span></p>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-sm text-gray-600 mb-2">Bill To:</h3>
            <p className="text-gray-900">{data.customerName}</p>
            <p className="text-sm text-gray-600">{data.customerAddress}</p>
          </div>

          <table className="w-full mb-8">
            <thead className="border-b-2 border-gray-300">
              <tr><th className="py-3 text-left text-sm text-gray-700">#</th><th className="py-3 text-left text-sm text-gray-700">Description</th><th className="py-3 text-center text-sm text-gray-700">Qty</th><th className="py-3 text-right text-sm text-gray-700">Unit Price</th><th className="py-3 text-right text-sm text-gray-700">Amount</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data.items.map((item, idx) => (
                <tr key={item.lineNo}>
                  <td className="py-3 text-sm text-gray-600">{idx + 1}</td>
                  <td className="py-3 text-sm text-gray-900">{item.description}</td>
                  <td className="py-3 text-sm text-gray-900 text-center">{item.qty} {item.unit}</td>
                  <td className="py-3 text-sm text-gray-900 text-right">Rp {item.unitPrice.toLocaleString('id-ID')}</td>
                  <td className="py-3 text-sm text-gray-900 text-right">Rp {item.amount.toLocaleString('id-ID')}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end mb-12">
            <div className="w-80 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-gray-600">Subtotal</span><span className="text-gray-900">Rp {subtotal.toLocaleString('id-ID')}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-600">Tax ({data.taxPercent}%)</span><span className="text-gray-900">Rp {tax.toLocaleString('id-ID')}</span></div>
              <div className="flex justify-between pt-3 border-t-2 border-gray-300"><span className="text-lg text-gray-800">TOTAL</span><span className="text-xl text-[#0B8CA0]">Rp {total.toLocaleString('id-ID')}</span></div>
            </div>
          </div>

          <div className="pt-6 border-t border-gray-200 text-sm text-gray-600">
            <p className="mb-1">Payment Instructions:</p>
            <p className="mb-1">Bank: BCA - Account: 1234567890</p>
            <p className="mb-4">Account Name: PT ERP Mini Indonesia</p>
            <p className="text-center text-gray-500 italic mt-8">Thank you for your business!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
