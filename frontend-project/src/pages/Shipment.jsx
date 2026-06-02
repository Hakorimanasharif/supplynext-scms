import { useState, useEffect } from 'react';
import api from '../api/axios';
import icons from '../components/Icons';

export default function Shipment() {
  const [shipments, setShipments] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    shipmentNumber: '', shipmentDate: '', shipmentStatus: 'Pending', destination: '', supplierCode: ''
  });
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [shipRes, supRes] = await Promise.all([
        api.get('/shipments'),
        api.get('/suppliers'),
      ]);
      setShipments(shipRes.data);
      setSuppliers(supRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const generateCode = () => {
    const max = shipments.reduce((m, s) => {
      const num = parseInt(s.shipmentNumber.replace('SHP', ''), 10);
      return num > m ? num : m;
    }, 0);
    return `SHP${String(max + 1).padStart(3, '0')}`;
  };

  const handleAdd = () => {
    setForm({
      shipmentNumber: generateCode(),
      shipmentDate: new Date().toISOString().split('T')[0],
      shipmentStatus: 'Pending',
      destination: '',
      supplierCode: suppliers.length > 0 ? suppliers[0].supplierCode : ''
    });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.shipmentDate || !form.destination || !form.supplierCode) {
      setError('All fields are required.'); return;
    }
    setLoading(true);
    try {
      await api.post('/shipments', form);
      setShowForm(false);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save shipment.');
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    'Pending': 'bg-yellow-100 text-yellow-700',
    'In Transit': 'bg-blue-100 text-blue-700',
    'Delivered': 'bg-green-100 text-green-700',
    'Cancelled': 'bg-red-100 text-red-700',
  };

  const filtered = shipments.filter(s =>
    s.shipmentNumber.toLowerCase().includes(search.toLowerCase()) ||
    s.destination.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Shipments</h2>
        <button onClick={handleAdd} className="flex items-center gap-1.5 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors">
          {icons.plus('w-4 h-4')} Add Shipment
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">New Shipment</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">{icons.close('w-5 h-5')}</button>
            </div>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Shipment Number</label>
                <input type="text" value={form.shipmentNumber} readOnly className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500" />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                <select value={form.supplierCode} onChange={(e) => setForm({ ...form, supplierCode: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select supplier</option>
                  {suppliers.map((s) => (
                    <option key={s._id} value={s.supplierCode}>{s.supplierCode} - {s.supplierName}</option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Shipment Date</label>
                <input type="date" value={form.shipmentDate} onChange={(e) => setForm({ ...form, shipmentDate: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Destination</label>
                <input type="text" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter destination" />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select value={form.shipmentStatus} onChange={(e) => setForm({ ...form, shipmentStatus: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="Pending">Pending</option>
                  <option value="In Transit">In Transit</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-blue-900 text-white py-2.5 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Shipment'}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md p-5">
        <div className="relative mb-4">
          {icons.search('w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400')}
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" placeholder="Search by number or destination..." />
        </div>
        {filtered.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No shipments found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-2 pr-4">Shipment #</th>
                  <th className="py-2 pr-4">Supplier</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Destination</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 pr-4 font-medium text-gray-800">{s.shipmentNumber}</td>
                    <td className="py-2 pr-4 text-gray-700">{s.supplierCode}</td>
                    <td className="py-2 pr-4 text-gray-600">{new Date(s.shipmentDate).toLocaleDateString()}</td>
                    <td className="py-2 pr-4 text-gray-600">{s.destination}</td>
                    <td className="py-2 pr-4">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[s.shipmentStatus] || 'bg-gray-100 text-gray-700'}`}>{s.shipmentStatus}</span>
                    </td>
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
