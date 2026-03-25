import { Link } from 'react-router-dom';
import { FiUsers, FiDollarSign, FiMapPin, FiCheckCircle } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function CollabCard({ post }) {
  const { user } = useAuth();
  const isOwn = post.author._id === user?._id;
  const hasApplied = post.applicants?.some(app => app.user._id === user?._id);
  const ICONS = {
    'travel_buddy': '👥',
    'brand_deal': '💰',
    'collab_video': '🎥',
    'shoutout': '📣'
  };

  return (
    <Link to={`/collab-posts/${post._id}`} className="group">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 hover:shadow-xl transition-all hover:-translate-y-1 h-full flex flex-col">
        {/* Header */}
        <div className="flex items-start gap-3 mb-4">
          <img 
            src={post.author.avatar} 
            className="w-12 h-12 rounded-full object-cover"
            alt={post.author.username}
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-sm truncate group-hover:text-blue-500 transition">{post.author.username}</h3>
            {post.location && (
              <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                <FiMapPin size={12} />
                <span>{post.location}</span>
              </div>
            )}
          </div>
        </div>

        {/* Type badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-bold rounded-full mb-4">
          {ICONS[post.type]} {post.type.replace('_', ' ').toUpperCase()}
        </div>

        {/* Title */}
        <h2 className="font-bold text-lg mb-3 line-clamp-2 leading-tight">{post.title}</h2>

        {/* Description preview */}
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3 leading-relaxed">{post.description}</p>

        {/* Stats */}
        <div className="flex flex-wrap gap-4 text-xs mb-6">
          {post.compensation && (
            <div className="flex items-center gap-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 px-3 py-1 rounded-full font-medium">
              <FiDollarSign size={12} />
              Paid
            </div>
          )}
          {post.isOpen ? (
            <div className="flex items-center gap-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full font-medium">
              <FiCheckCircle size={12} />
              Open
            </div>
          ) : (
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 text-gray-600 px-3 py-1 rounded-full font-medium">
              Closed
            </div>
          )}
          <span className="text-gray-500">Applied: {post.applicants?.length || 0}</span>
        </div>

        {/* Action bar */}
        <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            {!isOwn && !hasApplied && post.isOpen ? (
              <button className="flex-1 py-2 px-4 text-sm font-semibold rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white transition shadow-sm">
                Apply Now
              </button>
            ) : hasApplied ? (
              <button disabled className="flex-1 py-2 px-4 text-sm font-semibold rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-not-allowed">
                Applied
              </button>
            ) : (
              <button disabled className="flex-1 py-2 px-4 text-sm font-semibold rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-500 cursor-not-allowed">
                Closed
              </button>
            )}
            <button className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition">
              ❤️
            </button>
            <span className="text-sm font-semibold text-gray-500 min-w-[24px] text-center">
              {post.likes?.length || 0}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

