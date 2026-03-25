import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiHeart, FiMessageCircle, FiSend, FiBookmark, FiMoreHorizontal } from 'react-icons/fi';
import { FaHeart, FaBookmark } from 'react-icons/fa';
import { format } from 'timeago.js';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function PostCard({ post, onUpdate }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(post.likes?.includes(user?._id));
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [saved, setSaved] = useState(false);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(post.comments || []);
  const [mediaIdx, setMediaIdx] = useState(0);

  const getPostUrl = (id, isBudget) => isBudget ? `/budget-posts/${id}` : `/p/${id}`;

  const handleLike = async () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    try {
      const endpoint = post.totalBudget ? `/budget-posts/${post._id}/like` : `/posts/${post._id}/like`;
      await api.put(endpoint);
    } catch {
      setLiked(liked);
      setLikeCount(likeCount);
    }
  };

  const handleSave = async () => {
    setSaved(!saved);
    try { 
      const endpoint = post.totalBudget ? `/budget-posts/${post._id}/save` : `/posts/${post._id}/save`;
      await api.put(endpoint); 
    } catch { setSaved(saved); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const endpoint = post.totalBudget ? `/budget-posts/${post._id}/comment` : `/posts/${post._id}`;
      const { data } = await api.post(`/comments/${post._id}`, { text: comment });
      setComments(prev => [data, ...prev]);
      setComment('');
    } catch {}
  };

  const deleteComment = async (commentId) => {
    if (confirm('Delete comment?')) {
      try {
        await api.delete(`/comments/${commentId}`);
        setComments(prev => prev.filter(c => c._id !== commentId));
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const avatar = (u) => u?.avatar || `https://ui-avatars.com/api/?name=${u?.fullName || u?.username}&background=random`;

  return (
    <div className="mb-6 border border-gray-300 dark:border-gray-700 rounded-xl overflow-hidden bg-gray-50 dark:bg-gray-900 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center justify-between w-full">
          <Link to={`/${post.author?.username}`} className="flex items-center gap-3">
            <div className="story-ring">
              <img src={avatar(post.author)} className="w-9 h-9 rounded-full object-cover border-2 border-white dark:border-black" alt="" />
            </div>
            <div>
              <span className="font-semibold text-sm">{post.author?.username}</span>
              {post.location && <p className="text-xs text-gray-500">{post.location}</p>}
            </div>
          </Link>
          {user?._id === post.author?._id && (
            <div className="flex gap-1">
              <button 
                onClick={async () => {
                  if (confirm('Delete post?')) {
                    const endpoint = post.totalBudget ? `/budget-posts/${post._id}` : `/posts/${post._id}`;
                    await api.delete(endpoint);
                    onUpdate && onUpdate();
                  }
                }}
                className="p-1 text-red-500 hover:bg-red-100 rounded"
                title="Delete post"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9zM4 5a1 1 0 011-1h9.586l-1.707 9.707A1 1 0 0013.414 15H8.586a1 1 0 00-.828.586L5.793 18H4a1 1 0 01-1-1V5z" clipRule="evenodd" />
                </svg>
              </button>
              <button className="p-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-900 rounded">
                <FiMoreHorizontal size={20} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Media Preview */}
      <div className="relative h-[40vh] sm:h-[50vh] lg:h-72 cursor-pointer group" onClick={() => navigate(getPostUrl(post._id, post.totalBudget))} >

        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/95 via-transparent to-transparent" />
        {post.media && post.media.length > 0 ? (
          post.media[0].type === 'video' ? (
            <video src={post.media[0].url} className="w-full h-full object-cover" controls />
          ) : (
            <img src={post.media[0].url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" alt="" />
          )
        ) : post.totalBudget ? (
          <div className="w-full h-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center text-white p-4 relative">
            <div className="text-2xl font-bold z-10 relative">💰</div>
            <div className="z-10 relative">{post.currency} {post.totalBudget}</div>
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/95 to-transparent" />
          </div>
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white relative">
            <div className="text-3xl z-10 relative">✈️</div>
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/95 to-transparent" />
          </div>
        )}
        {/* Overlay text */}
        <div className="absolute bottom-4 left-4 right-4 text-white z-20">
          <p className="font-semibold text-sm mb-1 line-clamp-2">{post.caption}</p>
          <div className="flex items-center gap-2 text-xs opacity-90">
            <span>{post.author?.username}</span>
            <span>•</span>
            <span>{format(post.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 pt-3 pb-1">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4">
            <button onClick={handleLike} className="transition-transform active:scale-125">
              {liked
                ? <FaHeart size={24} className="text-red-500" />
                : <FiHeart size={24} className="hover:text-gray-400" />
              }
            </button>
            <button onClick={() => navigate(`/p/${post._id}`)} className="hover:text-gray-400">
              <FiMessageCircle size={24} />
            </button>
            <button className="hover:text-gray-400"><FiSend size={24} /></button>
          </div>
          <button onClick={handleSave}>
            {saved ? <FaBookmark size={22} /> : <FiBookmark size={22} className="hover:text-gray-400" />}
          </button>
        </div>

        {likeCount > 0 && (
          <p className="font-semibold text-sm mb-1">{likeCount.toLocaleString()} {likeCount === 1 ? 'like' : 'likes'}</p>
        )}

        <p className="text-sm mb-1">
          <Link to={`/${post.author?.username}`} className="font-semibold mr-1">{post.author?.username}</Link>
          {post.caption?.slice(0, 100) + '...'}
          {post.budget && (
            <span className="ml-2 text-xs bg-green-100 dark:bg-green-900 px-2 py-1 rounded-full">
              💰 {post.currency || '$'}{post.budget.totalBudget?.toLocaleString()}
            </span>
          )}
          {post.experience && post.experience.location && (
            <span className="ml-1 text-xs bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded-full">
              {post.experience.location}
            </span>
          )}
          {post.youtubeUrl && (
            <span className="ml-1 text-xs bg-red-100 dark:bg-red-900 px-2 py-1 rounded-full">
              🎥 YT
            </span>
          )}
        </p>

        {comments.length > 0 && (
          <button onClick={() => navigate(`/p/${post._id}`)} className="text-sm text-gray-400 mb-1">
            View all {comments.length} comments
          </button>
        )}
        {comments.slice(0, 2).map(comment => (
          <p key={comment._id} className="text-sm mb-1">
            <span className="font-semibold mr-1">{comment.author?.username}</span>
            {comment.text}
            {(user?._id === comment.author?._id || user?._id === post.author?._id) && (
              <button 
                onClick={() => deleteComment(comment._id)}
                className="ml-2 text-xs text-red-500 hover:text-red-600"
              >
                Delete
              </button>
            )}
          </p>
        ))}

        <p className="text-xs text-gray-400 mt-1 mb-2 uppercase tracking-wide">{format(post.createdAt)}</p>
      </div>

      {/* Comment input */}
      <form onSubmit={handleComment} className="flex items-center px-4 py-3 border-t border-gray-100 dark:border-gray-800 gap-3">
        <input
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
  );
}

