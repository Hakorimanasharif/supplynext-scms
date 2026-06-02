import { useState, useEffect } from 'react';
import api from '../api/axios';
import icons from '../components/Icons';

export default function Delivery() {
  const [deliveries, setDeliveries] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    deliveryCode: '', deliveryDate: '', quantityDelivered: '', deliveryStatus: 'Pending', shipmentNumber: ''
  });
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [delRes, shipRes] = await Promise.all([
        api.get('/deliveries'),
        api.get('/shipments'),
      ]);
      setDeliveries(delRes.data);
      setShipments(shipRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const generateCode = () => {
    const max = deliveries.reduce((m, d) => {
      const num = parseInt(d.deliveryCode.replace('DEL', ''), 10);
      return num > m ? num : m;
    }, 0);
    return `DEL${String(max + 1).padStart(3, '0')}`;
  };

  const handleAdd = () => {
    setEditing(null);
    setForm({
      deliveryCode: generateCode(),
      deliveryDate: new Date().toISOString().split('T')[0],
      quantityDelivered: '',
      deliveryStatus: 'Pending',
      shipmentNumber: shipments.length > 0 ? shipments[0].shipmentNumber : ''
    });
    setError('');
    setShowForm(true);
  };

  const handleEdit = (delivery) => {
    setEditing(delivery._id);
    setForm({
      deliveryCode: delivery.deliveryCode,
      deliveryDate: new Date(delivery.deliveryDate).toISOString().split('T')[0],
      quantityDelivered: delivery.quantityDelivered,
      deliveryStatus: delivery.deliveryStatus,
      shipmentNumber: delivery.shipmentNumber
    });
    setError('');
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this delivery?')) return;
    try {
      await api.delete(`/deliveries/${id}`);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.deliveryDate || !form.quantityDelivered || !form.shipmentNumber) {
      setError('All fields are required.'); return;
    }
    setLoading(true);
    try {
      if (editing) {
        await api.put(`/deliveries/${editing}`, form);
      } else {
        await api.post('/deliveries', form);
      }
      setShowForm(false);
      setEditing(null);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save delivery.');
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    'Pending': 'bg-yellow-100 text-yellow-700',
    'Completed': 'bg-green-100 text-green-700',
    'Failed': 'bg-red-100 text-red-700',
    'Partial': 'bg-blue-100 text-blue-700',
  };

  const filtered = deliveries.filter(d =>
    d.deliveryCode.toLowerCase().includes(search.toLowerCase()) ||
    d.shipmentNumber.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Deliveries</h2>
        <button onClick={handleAdd} className="flex items-center gap-1.5 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors">
          {icons.plus('w-4 h-4')} Add Delivery
        </button>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">{editing ? 'Edit Delivery' : 'New Delivery'}</h3>
              <button onClick={() => { setShowForm(false); setEditing(null); }} className="text-gray-500 hover:text-gray-700">{icons.close('w-5 h-5')}</button>
            </div>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg mb-4 text-sm">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Code</label>
                <input type="text" value={form.deliveryCode} readOnly className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500" />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Shipment</label>
                <select value={form.shipmentNumber} onChange={(e) => setForm({ ...form, shipmentNumber: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select shipment</option>
                  {shipments.map((s) => (
                    <option key={s._id} value={s.shipmentNumber}>{s.shipmentNumber}</option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Date</label>
                <input type="date" value={form.deliveryDate} onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Quantity Delivered</label>
                <input type="number" value={form.quantityDelivered} onChange={(e) => setForm({ ...form, quantityDelivered: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Enter quantity" />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select value={form.deliveryStatus} onChange={(e) => setForm({ ...form, deliveryStatus: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="Pending">Pending</option>
                  <option value="Completed">Completed</option>
                  <option value="Failed">Failed</option>
                  <option value="Partial">Partial</option>
                </select>
              </div>
              <button type="submit" disabled={loading} className="w-full bg-blue-900 text-white py-2.5 rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50">
                {loading ? 'Saving...' : editing ? 'Update Delivery' : 'Save Delivery'}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md p-5">
        <div className="relative mb-4">
          {icons.search('w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400')}
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" placeholder="Search by code or shipment..." />
        </div>
        {filtered.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No deliveries found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-2 pr-4">Delivery Code</th>
                  <th className="py-2 pr-4">Shipment</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Quantity</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4 no-print">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 pr-4 font-medium text-gray-800">{d.deliveryCode}</td>
                    <td className="py-2 pr-4 text-gray-700">{d.shipmentNumber}</td>
                    <td className="py-2 pr-4 text-gray-600">{new Date(d.deliveryDate).toLocaleDateString()}</td>
                    <td className="py-2 pr-4 text-gray-600">{d.quantityDelivered}</td>
                    <td className="py-2 pr-4">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusColors[d.deliveryStatus] || 'bg-gray-100 text-gray-700'}`}>{d.deliveryStatus}</span>
                    </td>
                    <td className="py-2 pr-4 no-print">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(d)} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors" title="Edit">{icons.edit('w-4 h-4')}</button>
                        <button onClick={() => handleDelete(d._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors" title="Delete">{icons.trash('w-4 h-4')}</button>
                      </div>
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
