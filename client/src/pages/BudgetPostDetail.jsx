import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { FiHeart, FiMessageCircle, FiShare2 } from 'react-icons/fi';
import { SiYoutube } from 'react-icons/si';
import Skeleton from '../components/Skeleton';

export default function BudgetPostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    api.get(`/budget-posts/${id}`)
      .then(({ data }) => setPost(data))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Skeleton type="post-detail" />;

  if (!post) return <div className="max-w-4xl mx-auto py-12 text-center text-gray-500">Post not found</div>;

  const total = post.totalBudget;
  const isLiked = post.likes.includes(user?._id);

  const handleLike = async () => {
    const { data } = await api.post(`/budget-posts/${id}/like`);
    setPost(prev => ({ ...prev, likes: data.likeCount }));
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const { data } = await api.post(`/budget-posts/${id}/comment`, { text: newComment });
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
              <p className="text-sm text-gray-500">{post.author.username} • {post.location}</p>
            </div>
          </div>
        </div>

        {/* YT embed if exists */}
        {post.youtubeUrl && (
          <div className="aspect-video">
            <iframe
              src={`https://www.youtube.com/embed/${post.youtubeUrl.split('v=')[1] || post.youtubeUrl}`}
              className="w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title="YouTube video"
            />
          </div>
        )}

        {/* Budget details */}
        <div className="p-6">
          <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white p-6 rounded-xl mb-6">
            <div className="flex justify-between text-2xl font-bold mb-2">
              <span>Total Budget</span>
              <span>{post.currency} {total.toLocaleString()}</span>
            </div>
            <div className="text-sm">{post.duration} • {post.travelType}</div>
          </div>

          {/* Items table */}
          <div className="mb-8">
            <h3 className="font-bold text-lg mb-4">Detailed Breakdown</h3>
            <div className="overflow-x-auto">
              <table className="w-full bg-gray-50 dark:bg-gray-800 rounded-xl">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="p-4 text-left font-semibold text-sm">Category</th>
                    <th className="p-4 text-left font-semibold text-sm">Item</th>
                    <th className="p-4 text-right font-semibold text-sm">Amount</th>
                    <th className="p-4 text-left font-semibold text-sm">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {post.items.map((item, i) => (
                    <tr key={i} className="border-t border-gray-100 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-750">
                      <td className="p-4 font-medium">{item.category}</td>
                      <td className="p-4">{item.label}</td>
                      <td className="p-4 font-bold text-right">{post.currency} {item.amount.toLocaleString()}</td>
                      <td className="p-4 text-sm">{item.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Tips */}
          {post.tips && (
            <div className="mb-8 p-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
              <h3 className="font-bold text-lg mb-3">💡 Pro Tips</h3>
              <p className="text-sm whitespace-pre-wrap">{post.tips}</p>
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
            placeholder="Add a comment..."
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

