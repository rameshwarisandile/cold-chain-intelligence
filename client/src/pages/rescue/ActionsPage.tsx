import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { CheckCircle, Clock, PlayCircle, Plus, Shield, Search, Filter, X } from 'lucide-react';

interface Action {
  _id: string;
  title: string;
  shipment: string;
  assignedTo: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  deadline: string;
  status: 'assigned' | 'accepted' | 'in_progress' | 'completed' | 'verified';
}

const ActionsPage = () => {
  const [actions, setActions] = useState<Action[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterPriority, setFilterPriority] = useState<string>('');
  const [searchShipment, setSearchShipment] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState<string | null>(null);

  const fetchActions = async () => {
    try {
      const { data } = await axios.get('/api/actions');
      setActions(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchActions();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    try {
      await axios.patch(`/api/actions/${id}`, { status });
      if (status === 'verified') {
        setShowVerifyModal(null);
      }
      fetchActions();
    } catch (err) {
      console.error(err);
    }
  };

  const createAction = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await axios.post('/api/actions', Object.fromEntries(formData));
      setShowModal(false);
      fetchActions();
    } catch (err) {
      console.error(err);
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch(priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'assigned': return 'bg-gray-100 text-gray-800';
      case 'accepted': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'verified': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredActions = actions.filter(a => {
    return (!filterStatus || a.status === filterStatus) &&
           (!filterPriority || a.priority === filterPriority) &&
           (!searchShipment || a.shipment.toLowerCase().includes(searchShipment.toLowerCase()));
  });

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Action Tracking</h1>
        <button onClick={() => setShowModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2 shadow-sm">
          <Plus size={18} /> Create Action
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow mb-6 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2 bg-gray-50 border rounded px-3 py-2 flex-1 min-w-[200px]">
          <Search size={18} className="text-gray-400" />
          <input 
            type="text" 
            placeholder="Search Shipment..." 
            value={searchShipment}
            onChange={(e) => setSearchShipment(e.target.value)}
            className="bg-transparent border-none outline-none w-full text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-gray-400" />
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="border rounded px-3 py-2 text-sm bg-gray-50">
            <option value="">All Statuses</option>
            <option value="assigned">Assigned</option>
            <option value="accepted">Accepted</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="verified">Verified</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)} className="border rounded px-3 py-2 text-sm bg-gray-50">
            <option value="">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Shipment</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Assigned To</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Deadline</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {filteredActions.map(action => (
              <tr key={action._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{action.title}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">{action.shipment}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{action.assignedTo}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full border ${getPriorityBadge(action.priority)} uppercase`}>
                    {action.priority}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(action.deadline).toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(action.status)} capitalize`}>
                    {action.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {action.status === 'assigned' && <button onClick={() => updateStatus(action._id, 'accepted')} className="text-blue-600 hover:text-blue-900 mx-1">Accept</button>}
                  {action.status === 'accepted' && <button onClick={() => updateStatus(action._id, 'in_progress')} className="text-yellow-600 hover:text-yellow-900 mx-1">Start</button>}
                  {action.status === 'in_progress' && <button onClick={() => updateStatus(action._id, 'completed')} className="text-green-600 hover:text-green-900 mx-1">Complete</button>}
                  {action.status === 'completed' && <button onClick={() => setShowVerifyModal(action._id)} className="text-purple-600 hover:text-purple-900 mx-1">Verify</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredActions.length === 0 && (
          <div className="p-8 text-center text-gray-500">No actions found matching your filters.</div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold">Create New Action</h2>
              <button onClick={() => setShowModal(false)}><X className="text-gray-500 hover:text-gray-700" /></button>
            </div>
            <form onSubmit={createAction} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input name="title" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Shipment Code</label>
                <input name="shipment" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Assigned To</label>
                <input name="assignedTo" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Priority</label>
                <select name="priority" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Deadline</label>
                <input type="datetime-local" name="deadline" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div className="pt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showVerifyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-bold mb-4">Verify Action Completion</h2>
            <p className="text-gray-600 mb-6">Are you sure you want to mark this action as verified? This cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowVerifyModal(null)} className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50">Cancel</button>
              <button onClick={() => updateStatus(showVerifyModal, 'verified')} className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">Verify</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionsPage;
