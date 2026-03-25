import { useState, useEffect } from 'react';
import { FiSearch } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import PostModal from '../components/PostModal';

export default function ExplorePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.get('/posts/explore')
      .then(({ data }) => setPosts(data))
      .finally(() => setLoading(false));
  }, []); 

  const filteredPosts = posts.filter(post => 
    post.caption?.toLowerCase().includes(search.toLowerCase()) ||
    post.author?.username.toLowerCase().includes(search.toLowerCase()) ||
    post.author?.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredUsers = posts.reduce((acc, post) => {
    if (post.author.username.toLowerCase().includes(search.toLowerCase()) || post.author.fullName?.toLowerCase().includes(search.toLowerCase())) {
      acc[post.author._id] = post.author;
    }
    return acc;
  }, {});

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-8 grid grid-cols-3 gap-0.5">
      {[...Array(12)].map((_, i) => (
        <div key={i} className="aspect-square bg-gray-200 dark:bg-gray-800 animate-pulse" />
      ))}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="sticky top-20 z-10 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 mb-8 pb-4">
        <div className="relative max-w-md mx-auto">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            placeholder="Search public posts and users"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-sm"
          />
        </div>
      </div>
      <div className="space-y-6 mb-8">
        {Object.values(filteredUsers).map(user => (
          <div key={user._id} className="flex items-center gap-4 p-4 bg-white dark:bg-gray-900 rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <img src={user.avatar || `https://ui-avatars.com/api/?name=${user.username}`} className="w-12 h-12 rounded-full object-cover" alt="" />
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{user.username}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{user.fullName}</p>
            </div>
            <Link to={`/${user.username}`} className="text-blue-500 hover:text-blue-600 text-sm font-medium">View</Link>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-0.5">
        {filteredPosts.map((post, i) => {
          const isBig = i % 7 === 0;
          return (
            <button
              key={post._id}
              onClick={() => setSelected(post)}
              className={`relative bg-gray-100 dark:bg-gray-900 overflow-hidden group ${isBig ? 'col-span-2 row-span-2' : ''}`}
              style={{ aspectRatio: isBig ? 'auto' : '1', minHeight: isBig ? 0 : undefined, height: isBig ? '100%' : undefined }}
            >
              <div className={`w-full ${isBig ? 'aspect-square' : 'aspect-square'}`}>
                <img
                  src={post.media?.[0]?.url}
                  className="w-full h-full object-cover group-hover:opacity-80 transition duration-200"
                  alt=""
                />
              </div>
              <div className="absolute inset-0 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition bg-black/30">
                <span className="text-white font-bold">❤️ {post.likes?.length || 0}</span>
                <span className="text-white font-bold">💬 {post.comments?.length || 0}</span>
              </div>
              {post.isReel && (
                <div className="absolute top-2 right-2 text-white text-lg">🎬</div>
              )}
            </button>
          );
        })}
      </div>

      {selected && <PostModal post={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

