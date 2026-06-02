import { useState, useEffect } from 'react';
import api from '../api/axios';
import icons from '../components/Icons';

export default function Supplier() {
  const [suppliers, setSuppliers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ supplierCode: '', supplierName: '', telephone: '', address: '', email: '' });
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadSuppliers(); }, []);

  const loadSuppliers = async () => {
    try {
      const res = await api.get('/suppliers');
      setSuppliers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const generateCode = () => {
    const max = suppliers.reduce((m, s) => {
      const num = parseInt(s.supplierCode.replace('SUP', ''), 10);
      return num > m ? num : m;
    }, 0);
    return `SUP${String(max + 1).padStart(3, '0')}`;
  };

  const handleAdd = () => {
    setForm({ supplierCode: generateCode(), supplierName: '', telephone: '', address: '', email: '' });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.supplierName || !form.telephone || !form.address || !form.email) {
      setError('All fields are required.'); return;
    }
    setLoading(true);
    try {
      await api.post('/suppliers', form);
      setShowForm(false);
      loadSuppliers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save supplier.');
    } finally {
      setLoading(false);
    }
  };

  const filtered = suppliers.filter(s =>
    s.supplierCode.toLowerCase().includes(search.toLowerCase()) ||
    s.supplierName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Suppliers</h2>
        <button onClick={handleAdd} className="flex items-center gap-1.5 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors">
          {icons.plus('w-4 h-4')} Add Supplier
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">New Supplier</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">{icons.close('w-5 h-5')}</button>
            </div>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier Code</label>
                <input type="text" value={form.supplierCode} readOnly className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500" />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier Name</label>
                <input type="text" value={form.supplierName} onChange={(e) => setForm({ ...form, supplierName: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter name" />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Telephone</label>
                <input type="text" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter telephone" />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter address" />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter email" />
              </div>
              <button type="submit" disabled={loading} className="w-full bg-blue-900 text-white py-2.5 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Supplier'}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md p-5">
        <div className="relative mb-4">
          {icons.search('w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400')}
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" placeholder="Search by code or name..." />
        </div>
        {filtered.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No suppliers found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-2 pr-4">Code</th>
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Telephone</th>
                  <th className="py-2 pr-4">Address</th>
                  <th className="py-2 pr-4">Email</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 pr-4 font-medium text-gray-800">{s.supplierCode}</td>
                    <td className="py-2 pr-4 text-gray-700">{s.supplierName}</td>
                    <td className="py-2 pr-4 text-gray-600">{s.telephone}</td>
                    <td className="py-2 pr-4 text-gray-600">{s.address}</td>
                    <td className="py-2 pr-4 text-gray-600">{s.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
