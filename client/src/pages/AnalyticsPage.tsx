import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Download } from 'lucide-react';

const data = [
  { name: 'Jan', value: 400 }, { name: 'Feb', value: 300 }, { name: 'Mar', value: 600 },
  { name: 'Apr', value: 800 }, { name: 'May', value: 500 }, { name: 'Jun', value: 700 }
];

const pieData = [
  { name: 'On Time', value: 80 }, { name: 'Delayed', value: 15 }, { name: 'Lost', value: 5 }
];
const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState('Last 6 Months');

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
        <div className="flex space-x-4">
          <select value={dateRange} onChange={e => setDateRange(e.target.value)} className="border rounded-md p-2 bg-white">
            <option>Last 7 Days</option><option>Last 30 Days</option><option>Last 6 Months</option>
          </select>
          <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 flex items-center border">
            <Download className="w-4 h-4 mr-2" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Chart 1 */}
        <div className="bg-white p-4 rounded-lg shadow h-80">
          <h3 className="font-bold text-center mb-4">Shipment Volume</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="name"/><YAxis/><Tooltip/><Bar dataKey="value" fill="#3b82f6" /></BarChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 2 */}
        <div className="bg-white p-4 rounded-lg shadow h-80">
          <h3 className="font-bold text-center mb-4">Incident Trends</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="name"/><YAxis/><Tooltip/><Line type="monotone" dataKey="value" stroke="#ef4444" /></LineChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 3 */}
        <div className="bg-white p-4 rounded-lg shadow h-80">
          <h3 className="font-bold text-center mb-4">Delivery Status</h3>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 4 */}
        <div className="bg-white p-4 rounded-lg shadow h-80">
          <h3 className="font-bold text-center mb-4">Temperature Excursions</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="name"/><YAxis/><Tooltip/><Bar dataKey="value" fill="#f59e0b" /></BarChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 5 */}
        <div className="bg-white p-4 rounded-lg shadow h-80">
          <h3 className="font-bold text-center mb-4">Average Protection Score</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="name"/><YAxis/><Tooltip/><Line type="monotone" dataKey="value" stroke="#10b981" /></LineChart>
          </ResponsiveContainer>
        </div>

        {/* Chart 6 */}
        <div className="bg-white p-4 rounded-lg shadow h-80">
          <h3 className="font-bold text-center mb-4">Cost Savings (Est.)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="name"/><YAxis/><Tooltip/><Bar dataKey="value" fill="#8b5cf6" /></BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
