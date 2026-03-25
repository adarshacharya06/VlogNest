import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Skeleton from './Skeleton';
import { FiX, FiSearch, FiUserPlus, FiUserCheck, FiMessageCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function FollowersModal({ isOpen, onClose, username, type = 'followers' }) {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      api.get(`/users/${username}/${type}`)
        .then(({ data }) => setList(data))
        .catch(() => toast.error('Failed to load list'))
        .finally(() => setLoading(false));
    }
  }, [isOpen, username, type]);

  const filteredList = list.filter(u => 
    u.username?.toLowerCase().includes(search.toLowerCase()) || 
    u.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  const handleFollow = async (targetId, currentFollowing) => {
    try {
      const { data } = await api.put(`/follows/${targetId}`);
      setList(prev => prev.map(u => u._id === targetId 
        ? { ...u, isFollowing: data.following }
        : u
      ));
      toast.success(currentFollowing ? 'Unfollowed' : 'Followed');
    } catch {
      toast.error('Follow failed');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-black rounded-2xl max-w-md w-full max-h-[85vh] overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-lg font-bold">
            {type === 'followers' ? 'Followers' : 'Following'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors">
            <FiX size={20} className="text-gray-600 dark:text-gray-300" />
          </button>
        </div>

        <div className="p-4 border-b border-gray-200 dark:border-gray-800 sticky top-0 bg-white dark:bg-black z-10">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              placeholder={`Search ${type}...`}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm"
            />
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          {loading ? (
            <div className="p-4">
              <Skeleton type="user" count={6} />
            </div>
          ) : filteredList.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FiSearch className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm font-medium">No {type} match search</p>
            </div>
          ) : (
            filteredList.map(person => (
              <Link 
                key={person._id}
                to={`/${person.username}`}
                className="block p-4 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors border-b border-gray-100 dark:border-gray-800 last:border-b-0"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <img 
                      src={person.avatar || `https://ui-avatars.com/api/?name=${person.username}&size=128`}
                      className="w-12 h-12 rounded-full object-cover flex-shrink-0 ring-2 ring-gray-100 dark:ring-gray-800"
                      alt={person.username}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm truncate">{person.username}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{person.fullName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                    <Link
                      to={`/messages/${person.username}`}
                      className="p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors text-blue-600 hover:text-blue-700 dark:text-blue-400"
                      title="Message"
                    >
                      <FiMessageCircle size={18} />
                    </Link>
                    {user && person._id !== user._id && (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleFollow(person._id, person.isFollowing);
                        }}
                        className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1 ${
                          person.isFollowing
                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                            : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-sm'
                        }`}
                      >
                        {person.isFollowing ? (
                          <>
                            <FiUserCheck size={14} />
                            Following
                          </>
                        ) : (
                          <>
                            <FiUserPlus size={14} />
                            Follow
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
