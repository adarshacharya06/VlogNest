import { useState, useRef } from 'react';
import { FiX, FiImage, FiFilm, FiChevronLeft } from 'react-icons/fi';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const STEPS = ['select', 'preview', 'details'];

export default function CreatePostModal({ onClose }) {
  const { user } = useAuth();
  const [step, setStep] = useState('select');
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [tags, setTags] = useState('');
  const [isReel, setIsReel] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files);
    if (!selected.length) return;
    const hasVideo = selected.some(f => f.type.startsWith('video'));
    setIsReel(hasVideo);
    setFiles(selected);
    setPreviews(selected.map(f => ({ url: URL.createObjectURL(f), type: f.type.startsWith('video') ? 'video' : 'image' })));
    setStep('preview');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files);
    if (!dropped.length) return;
    const ev = { target: { files: dropped } };
    handleFiles(ev);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('media', f));
      fd.append('caption', caption);
      fd.append('location', location);
      fd.append('tags', tags);
      fd.append('isReel', isReel);
      await api.post('/posts', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Post shared!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const avatar = user?.avatar || `https://ui-avatars.com/api/?name=${user?.fullName}&background=random`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-950 rounded-xl overflow-hidden w-full max-w-lg shadow-2xl" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800">
          {step !== 'select' && (
            <button onClick={() => setStep(STEPS[STEPS.indexOf(step) - 1])} className="hover:text-gray-400">
              <FiChevronLeft size={24} />
            </button>
          )}
          <h2 className="flex-1 text-center font-semibold text-sm">
            {step === 'select' ? 'Create new post' : step === 'preview' ? 'Crop' : 'New post'}
          </h2>
          {step === 'select'
            ? <button onClick={onClose}><FiX size={20} /></button>
            : step === 'preview'
            ? <button onClick={() => setStep('details')} className="text-blue-500 font-semibold text-sm">Next</button>
            : <button onClick={handleSubmit} disabled={loading} className="text-blue-500 font-semibold text-sm disabled:opacity-50">
                {loading ? 'Sharing...' : 'Share'}
              </button>
          }
        </div>

        {/* Content */}
        {step === 'select' && (
          <div
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            className="flex flex-col items-center justify-center py-20 gap-4 cursor-pointer"
            onClick={() => fileRef.current.click()}
          >
            <div className="flex gap-4 text-gray-300">
              <FiImage size={48} />
              <FiFilm size={48} />
            </div>
            <p className="text-lg font-light">Drag photos and videos here</p>
            <button className="bg-blue-500 text-white px-5 py-2 rounded-lg font-semibold text-sm hover:bg-blue-600 transition">
              Select from computer
            </button>
            <input ref={fileRef} type="file" accept="image/*,video/*" multiple onChange={handleFiles} className="hidden" />
          </div>
        )}

        {step === 'preview' && previews.length > 0 && (
          <div className="relative aspect-square bg-black">
            {previews[previewIdx].type === 'video'
              ? <video src={previews[previewIdx].url} className="w-full h-full object-contain" controls />
              : <img src={previews[previewIdx].url} className="w-full h-full object-contain" alt="" />
            }
            {previews.length > 1 && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                {previews.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPreviewIdx(i)}
                    className={`rounded-full transition-all ${i === previewIdx ? 'w-3 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/50'}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {step === 'details' && (
          <div className="flex flex-col">
            <div className="flex gap-3 items-start p-4 border-b border-gray-100 dark:border-gray-800">
              <img src={avatar} className="w-9 h-9 rounded-full object-cover flex-shrink-0" alt="" />
              <textarea
                value={caption}
                onChange={e => setCaption(e.target.value)}
                placeholder="Write a caption..."
                rows={4}
                maxLength={2200}
                className="flex-1 bg-transparent text-sm outline-none resize-none placeholder-gray-400"
              />
              {previews[0] && (
                <img src={previews[0].url} className="w-14 h-14 object-cover rounded-lg flex-shrink-0" alt="" />
              )}
            </div>
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
              <input
                value={location}
                onChange={e => setLocation(e.target.value)}
                placeholder="Add location"
                className="w-full text-sm bg-transparent outline-none placeholder-gray-400"
              />
            </div>
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800">
              <input
                value={tags}
                onChange={e => setTags(e.target.value)}
                placeholder="Tags (comma separated)"
                className="w-full text-sm bg-transparent outline-none placeholder-gray-400"
              />
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-sm font-medium">Share as Reel</span>
              <button
                onClick={() => setIsReel(!isReel)}
                className={`relative w-12 h-6 rounded-full transition-colors ${isReel ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-700'}`}
              >
                <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isReel ? 'left-6' : 'left-0.5'}`} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
