import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function CreateRegularPost() {
  const navigate = useNavigate();
  const { type } = useParams();
  const [caption, setCaption] = useState('');
  const [media, setMedia] = useState([]);
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (media.length === 0) return toast.error('Add at least one photo/video');

    setUploading(true);
    const fd = new FormData();
    fd.append('caption', caption);
    media.forEach(file => fd.append('media', file));

    try {
      await api.post('/posts', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Post created!');
      navigate('/');
    } catch {
      toast.error('Failed to create post');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="text-center mb-12">
        <button onClick={() => navigate('/create')} className="text-sm text-gray-500 hover:text-gray-700 mb-4 flex items-center mx-auto gap-1">
          ← Back to types
        </button>
        <h1 className="text-3xl font-bold">Create Regular Post 📸</h1>
      </div>
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 shadow-lg space-y-6">
        <div>
          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full p-4 border border-gray-200 dark:border-gray-700 rounded-xl resize-vertical min-h-[120px] focus:outline-none focus:border-blue-500 dark:bg-gray-900"
            rows={4}
          />
          <p className="text-xs text-gray-500 mt-1">Max 2200 characters</p>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Add photos/videos</label>
          <input
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={(e) => setMedia(Array.from(e.target.files))}
            className="w-full p-4 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl hover:border-blue-400 transition"
          />
          {media.length > 0 && (
            <div className="flex gap-2 mt-4 flex-wrap">
              {media.map((file, i) => (
                <div key={i} className="relative">
                  {file.type.startsWith('video') ? (
                    <video src={URL.createObjectURL(file)} className="w-20 h-20 object-cover rounded-lg" />
                  ) : (
                    <img src={URL.createObjectURL(file)} className="w-20 h-20 object-cover rounded-lg" alt="" />
                  )}
                  <button
                    type="button"
                    onClick={() => setMedia(media.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={uploading || media.length === 0}
          className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 rounded-2xl text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
        >
          {uploading ? 'Creating...' : 'Share Post'}
        </button>
      </form>
    </div>
  );
}
