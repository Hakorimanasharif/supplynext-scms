import { useState, useEffect } from 'react';
import api from '../api/axios';
import icons from '../components/Icons';

export default function Dashboard() {
  const [stats, setStats] = useState({ suppliers: 0, shipments: 0, deliveries: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [supRes, shipRes, delRes] = await Promise.all([
        api.get('/suppliers'),
        api.get('/shipments'),
        api.get('/deliveries'),
      ]);
      setStats({ suppliers: supRes.data.length, shipments: shipRes.data.length, deliveries: delRes.data.length });

      const combined = [
        ...shipRes.data.slice(0, 5).map(s => ({ ...s, type: 'Shipment', key: s.shipmentNumber, date: s.shipmentDate })),
        ...delRes.data.slice(0, 5).map(d => ({ ...d, type: 'Delivery', key: d.deliveryCode, date: d.deliveryDate })),
      ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
      setRecent(combined);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    { label: 'Total Suppliers', value: stats.suppliers, color: 'bg-blue-500', icon: icons.supplier },
    { label: 'Total Shipments', value: stats.shipments, color: 'bg-green-500', icon: icons.shipment },
    { label: 'Total Deliveries', value: stats.deliveries, color: 'bg-purple-500', icon: icons.delivery },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl shadow-md p-5 flex items-center gap-4">
            <div className={`w-12 h-12 ${c.color} rounded-lg flex items-center justify-center text-white`}>
              {c.icon('w-6 h-6')}
            </div>
            <div>
              <p className="text-sm text-gray-500">{c.label}</p>
              <p className="text-2xl font-bold text-gray-800">{loading ? '...' : c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-md p-5">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : recent.length === 0 ? (
          <p className="text-gray-500">No recent activity.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-gray-200 text-gray-500">
                  <th className="py-2 pr-4">Type</th>
                  <th className="py-2 pr-4">Code</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r, i) => (
                  <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-2 pr-4">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.type === 'Shipment' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>{r.type}</span>
                    </td>
                    <td className="py-2 pr-4 font-medium text-gray-800">{r.key}</td>
                    <td className="py-2 pr-4 text-gray-600">{new Date(r.date).toLocaleDateString()}</td>
                    <td className="py-2 pr-4">
                      <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                        (r.shipmentStatus === 'Delivered' || r.deliveryStatus === 'Completed') ? 'bg-green-100 text-green-700' :
                        (r.shipmentStatus === 'In Transit' || r.deliveryStatus === 'Partial') ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>{r.shipmentStatus || r.deliveryStatus}</span>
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
