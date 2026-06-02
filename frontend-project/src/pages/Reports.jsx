import { useState } from 'react';
import api from '../api/axios';
import icons from '../components/Icons';

export default function Reports() {
  const [type, setType] = useState('daily');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/shipments/reports?type=${type}`);
      setReport(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate report.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    const content = document.getElementById('report-content');
    if (!content) return;
    const original = document.body.innerHTML;
    const printStyles = document.querySelector('style')?.innerHTML || '';
    document.body.innerHTML = `<div id="report-content">${content.innerHTML}</div>`;
    window.print();
    document.body.innerHTML = original;
    window.location.reload();
  };

  const periodLabel = report ? `${new Date(report.period.start).toLocaleDateString()} - ${new Date(report.period.end).toLocaleDateString()}` : '';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Reports</h2>
        {report && (
          <button onClick={handlePrint} className="flex items-center gap-1.5 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors no-print">
            {icons.pdf('w-4 h-4')} Print / PDF
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-md p-5 mb-6">
        <div className="flex items-end gap-4 flex-wrap">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Report Period</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <button onClick={handleGenerate} disabled={loading} className="bg-blue-900 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors disabled:opacity-50">
            {loading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg mt-4 text-sm">{error}</div>}
      </div>

      {report && (
        <div id="report-content" className="bg-white rounded-xl shadow-md p-6">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-blue-900 mb-1">SupplyNet Ltd</h1>
            <h2 className="text-lg font-semibold text-gray-700">Supply Chain Management Report</h2>
            <p className="text-sm text-gray-500 mt-1">Period: {periodLabel} ({type})</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4 text-center border border-blue-100">
              <p className="text-sm text-gray-600">Total Suppliers</p>
              <p className="text-3xl font-bold text-blue-900">{report.totalSuppliers}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-4 text-center border border-green-100">
              <p className="text-sm text-gray-600">Total Shipments</p>
              <p className="text-3xl font-bold text-green-700">{report.totalShipments}</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-4 text-center border border-purple-100">
              <p className="text-sm text-gray-600">Total Deliveries</p>
              <p className="text-3xl font-bold text-purple-700">{report.totalDeliveries}</p>
            </div>
          </div>

          {report.shipments.length > 0 && (
            <div className="mb-6">
              <h3 className="text-md font-semibold text-gray-800 mb-3 border-b-2 border-blue-900 pb-1">Shipments</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-gray-300 text-gray-600">
                      <th className="py-2 pr-4 font-medium">Shipment #</th>
                      <th className="py-2 pr-4 font-medium">Date</th>
                      <th className="py-2 pr-4 font-medium">Destination</th>
                      <th className="py-2 pr-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.shipments.map((s) => (
                      <tr key={s._id} className="border-b border-gray-200">
                        <td className="py-2 pr-4 font-medium text-gray-800">{s.shipmentNumber}</td>
                        <td className="py-2 pr-4 text-gray-600">{new Date(s.shipmentDate).toLocaleDateString()}</td>
                        <td className="py-2 pr-4 text-gray-600">{s.destination}</td>
                        <td className="py-2 pr-4 text-gray-600">{s.shipmentStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {report.deliveries.length > 0 && (
            <div>
              <h3 className="text-md font-semibold text-gray-800 mb-3 border-b-2 border-blue-900 pb-1">Deliveries</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-gray-300 text-gray-600">
                      <th className="py-2 pr-4 font-medium">Delivery Code</th>
                      <th className="py-2 pr-4 font-medium">Date</th>
                      <th className="py-2 pr-4 font-medium">Quantity</th>
                      <th className="py-2 pr-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.deliveries.map((d) => (
                      <tr key={d._id} className="border-b border-gray-200">
                        <td className="py-2 pr-4 font-medium text-gray-800">{d.deliveryCode}</td>
                        <td className="py-2 pr-4 text-gray-600">{new Date(d.deliveryDate).toLocaleDateString()}</td>
                        <td className="py-2 pr-4 text-gray-600">{d.quantityDelivered}</td>
                        <td className="py-2 pr-4 text-gray-600">{d.deliveryStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {report.shipments.length === 0 && report.deliveries.length === 0 && (
            <p className="text-center text-gray-500 py-6">No data found for this period.</p>
          )}
        </div>
      )}
    </div>
  );
}
