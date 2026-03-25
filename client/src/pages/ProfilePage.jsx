
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import FollowersModal from '../components/FollowersModal';
import { FiGrid, FiFilm, FiBookmark, FiSettings, FiLogOut } from 'react-icons/fi';
import PostModal from '../components/PostModal';

export default function ProfilePage() {
  const { username } = useParams();
  const { user: me, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [tab, setTab] = useState('posts');
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [selectedPost, setSelectedPost] = useState(null);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);

  const isOwn = me?.username === username;

  useEffect(() => {
    setLoading(true);
    api.get(`/users/${username}`)
      .then(({ data }) => {
        setProfile(data.user);
        setPosts(data.posts);
        setFollowerCount(data.followers?.length || 0);
        setFollowing(Boolean(me && data.user.following?.includes(me._id)));
      })
      .catch((err) => {
        console.log(err);
        toast.error('User not found');
      })
      .finally(() => setLoading(false));
  }, [username, me]);

  const handleFollow = async () => {
    try {
      const { data } = await api.put(`/follows/${profile._id}`);
      setFollowing(data.following);
      setFollowerCount(data.followerCount);
    } catch { toast.error('Failed'); }
  };

  const handleLogout = () => {
    if (confirm('Logout?')) {
      logout();
      toast.success('Logged out');
    }
  };

  const avatar = profile?.avatar || `https://ui-avatars.com/api/?name=${profile?.fullName}&background=random&size=200`;

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse">
      <div className="flex gap-16 mb-10">
        <div className="w-36 h-36 rounded-full bg-gray-200 dark:bg-gray-800" />
        <div className="flex-1 space-y-4 pt-4">
          <div className="h-6 w-48 bg-gray-200 dark:bg-gray-800 rounded" />
          <div className="h-4 w-64 bg-gray-200 dark:bg-gray-800 rounded" />
        </div>
      </div>
    </div>
  );

  if (!profile) return <div className="text-center py-20 text-gray-400">User not found</div>;

  const reels = posts.filter(p => p.isReel || p.type === 'reel');
  const displayPosts = tab === 'reels' ? reels : posts;

  return (
<div className="max-w-7xl mx-auto px-2 sm:px-4 py-6 lg:py-10">
      {/* Profile header */}
      <div className="flex flex-col sm:flex-row gap-10 mb-10 items-center sm:items-start">
        <div className="story-ring flex-shrink-0">
          <img src={avatar} className="w-36 h-36 rounded-full object-cover border-4 border-white dark:border-black" alt={profile.username} />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 mb-4">
            <h2 className="text-xl font-light">{profile.username}</h2>
            {isOwn ? (
              <div className="flex gap-2">
                <Link to="/accounts/edit" className="px-4 py-1.5 bg-gray-100 dark:bg-gray-800 text-sm font-semibold rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
                  Edit profile
                </Link>
                <button className="p-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700" title="Settings">
                  <FiSettings size={18} />
                </button>
                <button 
                  onClick={handleLogout}
                  className="p-1.5 bg-red-100 hover:bg-red-200 dark:bg-red-900/50 dark:hover:bg-red-800 rounded-lg text-red-600 dark:text-red-400 transition-colors" 
                  title="Logout"
                >
                  <FiLogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleFollow}
                  className={`px-5 py-1.5 text-sm font-semibold rounded-lg transition ${
                    following
                      ? 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
                      : 'bg-blue-500 hover:bg-blue-600 text-white'
                  }`}
                >
                  {following ? 'Following' : 'Follow'}
                </button>
                <button 
                  onClick={() => {
                    window.location.href = `/messages?user=${profile._id}`;
                    toast.success('Opening chat...');
                  }}
                  className="px-5 py-1.5 text-sm font-semibold rounded-lg bg-blue-500 hover:bg-blue-600 text-white"
                >
                  Message
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-center sm:justify-start gap-8 mb-4 text-sm">
            <span><strong>{posts.length}</strong> posts</span>
            <span className="cursor-pointer hover:underline text-blue-500" onClick={() => setShowFollowersModal(true)}><strong>{followerCount}</strong> followers</span>
            <span className="cursor-pointer hover:underline text-blue-500" onClick={() => setShowFollowingModal(true)}><strong>{profile.following?.length || 0}</strong> following</span>
          </div>

          <FollowersModal 
            isOpen={showFollowersModal} 
            onClose={() => setShowFollowersModal(false)}
            username={username}
            type="followers"
          />
          <FollowersModal 
            isOpen={showFollowingModal}
            onClose={() => setShowFollowingModal(false)}
            username={username}
            type="following"
          />

          <div>
            <p className="font-semibold text-sm">{profile.fullName}</p>
            {profile.bio && <p className="text-sm whitespace-pre-line mt-1">{profile.bio}</p>}
            {profile.youtubeUrl && (
              <a href={profile.youtubeUrl} target="_blank" rel="noreferrer" className="text-sm text-red-600 dark:text-red-400 font-semibold mt-1 block">
                📺 YouTube
              </a>
            )}
            {profile.website && (
              <a href={profile.website} target="_blank" rel="noreferrer" className="text-sm text-blue-800 dark:text-blue-400 font-semibold mt-1 block">
                🌐 Website
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-t border-gray-200 dark:border-gray-800">
        <div className="flex justify-center gap-10">
            {[
              { key: 'posts', icon: <FiGrid size={14} />, label: 'POSTS' },
              { key: 'reels', icon: <FiFilm size={14} />, label: 'REELS' },
              ...(isOwn ? [{ key: 'saved', icon: <FiBookmark size={14} />, label: 'SAVED' }] : []),
            ].map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 py-3 text-xs font-semibold tracking-widest border-t-2 transition -mt-px
                ${tab === t.key ? 'border-black dark:border-white' : 'border-transparent text-gray-400'}`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {displayPosts.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-lg font-semibold">No {tab} yet</p>
        </div>
      ) : (
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-1 sm:gap-2 md:gap-3 lg:gap-4 mt-2 px-2">
          {displayPosts.map(post => (
            <button
              key={post._id}
              onClick={() => setSelectedPost(post)}
              className="relative aspect-square bg-gray-100 dark:bg-gray-900 overflow-hidden group"
            >
              <img
                src={post.media?.[0]?.url}
                className="w-full h-full object-cover group-hover:opacity-80 transition"
                alt=""
              />
              <div className="absolute inset-0 flex items-center justify-center gap-4 opacity-0 group-hover:opacity-100 transition bg-black/30">
                <span className="text-white font-semibold text-sm">❤️ {post.likes?.length || 0}</span>
                <span className="text-white font-semibold text-sm">💬 {post.comments?.length || 0}</span>
              </div>
              {post.media?.length > 1 && (
                <div className="absolute top-2 right-2 text-white">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="white"><path d="M2 6a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6z"/><path d="M14 4h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-1"/></svg>
                </div>
              )}
              {post.isReel && (
                <div className="absolute top-2 right-2 text-white">🎬</div>
              )}
            </button>
          ))}
        </div>
      )}

      {selectedPost && (
        <PostModal post={selectedPost} onClose={() => setSelectedPost(null)} />
      )}
    </div>
  );
}

