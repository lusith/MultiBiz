'use client';

import Header from '@/components/header';
import Sidebar from '@/components/sidebar';
import { useState } from 'react';
import {
  FiFilter,
  FiSearch,
  FiMessageCircle,
  FiEye,
  FiMoreVertical,
  FiPlus,
} from 'react-icons/fi';

const ordersData = [
  {
    id: '001',
    customer: 'John Doe',
    phone: '+1234567890',
    amount: '$250.00',
    items: 3,
    status: 'Completed',
    date: '2024-01-15',
    paymentMethod: 'Credit Card',
  },
  {
    id: '002',
    customer: 'Jane Smith',
    phone: '+1987654321',
    amount: '$450.50',
    items: 5,
    status: 'Pending',
    date: '2024-01-14',
    paymentMethod: 'PayPal',
  },
  {
    id: '003',
    customer: 'Bob Wilson',
    phone: '+1555666777',
    amount: '$180.00',
    items: 2,
    status: 'Shipped',
    date: '2024-01-13',
    paymentMethod: 'Debit Card',
  },
  {
    id: '004',
    customer: 'Alice Johnson',
    phone: '+1444555666',
    amount: '$320.75',
    items: 4,
    status: 'Completed',
    date: '2024-01-12',
    paymentMethod: 'Credit Card',
  },
  {
    id: '005',
    customer: 'Charlie Brown',
    phone: '+1333444555',
    amount: '$520.00',
    items: 6,
    status: 'Processing',
    date: '2024-01-11',
    paymentMethod: 'Bank Transfer',
  },
];

export default function Orders() {
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [whatsappMessage, setWhatsappMessage] = useState('');
  const [currentOrderId, setCurrentOrderId] = useState('');

  const handleSendWhatsApp = (orderId: string, phone: string) => {
    setCurrentOrderId(orderId);
    setShowWhatsAppModal(true);
  };

  const sendMessage = async () => {
    try {
      const response = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: ordersData.find((o) => o.id === currentOrderId)?.phone,
          message: whatsappMessage,
          orderId: currentOrderId,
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'Shipped':
        return 'bg-blue-100 text-blue-800';
      case 'Processing':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
              <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
              <p className="text-gray-600">Manage all your orders in one place</p>
            </div>
            <button className="mt-4 md:mt-0 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <FiPlus size={20} />
              New Order
            </button>
          </div>

          {/* Filters */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg">
                <FiSearch size={20} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Search orders..."
                  className="flex-1 bg-transparent outline-none"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <FiFilter size={20} />
                Filter
              </button>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Order ID</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Customer</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Items</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Amount</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Date</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ordersData.map((order) => (
                    <tr
                      key={order.id}
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-3 font-medium text-blue-600">{order.id}</td>
                      <td className="px-6 py-3 text-gray-900">{order.customer}</td>
                      <td className="px-6 py-3 text-gray-600">{order.items} items</td>
                      <td className="px-6 py-3 font-semibold text-gray-900">{order.amount}</td>
                      <td className="px-6 py-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-gray-600">{order.date}</td>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleSendWhatsApp(order.id, order.phone)}
                            className="p-2 hover:bg-green-100 rounded-lg transition-colors text-green-600"
                            title="Send WhatsApp"
                          >
                            <FiMessageCircle size={18} />
                          </button>
                          <button className="p-2 hover:bg-blue-100 rounded-lg transition-colors text-blue-600" title="View Details">
                            <FiEye size={18} />
                          </button>
                          <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                            <FiMoreVertical size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* WhatsApp Modal */}
          {showWhatsAppModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h2 className="text-xl font-bold mb-4">Send WhatsApp Message</h2>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Order: {currentOrderId}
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
