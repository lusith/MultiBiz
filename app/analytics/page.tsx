'use client';

import Header from '@/components/header';
import Sidebar from '@/components/sidebar';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const salesData = [
  { month: 'Jan', sales: 4000, orders: 240, revenue: 4000 },
  { month: 'Feb', sales: 3000, orders: 221, revenue: 3500 },
  { month: 'Mar', sales: 2000, orders: 229, revenue: 2800 },
  { month: 'Apr', sales: 2780, orders: 200, revenue: 3200 },
  { month: 'May', sales: 1890, orders: 220, revenue: 2500 },
  { month: 'Jun', sales: 2390, orders: 250, revenue: 3100 },
];

const topProducts = [
  { name: 'Wireless Headphones', sales: 450 },
  { name: 'USB Cable', sales: 380 },
  { name: 'Phone Case', sales: 320 },
  { name: 'Laptop Stand', sales: 280 },
];

const categoryData = [
  { name: 'Electronics', value: 45 },
  { name: 'Accessories', value: 30 },
  { name: 'Office', value: 15 },
  { name: 'Others', value: 10 },
];

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'];

export default function Analytics() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 lg:ml-64">
        <Header />
        <main className="p-4 md:p-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
            <p className="text-gray-600">Track your business performance</p>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 my-6">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <p className="text-gray-600 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">$18,090</p>
              <p className="text-green-600 text-sm mt-2">+12% from last month</p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <p className="text-gray-600 text-sm">Avg. Order Value</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">$156.50</p>
              <p className="text-green-600 text-sm mt-2">+5% from last month</p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <p className="text-gray-600 text-sm">Conversion Rate</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">3.2%</p>
              <p className="text-red-600 text-sm mt-2">-0.5% from last month</p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <p className="text-gray-600 text-sm">Customer Satisfaction</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">4.8/5</p>
              <p className="text-green-600 text-sm mt-2">Based on 245 reviews</p>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Sales Trend */}
            <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-bold mb-4">Sales Trend</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="sales" stroke="#3b82f6" name="Sales" />
                  <Line type="monotone" dataKey="revenue" stroke="#10b981" name="Revenue" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Category Distribution */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-bold mb-4">Sales by Category</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Orders and Top Products */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Orders Chart */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-bold mb-4">Orders by Month</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#8b5cf6" name="Orders" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Top Products */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <h3 className="text-lg font-bold mb-4">Top Products</h3>
              <div className="space-y-4">
                {topProducts.map((product, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${(product.sales / 450) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                    <p className="ml-4 font-semibold text-gray-900">{product.sales}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
