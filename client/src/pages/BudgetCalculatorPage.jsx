import { useState } from 'react';
import api from '../utils/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

const CURRENCIES = ['USD', 'EUR', 'INR', 'GBP'];

export default function BudgetCalculatorPage() {
  const { user } = useAuth();
  const [items, setItems] = useState([
    { category: 'Accommodation', label: 'Hotel', amount: 200, notes: '' },
    { category: 'Food', label: 'Meals', amount: 150, notes: '' },
    { category: 'Transportation', label: 'Flights', amount: 500, notes: '' }
  ]);
  const [location, setLocation] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [duration, setDuration] = useState('');
  const [travelType, setTravelType] = useState('solo');
  const [tips, setTips] = useState('');
  const [saving, setSaving] = useState(false);

  const totalBudget = items.reduce((sum, item) => sum + item.amount, 0);

  const chartData = items.map(item => ({
    name: item.label,
    value: item.amount,
    fill: `hsl(${Math.random() * 360}, 70%, 50%)`
  }));

  const addItem = () => {
    setItems([...items, { category: 'New', label: '', amount: 0, notes: '' }]);
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = field === 'amount' ? parseFloat(value) || 0 : value;
    setItems(newItems);
  };

  const deleteItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const saveAsPost = async () => {
    setSaving(true);
    try {
await api.post('budget-posts', {
        title: `Budget Plan for ${location || 'Trip'}`,
        location,
        totalBudget,
        currency,
        duration,
        travelType,
        items,
        tips
      });
      toast.success('Budget post saved and shared!');
    } catch (err) {
      toast.error('Failed to save: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
          Budget Calculator
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">Plan your travel expenses like a pro</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        {/* Expenses Table */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Expenses</h2>
            <button
              onClick={addItem}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl transition"
            >
              <FiPlus size={18} />
              Add Expense
            </button>
          </div>

          <div className="space-y-4 mb-8">
            {items.map((item, index) => (
              <div key={index} className="flex gap-4 items-end p-4 bg-gray-50 dark:bg-gray-800 rounded-xl group hover:bg-gray-100 dark:hover:bg-gray-700">
                <div className="flex-1 space-y-2">
                  <div className="flex gap-2">
                    <input
                      value={item.category}
                      onChange={(e) => updateItem(index, 'category', e.target.value)}
                      placeholder="Category"
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-sm focus:outline-none focus:border-blue-500"
                    />
                    <input
                      value={item.label}
                      onChange={(e) => updateItem(index, 'label', e.target.value)}
                      placeholder="Label"
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      value={item.amount}
                      onChange={(e) => updateItem(index, 'amount', e.target.value)}
                      placeholder="Amount"
                      className="w-32 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-sm focus:outline-none focus:border-blue-500"
                    />
                    <span className="text-sm text-gray-500 self-center">{currency}</span>
                    <input
                      value={item.notes}
                      onChange={(e) => updateItem(index, 'notes', e.target.value)}
                      placeholder="Notes"
                      className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
                <button
                  onClick={() => deleteItem(index)}
                  className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition -mr-2"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          <div className="p-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl text-white">
            <div className="flex justify-between text-2xl font-bold">
              <span>Total Budget</span>
              <span>{totalBudget.toLocaleString()} {currency}</span>
            </div>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 shadow-lg">
          <h2 className="text-2xl font-bold mb-6 text-center">Expense Breakdown</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                nameKey="name"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Settings */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8">
        <h2 className="text-2xl font-bold mb-6">Post Settings</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold mb-2">Location</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:border-blue-500"
              placeholder="e.g. Bali, Indonesia"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Duration</label>
            <input
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:border-blue-500"
              placeholder="7 days"
            />
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4 mt-6">
          <div>
            <label className="block text-xs font-semibold mb-1 uppercase tracking-wide text-gray-500">Currency</label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-white dark:bg-gray-900"
            >
              {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1 uppercase tracking-wide text-gray-500">Travel Type</label>
            <select
              value={travelType}
              onChange={(e) => setTravelType(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:border-blue-500 bg-white dark:bg-gray-900"
            >
              <option value="solo">Solo</option>
              <option value="couple">Couple</option>
              <option value="family">Family</option>
              <option value="group">Group</option>
            </select>
          </div>
        </div>

        <div className="mt-8">
          <label className="block text-sm font-semibold mb-2">Tips (optional)</label>
          <textarea
            value={tips}
            onChange={(e) => setTips(e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:border-blue-500 resize-none"
            placeholder="Budget saving tips for travelers..."
          />
        </div>

        <button
          onClick={saveAsPost}
          disabled={saving || items.some(item => !item.label || item.amount <= 0)}
          className="w-full mt-8 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 rounded-2xl text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving...' : `Save as Budget Post (${totalBudget.toLocaleString()} ${currency})`}
        </button>
      </div>
    </div>
  );
}

