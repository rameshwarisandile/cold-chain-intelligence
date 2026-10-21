import React from 'react';
import { Bell, Lock, Globe } from 'lucide-react';

export default function SettingsPage() {
  return (
    <div className="page-container max-w-4xl">
      <div><p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Account / Preferences</p><h1 className="mt-1 text-2xl font-semibold text-slate-950">Settings</h1><p className="mt-1 text-sm text-slate-500">Review notification, regional and account security preferences.</p></div>
      
      <div className="card divide-y divide-slate-100 overflow-hidden">
        <div className="p-6 flex items-start space-x-4">
          <Bell className="w-6 h-6 text-gray-400 mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-medium">Notifications</h3>
            <p className="text-gray-500 text-sm mb-4">Manage how you receive alerts and updates.</p>
            <div className="space-y-2">
              <label className="flex items-center space-x-2"><input type="checkbox" defaultChecked className="rounded text-blue-600" /> <span>Email Alerts for Incidents</span></label>
              <label className="flex items-center space-x-2"><input type="checkbox" defaultChecked className="rounded text-blue-600" /> <span>Daily Summary Reports</span></label>
            </div>
          </div>
        </div>

        <div className="p-6 flex items-start space-x-4">
          <Globe className="w-6 h-6 text-gray-400 mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-medium">Preferences</h3>
            <p className="text-gray-500 text-sm mb-4">Set your regional and display preferences.</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Timezone</label>
                <select className="w-full border rounded p-2"><option>UTC (Coordinated Universal Time)</option><option>EST (Eastern Standard Time)</option></select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Temperature Unit</label>
                <select className="w-full border rounded p-2"><option>Celsius (°C)</option><option>Fahrenheit (°F)</option></select>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 flex items-start space-x-4">
          <Lock className="w-6 h-6 text-gray-400 mt-1" />
          <div className="flex-1">
            <h3 className="text-lg font-medium">Security</h3>
            <p className="text-gray-500 text-sm mb-4">Update your password and security settings.</p>
              <button className="btn-secondary">
              Change Password
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
