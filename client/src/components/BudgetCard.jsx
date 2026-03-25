import { Link } from 'react-router-dom';
import { FiMapPin, FiDollarSign, FiClock } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function BudgetCard({ post }) {
  const { user } = useAuth();
  const isOwn = post.author._id === user?._id;
  const total = post.totalBudget;

  return (
    <Link to={`/budget-posts/${post._id}`} className="group">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 hover:shadow-xl transition-all hover:-translate-y-1">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <img 
            src={post.author.avatar} 
            className="w-12 h-12 rounded-full object-cover"
            alt={post.author.username}
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm truncate group-hover:text-blue-500 transition">{post.author.username}</h3>
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
              <FiMapPin size={12} />
              <span>{post.location}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <h2 className="font-bold text-lg mb-3 line-clamp-2 leading-tight">{post.title}</h2>
        
        {/* Stats */}
        <div className="flex items-center gap-4 text-sm mb-4">
          <div className="flex items-center gap-1 text-green-600 font-semibold">
            <FiDollarSign size={14} />
            {post.currency} {total.toLocaleString()}
          </div>
          <div className="flex items-center gap-1 text-gray-500">
            <FiClock size={14} />
            {post.duration}
          </div>
          <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-1 rounded-full font-medium">
            {post.travelType}
          </span>
        </div>

        {/* Items preview */}
        <div className="space-y-1 mb-4">
          {post.items.slice(0, 3).map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">{item.label}</span>
              <span className="font-semibold">{post.currency} {item.amount.toLocaleString()}</span>
            </div>
          ))}
          {post.items.length > 3 && (
            <div className="text-xs text-gray-500">+{post.items.length - 3} more</div>
          )}
        </div>

        {/* Action bar */}
        <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
          <button className="flex-1 py-2 px-3 text-sm font-semibold rounded-xl bg-blue-500 hover:bg-blue-600 text-white transition">
            View Budget
          </button>
          {post.likes?.includes(user?._id) ? (
            <button className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
              ❤️
            </button>
          ) : (
            <button className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              ❤️
            </button>
          )}
          <span className="text-sm font-semibold text-gray-500 min-w-[24px] text-center">
            {post.likes?.length || 0}
          </span>
        </div>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl p-6 flex items-end pointer-events-none" />
      </div>
    </Link>
  );
}

