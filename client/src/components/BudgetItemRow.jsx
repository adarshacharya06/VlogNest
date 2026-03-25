import { FiTrash2 } from 'react-icons/fi';

export default function BudgetItemRow({ item, index, onUpdate, onDelete, currency }) {
  return (
    <div className="flex gap-4 items-end p-4 bg-gray-50 dark:bg-gray-800 rounded-xl group hover:bg-gray-100 dark:hover:bg-gray-700">
      <div className="flex-1 space-y-2">
        <div className="flex gap-2">
          <input
            value={item.category}
            onChange={(e) => onUpdate(index, 'category', e.target.value)}
            placeholder="Category"
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-sm focus:outline-none focus:border-blue-500"
          />
          <input
            value={item.label}
            onChange={(e) => onUpdate(index, 'label', e.target.value)}
            placeholder="Label"
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-1">
            <span className="text-sm font-medium">$</span>
            <input
              type="number"
              value={item.amount}
              onChange={(e) => onUpdate(index, 'amount', e.target.value)}
              placeholder="0"
              className="w-24 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          <input
            value={item.notes}
            onChange={(e) => onUpdate(index, 'notes', e.target.value)}
            placeholder="Notes (optional)"
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>
      <button
        onClick={() => onDelete(index)}
        className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition opacity-0 group-hover:opacity-100"
        title="Delete item"
      >
        <FiTrash2 size={16} />
      </button>
    </div>
  );
}

