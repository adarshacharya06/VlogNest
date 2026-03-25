import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import ExperienceCard from '../components/ExperienceCard';
import Skeleton from '../components/Skeleton';

export default function ExperiencePostsPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadExperiencePosts(1);
  }, []);

  const loadExperiencePosts = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/experience-posts?page=${p}`);
      if (p === 1) setPosts(data);
      else setPosts(prev => [...prev, ...data]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-emerald-500 to-teal-600 bg-clip-text text-transparent">
          Travel Experiences
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">Real stories from fellow travelers</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading && page === 1 ? (
          [...Array(9)].map((_, i) => <Skeleton key={i} type="card" className="h-96" />)
        ) : posts.length === 0 ? (
          <div className="col-span-full text-center py-20 text-gray-400">
            <div className="w-24 h-24 bg-gray-200 dark:bg-gray-800 rounded-2xl mx-auto mb-6 animate-pulse" />
            <h3 className="text-2xl font-bold mb-2">No experience posts yet</h3>
            <p>Share your first travel story</p>
          </div>
        ) : (
          posts.map(post => <ExperienceCard key={post._id} post={post} />)
        )}
      </div>

      {posts.length > 0 && (
        <div className="text-center mt-16">
          <button
            onClick={() => {
              const nextPage = page + 1;
              setPage(nextPage);
              loadExperiencePosts(nextPage);
            }}
            className="px-12 py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold rounded-2xl text-lg shadow-lg hover:shadow-xl transition-all"
          >
            Load More Stories
          </button>
        </div>
      )}
    </div>
  );
}

