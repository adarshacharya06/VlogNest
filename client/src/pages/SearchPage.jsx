import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import api from '../utils/api';
import PostModal from '../components/PostModal';

function debounce(fn, ms) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
}

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ users: [], posts: [] });
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState(null);

  const doSearch = useCallback(debounce(async (q) => {
    if (!q.trim()) { setResults({ users: [], posts: [] }); return; }
    setLoading(true);
    try {
      const { data } = await api.get(`/search?q=${encodeURIComponent(q)}`);
      setResults(data);
    } finally { setLoading(false); }
  }, 400), []);

  const handleChange = (e) => {
    setQuery(e.target.value);
    doSearch(e.target.value);
  };

  const avatar = (u) => u?.avatar || `https://ui-avatars.com/api/?name=${u?.fullName}&background=random`;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Search bar */}
      <div className="relative mb-8">
        <FiSearch size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          value={query}
          onChange={handleChange}
          placeholder="Search users or posts..."
          className="w-full bg-gray-100 dark:bg-gray-900 rounded-xl pl-11 pr-4 py-3 text-sm outline-none focus:ring-2 ring-gray-300 dark:ring-gray-700"
          autoFocus
        />
        {loading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      {/* Users */}
      {results.users.length > 0 && (
        <div className="mb-8">
          <h3 className="text-sm font-semibold text-gray-500 mb-4 uppercase tracking-wider">People</h3>
          <div className="space-y-4">
            {results.users.map(u => (
              <Link key={u._id} to={`/${u.username}`} className="flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-900 p-2 rounded-xl transition">
                <img src={avatar(u)} className="w-12 h-12 rounded-full object-cover" alt="" />
                <div>
                  <div className="flex items-center gap-1">
                    <p className="font-semibold text-sm">{u.username}</p>
                    {u.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                  </div>
                  <p className="text-sm text-gray-400">{u.fullName}</p>
                  <p className="text-xs text-gray-400">{u.followers?.length || 0} followers</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Posts */}
      {results.posts.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 mb-4 uppercase tracking-wider">Posts</h3>
          <div className="grid grid-cols-3 gap-0.5">
            {results.posts.map(post => (
              <button
                key={post._id}
                onClick={() => setSelected(post)}
                className="relative aspect-square bg-gray-100 dark:bg-gray-900 overflow-hidden group"
              >
                <img src={post.media?.[0]?.url} className="w-full h-full object-cover group-hover:opacity-80 transition" alt="" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition bg-black/30">
                  <span className="text-white font-bold text-sm">❤️ {post.likes?.length || 0}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {query && !loading && results.users.length === 0 && results.posts.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <FiSearch size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-semibold">No results for "{query}"</p>
        </div>
      )}

      {!query && (
        <div className="text-center py-16 text-gray-400">
          <FiSearch size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-semibold">Search for people or posts</p>
        </div>
      )}

      {selected && <PostModal post={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
