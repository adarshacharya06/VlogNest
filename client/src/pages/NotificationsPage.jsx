import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'timeago.js';
import api from '../utils/api';

const typeIcon = { like: '❤️', comment: '💬', follow: '👤', mention: '@', reply: '↩️' };
const typeText = {
  like: 'liked your post.',
  comment: 'commented on your post.',
  follow: 'started following you.',
  mention: 'mentioned you in a comment.',
  reply: 'replied to your comment.',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/notifications')
      .then(({ data }) => {
        setNotifications(data);
        api.put('/notifications/read').catch(() => {});
      })
      .finally(() => setLoading(false));
  }, []);

  const avatar = (u) => u?.avatar || `https://ui-avatars.com/api/?name=${u?.username}&background=random`;

  if (loading) return (
    <div className="max-w-lg mx-auto px-4 py-8 space-y-4">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex items-center gap-4 animate-pulse">
          <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-800 rounded" />
            <div className="h-3 w-1/4 bg-gray-200 dark:bg-gray-800 rounded" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-xl font-bold mb-6">Notifications</h1>
      {notifications.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-4xl mb-3">🔔</p>
          <p className="font-semibold">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-1">
          {notifications.map(n => (
            <div key={n._id} className={`flex items-center gap-3 p-3 rounded-xl transition ${!n.isRead ? 'bg-blue-50 dark:bg-blue-950/20' : 'hover:bg-gray-50 dark:hover:bg-gray-900'}`}>
              <div className="relative flex-shrink-0">
                <Link to={`/${n.sender?.username}`}>
                  <img src={avatar(n.sender)} className="w-12 h-12 rounded-full object-cover" alt="" />
                </Link>
                <span className="absolute -bottom-0.5 -right-0.5 text-sm">{typeIcon[n.type]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm">
                  <Link to={`/${n.sender?.username}`} className="font-semibold">{n.sender?.username}</Link>
                  {' '}{typeText[n.type]}
                  {' '}<span className="text-gray-400">{format(n.createdAt)}</span>
                </p>
              </div>
              {n.post?.media?.[0]?.url && (
                <img src={n.post.media[0].url} className="w-12 h-12 object-cover rounded-lg flex-shrink-0" alt="" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
