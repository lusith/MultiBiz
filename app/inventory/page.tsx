'use client';

import Header from '@/components/header';
import Sidebar from '@/components/sidebar';
import { useState } from 'react';
import { FiFilter, FiSearch, FiEdit2, FiTrash2, FiPlus, FiAlertCircle } from 'react-icons/fi';

const inventoryData = [
  {
    id: '1',
    name: 'Wireless Headphones',
    sku: 'WH-001',
    category: 'Electronics',
    stock: 45,
    minStock: 10,
    price: '$89.99',
    supplier: 'Tech Supplies Co.',
  },
  {
    id: '2',
    name: 'USB Type-C Cable',
    sku: 'USB-002',
    category: 'Accessories',
    stock: 5,
    minStock: 20,
    price: '$9.99',
    supplier: 'Cable Imports',
  },
  {
    id: '3',
    name: 'Phone Case',
    sku: 'PC-003',
    category: 'Accessories',
    stock: 120,
    minStock: 30,
    price: '$19.99',
    supplier: 'Case Manufacturer',
  },
  {
    id: '4',
    name: 'Laptop Stand',
    sku: 'LS-004',
    category: 'Office',
    stock: 0,
    minStock: 5,
    price: '$49.99',
    supplier: 'Office Furniture Ltd.',
  },
  {
    id: '5',
    name: 'Mechanical Keyboard',
    sku: 'MK-005',
    category: 'Electronics',
    stock: 28,
    minStock: 10,
    price: '$129.99',
    supplier: 'Peripheral Systems',
  },
];

export default function Inventory() {
  const [showAddModal, setShowAddModal] = useState(false);

  const getStockStatus = (stock: number, minStock: number) => {
    if (stock === 0) return 'Out of Stock';
    if (stock < minStock) return 'Low Stock';
    return 'In Stock';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Stock':
        return 'text-green-600 bg-green-50';
      case 'Low Stock':
        return 'text-orange-600 bg-orange-50';
      case 'Out of Stock':
        return 'text-red-600 bg-red-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const lowStockItems = inventoryData.filter((item) => {
    const status = getStockStatus(item.stock, item.minStock);
    return status !== 'In Stock';
  });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 lg:ml-64">
        <Header />
        <main className="p-4 md:p-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Inventory</h1>
              <p className="text-gray-600">Manage your products and stock levels</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="mt-4 md:mt-0 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <FiPlus size={20} />
              Add Product
            </button>
          </div>

          {/* Low Stock Alert */}
          {lowStockItems.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 flex items-start gap-3">
              <FiAlertCircle className="text-red-600 flex-shrink-0 mt-1" size={20} />
              <div>
                <h3 className="font-semibold text-red-900">Low Stock Alert</h3>
                <p className="text-sm text-red-800">
                  {lowStockItems.length} product(s) have low or out-of-stock levels
                </p>
              </div>
            </div>
          )}

          {/* Filters */}
          <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg">
                <FiSearch size={20} className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  className="flex-1 bg-transparent outline-none"
                />
              </div>
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <FiFilter size={20} />
                Filter
              </button>
            </div>
          </div>

          {/* Inventory Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Product</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">SKU</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Category</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Stock</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Price</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Supplier</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {inventoryData.map((item) => {
                    const status = getStockStatus(item.stock, item.minStock);
                    return (
                      <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-3 font-medium text-gray-900">{item.name}</td>
                        <td className="px-6 py-3 text-gray-600">{item.sku}</td>
                        <td className="px-6 py-3 text-gray-600">{item.category}</td>
                        <td className="px-6 py-3 font-semibold text-gray-900">{item.stock} units</td>
                        <td className="px-6 py-3">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                            {status}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-gray-900">{item.price}</td>
                        <td className="px-6 py-3 text-gray-600">{item.supplier}</td>
                        <td className="px-6 py-3">
                          <div className="flex items-center gap-2">
                            <button className="p-2 hover:bg-blue-100 rounded-lg transition-colors text-blue-600">
                              <FiEdit2 size={18} />
                            </button>
                            <button className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-600">
                              <FiTrash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Product Modal */}
          {showAddModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h2 className="text-xl font-bold mb-4">Add New Product</h2>
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Product Name"
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="SKU"
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="number"
                    placeholder="Stock Quantity"
                    className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="text"
                    placeholder="Price"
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
                    Add Product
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
