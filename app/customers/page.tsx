'use client';

import Header from '@/components/header';
import Sidebar from '@/components/sidebar';
import { useState } from 'react';
import {
  FiFilter,
  FiSearch,
  FiMessageCircle,
  FiEdit2,
  FiTrash2,
  FiPlus,
} from 'react-icons/fi';

const customersData = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+1234567890',
    totalOrders: 5,
    totalSpent: '$1,250.00',
    joinDate: '2023-06-15',
    status: 'Active',
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane@example.com',
    phone: '+1987654321',
    totalOrders: 8,
    totalSpent: '$2,150.50',
    joinDate: '2023-03-20',
    status: 'Active',
  },
  {
    id: '3',
    name: 'Bob Wilson',
    email: 'bob@example.com',
    phone: '+1555666777',
    totalOrders: 2,
    totalSpent: '$450.00',
    joinDate: '2023-11-10',
    status: 'Inactive',
  },
  {
    id: '4',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    phone: '+1444555666',
    totalOrders: 12,
    totalSpent: '$3,750.25',
    joinDate: '2023-01-05',
    status: 'Active',
  },
  {
    id: '5',
    name: 'Charlie Brown',
    email: 'charlie@example.com',
    phone: '+1333444555',
    totalOrders: 3,
    totalSpent: '$620.00',
    joinDate: '2023-09-12',
    status: 'Active',
  },
];

export default function Customers() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [whatsappMessage, setWhatsappMessage] = useState('');

  const handleSendWhatsApp = (customerId: string) => {
    setSelectedCustomer(customerId);
    setShowWhatsAppModal(true);
  };

  const sendMessage = async () => {
    const customer = customersData.find((c) => c.id === selectedCustomer);
    if (!customer) return;

    try {
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: customer.phone,
          message: whatsappMessage,
          customerId: selectedCustomer,
        }),
      });

      if (response.ok) {
        alert('Message sent successfully!');
        setShowWhatsAppModal(false);
        setWhatsappMessage('');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 lg:ml-64">
        <Header />
        <main className="p-4 md:p-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
              <p className="text-gray-600">Manage your customer relationships</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 md:mt-0 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FiPlus size={20} />
              Add Customer
            </button>
          </div>

          {/* Filters */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg">
                <FiSearch size={20} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Search customers..."
                  className="flex-1 bg-transparent outline-none"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <FiFilter size={20} />
                Filter
              </button>
            </div>
          </div>

          {/* Customers Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Name</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Email</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Phone</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Orders</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Total Spent</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customersData.map((customer) => (
                    <tr key={customer.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-3 font-medium text-gray-900">{customer.name}</td>
                      <td className="px-6 py-3 text-gray-600">{customer.email}</td>
                      <td className="px-6 py-3 text-gray-600">{customer.phone}</td>
                      <td className="px-6 py-3 text-gray-600">{customer.totalOrders}</td>
                      <td className="px-6 py-3 font-semibold text-gray-900">{customer.totalSpent}</td>
                      <td className="px-6 py-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            customer.status === 'Active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {customer.status}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleSendWhatsApp(customer.id)}
                            className="p-2 hover:bg-green-100 rounded-lg transition-colors text-green-600"
                            title="Send WhatsApp"
                          >
                            <FiMessageCircle size={18} />
                          </button>
                          <button className="p-2 hover:bg-blue-100 rounded-lg transition-colors text-blue-600">
                            <FiEdit2 size={18} />
                          </button>
                          <button className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-600">
                            <FiTrash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Customer Modal */}
          {showAddModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h2 className="text-xl font-bold mb-4">Add New Customer</h2>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Customer Name"
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="tel"
                    placeholder="Phone"
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex gap-2 mt-6">
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    Add Customer
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* WhatsApp Modal */}
          {showWhatsAppModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h2 className="text-xl font-bold mb-4">Send WhatsApp Message</h2>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer:{' '}
                    {customersData.find((c) => c.id === selectedCustomer)?.name}
                  </label>
                  <textarea
                    value={whatsappMessage}
                    onChange={(e) => setWhatsappMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                    rows={4}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowWhatsAppModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={sendMessage}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Send
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
