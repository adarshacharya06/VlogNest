import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { FiFilter, FiMapPin } from 'react-icons/fi';
import CollabCard from '../components/CollabCard';
import Skeleton from '../components/Skeleton';

export default function CollabsPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const filters = [
    { key: 'all', label: 'All Collabs' },
    { key: 'travel_buddy', label: 'Travel Buddy' },
    { key: 'brand_deal', label: 'Brand Deal' },
    { key: 'collab_video', label: 'Video Collab' },
    { key: 'shoutout', label: 'Shoutout' }
  ];

  useEffect(() => {
    loadCollabs(1);
  }, [filter]);

  const loadCollabs = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/collab-posts?page=${p}&type=${filter}`);
      if (p === 1) setPosts(data);
      else setPosts(prev => [...prev, ...data]);
    } catch {}
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
            Collab Opportunities
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mt-2">Find travel buddies, brand deals & more</p>
        </div>
        <div className="flex items-center gap-2 p-2 bg-gray-100 dark:bg-gray-800 rounded-xl">
          <FiFilter size={18} />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-transparent text-sm font-semibold outline-none px-2 py-1"
          >
            {filters.map(f => (
              <option key={f.key} value={f.key}>{f.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          [...Array(9)].map((_, i) => <Skeleton key={i} type="card" className="h-80" />)
        ) : posts.length === 0 ? (
          <div className="col-span-full text-center py-20 text-gray-400">
            <FiMapPin className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <h3 className="text-2xl font-bold mb-2">No collabs found</h3>
            <p>Try different filter or create your own collab post</p>
          </div>
        ) : (
          posts.map(post => (
            <CollabCard key={post._id} post={post} />
          ))
        )}
      </div>

      {posts.length > 0 && (
        <div className="text-center mt-12">
          <button
            onClick={() => {
              const nextPage = page + 1;
              setPage(nextPage);
              loadCollabs(nextPage);
            }}
            className="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl transition"
            disabled={loading}
          >
            Load More Collabs
          </button>
        </div>
      )}
    </div>
  );
}

