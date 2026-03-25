import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import BudgetCard from '../components/BudgetCard';
import Skeleton from '../components/Skeleton';

export default function BudgetPostsPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadBudgetPosts(1);
  }, []);

  const loadBudgetPosts = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/budget-posts?page=${p}`);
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
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
          Budget Travel Plans
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">Real traveler budgets from the community</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading && page === 1 ? (
          [...Array(9)].map((_, i) => <Skeleton key={i} type="card" className="h-96" />)
        ) : posts.length === 0 ? (
          <div className="col-span-full text-center py-20 text-gray-400">
            <div className="w-24 h-24 bg-gray-200 dark:bg-gray-800 rounded-2xl mx-auto mb-6 animate-pulse" />
            <h3 className="text-2xl font-bold mb-2">No budget posts yet</h3>
            <p>Use the calculator to create your first budget post</p>
          </div>
        ) : (
          posts.map(post => <BudgetCard key={post._id} post={post} />)
        )}
      </div>

      {posts.length > 0 && (
        <div className="text-center mt-16">
          <button
            onClick={() => {
              const nextPage = page + 1;
              setPage(nextPage);
              loadBudgetPosts(nextPage);
            }}
            className="px-12 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-2xl text-lg shadow-lg hover:shadow-xl transition-all"
          >
            Load More Budgets
          </button>
        </div>
      )}
    </div>
  );
}

