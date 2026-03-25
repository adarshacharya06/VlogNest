import { useState, useEffect } from 'react';
import api from '../utils/api';
import PostCard from '../components/PostCard';
import SuggestedUsers from '../components/SuggestedUsers';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

import StoryBar from '../components/StoryBar';

export default function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  const fetchFeed = async (p = 1) => {
    try {
      setLoading(true);
      const { data } = await api.get(`/posts/feed?page=${p}`);
      if (p === 1) setPosts(data);
      else setPosts(prev => [...prev, ...data]);
      if (data.length < 10) setHasMore(false);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchFeed(1); }, []);

  return (
      <div className="flex justify-center gap-4 lg:gap-8 px-4 py-8">
        {/* Feed */}
        <div className="w-full max-w-[500px] lg:max-w-none">


<StoryBar />
        {loading && page === 1 ? (
          <div className="space-y-6 pt-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gray-200 dark:bg-gray-800 rounded-full" />
                  <div className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded" />
                </div>
                <div className="w-full aspect-square bg-gray-200 dark:bg-gray-800 rounded-xl" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <p className="text-xl font-semibold mb-2">No posts yet</p>
            <p className="text-sm">Follow people to see their posts here</p>
          </div>
        ) : (
          <>
            {posts.map(post => (
              <PostCard key={post._id} post={post} onUpdate={(updated) =>
                setPosts(prev => prev.map(p => p._id === updated._id ? updated : p))
              } />
            ))}
            {hasMore && (
              <button
                onClick={() => { const next = page + 1; setPage(next); fetchFeed(next); }}
                className="w-full py-4 text-sm text-blue-500 font-semibold"
              >
                {loading ? 'Loading...' : 'Load more'}
              </button>
            )}
          </>
        )}
      </div>


      {/* Sidebar */}
      <div className="w-full lg:w-[350px] pt-4 sticky top-8 self-start lg:block hidden">

        <div className="flex items-center gap-4 mb-6">
          <Link to={`/${user?.username}`}>
            <img
              src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.fullName}&background=random`}
              className="w-14 h-14 rounded-full object-cover"
              alt={user?.username}
            />
          </Link>
          <div>
            <Link to={`/${user?.username}`} className="font-semibold text-sm">{user?.username}</Link>
            <p className="text-sm text-gray-500">{user?.fullName}</p>
          </div>
        </div>
        <SuggestedUsers />
      </div>
    </div>
  );
}
