'use client';

import Header from '@/components/header';
import Sidebar from '@/components/sidebar';
import { useState } from 'react';
import {
  FiSave,
  FiToggleLeft,
  FiToggleRight,
  FiUser,
  FiShoppingCart,
  FiMessageSquare,
  FiLock,
  FiBell,
} from 'react-icons/fi';

export default function Settings() {
  const [settings, setSettings] = useState({
    businessName: 'My Business',
    email: 'admin@mybusiness.com',
    phone: '+1234567890',
    address: '123 Business St, City',
    whatsappEnabled: true,
    whatsappPhoneNumber: '+1234567890',
    whatsappApiKey: '••••••••••••••••',
    notificationsEmail: true,
    notificationsWhatsApp: true,
    invoicePrefix: 'INV-',
    taxRate: 10,
    currency: 'USD',
  });

  const handleToggle = (key: string) => {
    setSettings({
      ...settings,
      [key]: !settings[key],
    });
  };

  const handleChange = (key: string, value: string | number) => {
    setSettings({
      ...settings,
      [key]: value,
    });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 lg:ml-64">
        <Header />
        <main className="p-4 md:p-6 max-w-4xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600">Manage your business and integration settings</p>
          </div>

          {/* Settings Tabs - Business Settings */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-200">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FiUser className="text-blue-600" size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Business Information</h2>
                <p className="text-sm text-gray-600">Update your business details</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  value={settings.businessName}
                  onChange={(e) => handleChange('businessName', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={settings.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Invoice Prefix
                  </label>
                  <input
                    type="text"
                    value={settings.invoicePrefix}
                    onChange={(e) => handleChange('invoicePrefix', e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tax Rate (%)
                  </label>
                  <input
                    type="number"
                    value={settings.taxRate}
                    onChange={(e) => handleChange('taxRate', Number(e.target.value))}
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                <select
                  value={settings.currency}
                  onChange={(e) => handleChange('currency', e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>USD</option>
                  <option>EUR</option>
                  <option>GBP</option>
                  <option>INR</option>
                  <option>AUD</option>
                </select>
              </div>
            </div>
          </div>

          {/* WhatsApp Integration */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-200">
              <div className="p-2 bg-green-100 rounded-lg">
                <FiMessageSquare className="text-green-600" size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">WhatsApp Integration</h2>
                <p className="text-sm text-gray-600">Enable WhatsApp messaging for orders and customers</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Enable WhatsApp</p>
                  <p className="text-sm text-gray-600">Send messages to customers via WhatsApp</p>
                </div>
                <button
                  onClick={() => handleToggle('whatsappEnabled')}
                  className="text-green-600"
                >
                  {settings.whatsappEnabled ? (
                    <FiToggleRight size={32} />
                  ) : (
                    <FiToggleLeft size={32} />
                  )}
                </button>
              </div>

              {settings.whatsappEnabled && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      WhatsApp Phone Number
                    </label>
                    <input
                      type="tel"
                      value={settings.whatsappPhoneNumber}
                      onChange={(e) => handleChange('whatsappPhoneNumber', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      WhatsApp API Key
                    </label>
                    <input
                      type="password"
                      value={settings.whatsappApiKey}
                      onChange={(e) => handleChange('whatsappApiKey', e.target.value)}
                      className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                      placeholder="Enter your Twilio API key"
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-200">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FiBell className="text-purple-600" size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Notifications</h2>
                <p className="text-sm text-gray-600">Control how you receive notifications</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Email Notifications</p>
                  <p className="text-sm text-gray-600">Receive updates via email</p>
                </div>
                <button
                  onClick={() => handleToggle('notificationsEmail')}
                  className="text-purple-600"
                >
                  {settings.notificationsEmail ? (
                    <FiToggleRight size={32} />
                  ) : (
                    <FiToggleLeft size={32} />
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">WhatsApp Notifications</p>
                  <p className="text-sm text-gray-600">Receive updates via WhatsApp</p>
                </div>
                <button
                  onClick={() => handleToggle('notificationsWhatsApp')}
                  className="text-purple-600"
                >
                  {settings.notificationsWhatsApp ? (
                    <FiToggleRight size={32} />
                  ) : (
                    <FiToggleLeft size={32} />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
              <FiSave size={20} />
              Save Changes
            </button>
            <button className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium">
              Cancel
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
