import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { FiHeart, FiMessageCircle, FiShare2, FiUsers, FiMapPin } from 'react-icons/fi';
import Skeleton from '../components/Skeleton';

export default function ExperiencePostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    api.get(`/experience-posts/${id}`)
      .then(({ data }) => setPost(data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton type="post-detail" />;

  if (!post) return <div className="max-w-4xl mx-auto py-12 text-center text-gray-500">Post not found</div>;

  const isLiked = post.likes.includes(user?._id);

  const handleLike = async () => {
    const { data } = await api.post(`/experience-posts/${id}/like`);
    setPost(prev => ({ ...prev, likes: data.likeCount }));
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const { data } = await api.post(`/experience-posts/${id}/comment`, { text: newComment });
    setPost(prev => ({ ...prev, comments: [...prev.comments, data] }));
    setNewComment('');
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Post header */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl mb-8">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <img src={post.author.avatar} className="w-12 h-12 rounded-full" alt="" />
            <div>
              <h1 className="font-bold text-xl">{post.title}</h1>
              <p className="text-sm text-gray-500">{post.author.username}</p>
            </div>
          </div>
        </div>

        {/* Photos carousel */}
        <div className="aspect-[16/9] md:aspect-[4/3] relative overflow-hidden">
          <div className="flex h-full">
            {post.photos.map((photo, i) => (
              <img
                key={photo._id || i}
                src={photo.url}
                className="w-full h-full object-cover flex-shrink-0"
                alt=""
              />
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Location & stats */}
          <div className="flex flex-wrap gap-4 text-sm mb-6">
            <div className="flex items-center gap-1">
              <FiMapPin className="text-emerald-500" />
              <span>{post.location}, {post.country}</span>
            </div>
            <div className="flex items-center gap-1">
              <FiUsers className="text-blue-500" />
              {post.travelType}
            </div>
            <div className="flex items-center gap-1">
              ⏱️ {post.duration}
            </div>
            <div className="flex items-center gap-1">
              👀 {post.views?.toLocaleString() || 0} views
            </div>
          </div>

          {/* Full description */}
          <div className="mb-8">
            <h3 className="font-bold text-lg mb-4">Full Story</h3>
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <p className="whitespace-pre-wrap leading-relaxed text-lg">{post.description}</p>
            </div>
          </div>

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              <h3 className="font-bold text-lg mb-3">Tags</h3>
              {post.tags.map(tag => (
                <span key={tag} className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-sm rounded-full text-gray-700 dark:text-gray-300">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={handleLike} className={`p-3 rounded-full transition ${isLiked ? 'bg-red-500 text-white shadow-lg' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 hover:bg-red-50 dark:hover:bg-red-900/20'}`}>
          <FiHeart size={20} />
        </button>
        <span className="font-bold text-lg">{post.likes.length}</span>
        <span className="text-sm text-gray-500 flex-1">Likes</span>
        <span className="text-sm text-gray-500">·</span>
        <span className="text-sm text-gray-500">{post.comments.length} comments</span>
      </div>

      {/* Comments */}
      <div className="space-y-4">
        <form onSubmit={handleComment} className="flex gap-3">
          <input
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your thoughts..."
            className="flex-1 px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1"
          />
          <button type="submit" disabled={!newComment.trim()} className="px-6 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl disabled:opacity-50">
            Post
          </button>
        </form>

        <div className="space-y-4">
          {post.comments.map(comment => (
            <div key={comment._id} className="flex gap-3">
              <img src={comment.author.avatar} className="w-10 h-10 rounded-full" alt="" />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-sm">{comment.author.username}</span>
                  <span className="text-xs text-gray-500">1h</span>
                </div>
                <p className="text-sm">{comment.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

