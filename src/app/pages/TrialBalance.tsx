import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

interface AccountLine { accountId: number; accountCode: string; accountName: string; accountType: string; debit: number; credit: number; }
interface AccountGroup { accountType: string; accounts: AccountLine[]; }
interface TBResponse { asOfDate: string; accountGroups: AccountGroup[]; totalDebit: number; totalCredit: number; balanced: boolean; }

export default function TrialBalance() {
  const [data, setData] = useState<TBResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { api.get<TBResponse>('/trial-balance').then(setData).catch((e: Error) => setError(e.message)).finally(() => setLoading(false)); }, []);

  if (loading) return <div className="flex items-center justify-center h-64 text-gray-500">Memuat trial balance...</div>;
  if (error) return <div className="flex items-center justify-center h-64 text-red-500">⚠️ Gagal memuat: {error}</div>;
  if (!data) return <div className="flex items-center justify-center h-64 text-gray-500">Tidak ada data trial balance</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl text-gray-800">Trial Balance</h1>
      <p className="text-sm text-gray-500">As of: {data?.asOfDate}</p>

      {data?.accountGroups.map((group) => (
        <div key={group.accountType} className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-200">
            <h3 className="text-lg text-gray-800">{group.accountType}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr><th className="px-6 py-3 text-left text-sm text-gray-600">Code</th><th className="px-6 py-3 text-left text-sm text-gray-600">Account Name</th><th className="px-6 py-3 text-right text-sm text-gray-600">Debit</th><th className="px-6 py-3 text-right text-sm text-gray-600">Credit</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {group.accounts.map((a) => (
                  <tr key={a.accountId} className="hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm text-gray-900 font-mono">{a.accountCode}</td>
                    <td className="px-6 py-3 text-sm text-gray-900">{a.accountName}</td>
                    <td className="px-6 py-3 text-sm text-gray-900 text-right font-mono">{a.debit > 0 ? `Rp ${a.debit.toLocaleString('id-ID')}` : '-'}</td>
                    <td className="px-6 py-3 text-sm text-gray-900 text-right font-mono">{a.credit > 0 ? `Rp ${a.credit.toLocaleString('id-ID')}` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between text-lg">
          <span className="text-gray-700">Total Debit: <strong>Rp {data?.totalDebit.toLocaleString('id-ID')}</strong></span>
          <span className="text-gray-700">Total Credit: <strong>Rp {data?.totalCredit.toLocaleString('id-ID')}</strong></span>
          <span className={data?.balanced ? 'text-green-600' : 'text-red-600'}>
            {data?.balanced ? '✅ Balanced' : '❌ Not Balanced'}
          </span>
        </div>
      </div>
    </div>
  );
}
