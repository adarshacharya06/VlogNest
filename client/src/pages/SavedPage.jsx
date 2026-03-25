import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import PostCard from '../components/PostCard';
import Skeleton from '../components/Skeleton';
import { FiBookmark } from 'react-icons/fi';

export default function SavedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSaved = async () => {
      try {
        const { data } = await api.get(`/api/users/${user.username}/saved`);
        setPosts(data.posts || []);
      } catch {
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchSaved();
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Skeleton type="grid" count={12} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-center gap-3 mb-8">
        <FiBookmark size={28} className="text-gray-500" />
        <h1 className="text-2xl font-bold">Saved</h1>
      </div>
      
      {posts.length === 0 ? (
        <div className="text-center py-24">
          <FiBookmark className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No saved posts</h3>
          <p className="text-gray-500 dark:text-gray-400">
            Save posts to see them collected here
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1">
          {posts.map(post => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}

