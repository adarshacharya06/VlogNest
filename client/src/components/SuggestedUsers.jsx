import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function SuggestedUsers() {
  const [users, setUsers] = useState([]);
  const [following, setFollowing] = useState({});

  useEffect(() => {
    api.get('/users/suggestions').then(({ data }) => setUsers(data)).catch(() => {});
  }, []);

  const handleFollow = async (userId) => {
    try {
      await api.put(`/follows/${userId}`);
      setFollowing(prev => ({ ...prev, [userId]: !prev[userId] }));
    } catch { toast.error('Failed'); }
  };

  if (!users.length) return null;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm font-semibold text-gray-500">Suggested for you</span>
        <button className="text-xs font-semibold hover:text-gray-400">See All</button>
      </div>
      <div className="space-y-3">
        {users.map(u => (
          <div key={u._id} className="flex items-center justify-between">
            <Link to={`/${u.username}`} className="flex items-center gap-3">
              <img
                src={u.avatar || `https://ui-avatars.com/api/?name=${u.fullName}&background=random`}
                className="w-9 h-9 rounded-full object-cover"
                alt={u.username}
              />
              <div>
                <p className="text-sm font-semibold">{u.username}</p>
                <p className="text-xs text-gray-400">{u.followers?.length || 0} followers</p>
              </div>
            </Link>
            <button
              onClick={() => handleFollow(u._id)}
              className={`text-xs font-semibold transition ${following[u._id] ? 'text-gray-500' : 'text-blue-500'}`}
            >
              {following[u._id] ? 'Following' : 'Follow'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
