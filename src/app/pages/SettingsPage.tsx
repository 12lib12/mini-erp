import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../lib/auth';

export default function SettingsPage() {
  const { user } = useAuth();
  const [company, setCompany] = useState({ name: '', address: '', phone: '' });
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<{ name: string; address: string; phone: string }>('/company').then(setCompany).catch(() => {});
    setFullName(user?.fullName || '');
    setEmail(user?.email || '');
  }, [user]);

  const saveCompany = async () => {
    try { await api.put('/company', company); setSaved('Pengaturan perusahaan disimpan!'); setError(''); setTimeout(() => setSaved(''), 3000); }
    catch (e) { setError(e instanceof Error ? e.message : 'Gagal menyimpan'); }
  };

  const saveProfile = async () => {
    try { await api.put('/users/me', { fullName, email }); setSaved('Profil disimpan!'); setError(''); setTimeout(() => setSaved(''), 3000); }
    catch (e) { setError(e instanceof Error ? e.message : 'Gagal menyimpan'); }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl text-gray-800">Settings</h1>

      {saved && <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg">{saved}</div>}
      {error && <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">{error}</div>}

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <h2 className="text-lg text-gray-800 mb-4">Company Information</h2>
        <div>
          <label className="block text-sm mb-2 text-gray-700">Company Name</label>
          <input type="text" value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60" />
        </div>
        <div>
          <label className="block text-sm mb-2 text-gray-700">Address</label>
          <textarea rows={3} value={company.address} onChange={(e) => setCompany({ ...company, address: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60 resize-none" />
        </div>
        <div>
          <label className="block text-sm mb-2 text-gray-700">Phone</label>
          <input type="text" value={company.phone} onChange={(e) => setCompany({ ...company, phone: e.target.value })} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60" />
        </div>
        <button onClick={saveCompany} className="px-6 py-2 bg-[#0B8CA0] text-white rounded-lg hover:bg-[#097584] transition-colors">Save Company</button>
      </div>

      <div className="bg-white rounded-lg shadow p-6 space-y-4">
        <h2 className="text-lg text-gray-800 mb-4">User Profile</h2>
        <div>
          <label className="block text-sm mb-2 text-gray-700">Full Name</label>
          <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60" />
        </div>
        <div>
          <label className="block text-sm mb-2 text-gray-700">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#70E1F5]/60" />
        </div>
        <p className="text-sm text-gray-500">Role: <strong>{user?.role || ''}</strong></p>
        <button onClick={saveProfile} className="px-6 py-2 bg-[#0B8CA0] text-white rounded-lg hover:bg-[#097584] transition-colors">Save Profile</button>
      </div>
    </div>
  );
}
