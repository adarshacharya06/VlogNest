import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiMessageCircle, FiSend, FiMoreHorizontal } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import { format } from 'timeago.js';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

function ReelItem({ reel }) {
  const { user } = useAuth();
  const [liked, setLiked] = useState(reel.likes?.includes(user?._id));
  const [likeCount, setLikeCount] = useState(reel.likes?.length || 0);
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef(null);

  const handleLike = async () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    try { await api.put(`/posts/${reel._id}/like`); } catch {}
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (playing) videoRef.current.pause();
      else videoRef.current.play();
      setPlaying(!playing);
    }
  };

  const avatar = (u) => u?.avatar || `https://ui-avatars.com/api/?name=${u?.fullName || u?.username}&background=random`;

  return (
    <div className="relative h-screen flex items-center justify-center bg-black snap-start snap-always">
      <div className="relative h-full max-w-sm w-full mx-auto">
        <video
          ref={videoRef}
          src={reel.media?.[0]?.url}
          className="absolute inset-0 w-full h-full object-cover"
          loop
          playsInline
          onClick={togglePlay}
        />

        {/* Overlay */}
        <div className="absolute inset-0 flex">
          {/* Left: Info */}
          <div className="absolute bottom-0 left-0 right-16 p-4 bg-gradient-to-t from-black/70 via-transparent to-transparent">
            <Link to={`/${reel.author?.username}`} className="flex items-center gap-2 mb-3">
              <img src={avatar(reel.author)} className="w-10 h-10 rounded-full border-2 border-white object-cover" alt="" />
              <span className="text-white font-semibold text-sm">{reel.author?.username}</span>
              <span className="text-white/60 text-sm">· {format(reel.createdAt)}</span>
            </Link>
            {reel.caption && (
              <p className="text-white text-sm mb-2 line-clamp-3">{reel.caption}</p>
            )}
            {reel.tags?.length > 0 && (
              <p className="text-blue-300 text-xs">{reel.tags.map(t => `#${t}`).join(' ')}</p>
            )}
          </div>

          {/* Right: Actions */}
          <div className="absolute right-3 bottom-24 flex flex-col items-center gap-6">
            <button onClick={handleLike} className="flex flex-col items-center gap-1">
              {liked
                ? <FaHeart size={28} className="text-red-500" />
                : <FiHeart size={28} className="text-white" />
              }
              <span className="text-white text-xs font-semibold">{likeCount}</span>
            </button>
            <button className="flex flex-col items-center gap-1">
              <FiMessageCircle size={28} className="text-white" />
              <span className="text-white text-xs font-semibold">{reel.comments?.length || 0}</span>
            </button>
            <button>
              <FiSend size={28} className="text-white" />
            </button>
            <button>
              <FiMoreHorizontal size={28} className="text-white" />
            </button>
          </div>
        </div>

        {!playing && (
          <div className="absolute inset-0 flex items-center justify-center" onClick={togglePlay}>
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <div className="w-0 h-0 border-t-[12px] border-b-[12px] border-l-[20px] border-t-transparent border-b-transparent border-l-white ml-1" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ReelsPage() {
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/posts/reels')
      .then(({ data }) => setReels(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-black">
      <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!reels.length) return (
    <div className="h-screen flex items-center justify-center bg-black text-white text-center">
      <div>
        <p className="text-4xl mb-3">🎬</p>
        <p className="text-lg font-semibold">No reels yet</p>
        <p className="text-gray-400 text-sm mt-1">Create your first reel!</p>
      </div>
    </div>
  );

  return (
    <div className="h-screen overflow-y-scroll snap-y snap-mandatory bg-black">
      {reels.map(reel => (
        <ReelItem key={reel._id} reel={reel} />
      ))}
    </div>
  );
}
