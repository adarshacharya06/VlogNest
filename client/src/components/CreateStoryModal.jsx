import { useState, useRef } from 'react';
import { FiX, FiImage, FiVideo } from 'react-icons/fi';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function CreateStoryModal({ onClose }) {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleFile = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('media', file);
await api.post('/stories', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Story posted!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Story upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-950 rounded-xl overflow-hidden w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
          <button onClick={onClose}><FiX size={20} /></button>
          <h2 className="font-semibold text-sm">Your Story</h2>
          <button 
            onClick={handleSubmit} 
            disabled={loading || !file} 
            className="text-blue-500 font-semibold text-sm disabled:opacity-50"
          >
            {loading ? 'Posting...' : 'Post'}
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <div 
            className="relative w-full aspect-square bg-gray-200 dark:bg-gray-800 rounded-lg cursor-pointer"
            onClick={() => fileRef.current.click()}
          >
            {preview ? (
              <img src={preview} className="w-full h-full object-cover rounded-lg" alt="" />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-500">
                <FiImage size={48} />
                <p className="text-sm mt-2">Choose photo or video</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*,video/*" onChange={handleFile} className="hidden" />
        </div>
      </div>
    </div>
  );
}
