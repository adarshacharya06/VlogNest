import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FiX, FiHeart, FiMessageCircle, FiSend, FiBookmark, FiMoreHorizontal } from 'react-icons/fi';
import { FaHeart } from 'react-icons/fa';
import { format } from 'timeago.js';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

export default function PostModal({ post: initialPost, onClose }) {
  const { user } = useAuth();
  const [post, setPost] = useState(initialPost);
  const [comments, setComments] = useState([]);
  const [liked, setLiked] = useState(initialPost.likes?.includes(user?._id));
  const [likeCount, setLikeCount] = useState(initialPost.likes?.length || 0);
  const [comment, setComment] = useState('');
  const [mediaIdx, setMediaIdx] = useState(0);
  const commentRef = useRef(null);

  useEffect(() => {
    api.get(`/comments/${initialPost._id}`)
      .then(({ data }) => setComments(data))
      .catch(() => {});
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [initialPost._id]);

  const handleLike = async () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    try { await api.put(`/posts/${post._id}/like`); } catch {}
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const { data } = await api.post(`/comments/${post._id}`, { text: comment });
      setComments(prev => [data, ...prev]);
      setComment('');
    } catch {}
  };

  const avatar = (u) => u?.avatar || `https://ui-avatars.com/api/?name=${u?.fullName || u?.username}&background=random`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="bg-white dark:bg-black rounded-xl overflow-hidden flex flex-col lg:flex-row w-full max-w-6xl max-h-[95vh] lg:max-h-[90vh]" onClick={e => e.stopPropagation()}>
        {/* Media */}
        <div className="relative bg-black flex-1 flex items-center justify-center min-w-0">
          {post.media?.[mediaIdx]?.type === 'video' ? (
            <video src={post.media[mediaIdx].url} className="max-h-[90vh] w-full object-contain" controls autoPlay />
          ) : (
            <img src={post.media?.[mediaIdx]?.url} className="max-h-[90vh] w-full object-contain" alt="" />
          )}
          {post.media?.length > 1 && (
            <>
              {mediaIdx > 0 && (
                <button onClick={() => setMediaIdx(i => i - 1)} className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 text-black">‹</button>
              )}
              {mediaIdx < post.media.length - 1 && (
                <button onClick={() => setMediaIdx(i => i + 1)} className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 text-black">›</button>
              )}
            </>
          )}
        </div>

        {/* Right panel */}
        <div className="w-full lg:w-[380px] flex-shrink-0 min-w-0 flex flex-col border-l border-gray-200 dark:border-gray-800 lg:border-l-0">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
            <Link to={`/${post.author?.username}`} onClick={onClose} className="flex items-center gap-3">
              <img src={avatar(post.author)} className="w-9 h-9 rounded-full object-cover" alt="" />
              <span className="font-semibold text-sm">{post.author?.username}</span>
            </Link>
            <button onClick={onClose} className="hover:text-gray-400"><FiX size={20} /></button>
          </div>

          {/* Comments */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
            {post.caption && (
              <div className="flex gap-3">
                <img src={avatar(post.author)} className="w-9 h-9 rounded-full object-cover flex-shrink-0" alt="" />
                <div>
                  <p className="text-sm">
                    <span className="font-semibold mr-1">{post.author?.username}</span>
                    {post.caption}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">{format(post.createdAt)}</p>
                </div>
              </div>
            )}
            {comments.map(c => (
              <div key={c._id} className="flex gap-3">
                <img src={avatar(c.author)} className="w-9 h-9 rounded-full object-cover flex-shrink-0" alt="" />
                <div>
                  <p className="text-sm">
                    <span className="font-semibold mr-1">{c.author?.username}</span>
                    {c.text}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">{format(c.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="border-t border-gray-200 dark:border-gray-800 px-4 pt-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex gap-4">
                <button onClick={handleLike} className="transition-transform active:scale-125">
                  {liked ? <FaHeart size={24} className="text-red-500" /> : <FiHeart size={24} />}
                </button>
                <button onClick={() => commentRef.current?.focus()}><FiMessageCircle size={24} /></button>
                <button><FiSend size={24} /></button>
              </div>
              <button><FiBookmark size={24} /></button>
            </div>
            {likeCount > 0 && (
              <p className="font-semibold text-sm mb-2">{likeCount.toLocaleString()} likes</p>
            )}
          </div>

          {/* Comment input */}
          <form onSubmit={handleComment} className="flex items-center px-4 py-3 border-t border-gray-200 dark:border-gray-800 gap-3">
            <input
              ref={commentRef}
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 text-sm bg-transparent outline-none placeholder-gray-400"
            />
            {comment && (
              <button type="submit" className="text-blue-500 font-semibold text-sm">Post</button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
