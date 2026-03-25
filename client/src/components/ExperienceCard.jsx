import { Link } from 'react-router-dom';
import { FiMapPin, FiUsers, FiTag } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function ExperienceCard({ post }) {
  const { user } = useAuth();
  const isOwn = post.author._id === user?._id;

  return (
    <Link to={`/experience-posts/${post._id}`} className="group">
      <article className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden hover:shadow-xl transition-all hover:-translate-y-1">
        {/* Image */}
        <div className="aspect-[4/3] relative overflow-hidden">
          {post.photos?.[0] && (
            <img
              src={post.photos[0].url}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              alt={post.title}
            />
          )}
          <div className="absolute top-3 right-3">
            <span className="bg-black/70 text-white px-2 py-1 rounded-full text-xs font-bold">
              {post.photos?.length || 0} photos
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="flex items-start gap-3 mb-4">
            <img 
              src={post.author.avatar} 
              className="w-10 h-10 rounded-full object-cover flex-shrink-0"
              alt={post.author.username}
            />
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm truncate group-hover:text-blue-500 transition">{post.author.username}</h3>
              <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                <FiMapPin size={12} />
                <span>{post.location}, {post.country}</span>
              </div>
            </div>
          </div>

          <h2 className="font-bold text-lg mb-2 line-clamp-2 leading-tight">{post.title}</h2>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-3 leading-relaxed">{post.description}</p>

          {/* Stats */}
          <div className="flex items-center gap-4 text-xs mb-4">
            <div className="flex items-center gap-1 px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full font-medium">
              <FiUsers size={12} />
              {post.travelType}
            </div>
            <div className="flex items-center gap-1 text-gray-500">
              ⏱️ {post.duration}
            </div>
            <div className="flex items-center gap-1 text-gray-500">
              👀 {post.views?.toLocaleString() || 0}
            </div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags?.slice(0, 3).map((tag, i) => (
              <span key={i} className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-full">
                #{tag}
              </span>
            ))}
          </div>

          {/* Action bar */}
          <div className="flex items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
            <button className="flex-1 py-2 px-4 text-sm font-semibold rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white transition shadow-sm">
              Read Experience
            </button>
            {post.likes?.includes(user?._id) ? (
              <button className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition">
                ❤️
              </button>
            ) : (
              <button className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition">
                ❤️
              </button>
            )}
            <span className="text-sm font-semibold text-gray-500 min-w-[24px] text-center">
              {post.likes?.length || 0}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

