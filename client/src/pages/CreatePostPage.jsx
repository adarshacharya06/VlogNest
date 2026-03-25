import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { FiCamera, FiVideo, FiPlus, FiX } from 'react-icons/fi';
import { SiYoutube } from 'react-icons/si';

export default function CreatePostPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('media');
  const [media, setMedia] = useState([]);
  const [preview, setPreview] = useState([]);
  const [caption, setCaption] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [budgetItems, setBudgetItems] = useState([{ category: '', label: '', amount: '' }]);
  const [totalBudget, setTotalBudget] = useState(0);
  const [currency, setCurrency] = useState('USD');
  const [experienceLocation, setExperienceLocation] = useState('');
  const [experienceDescription, setExperienceDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const tabs = [
    { id: 'media', icon: <FiCamera />, label: 'Media' },
    { id: 'youtube', icon: <SiYoutube />, label: 'YouTube' },
    { id: 'budget', icon: '💰', label: 'Budget' },
    { id: 'experience', icon: '✈️', label: 'Experience' },
  ];

  const addBudgetItem = () => {
    setBudgetItems([...budgetItems, { category: '', label: '', amount: '' }]);
  };

  const updateBudgetItem = (index, field, value) => {
    const newItems = [...budgetItems];
    newItems[index][field] = value;
    setBudgetItems(newItems);
    // Recalculate total
    const total = newItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    setTotalBudget(total);
  };

  const removeBudgetItem = (index) => {
    const newItems = budgetItems.filter((_, i) => i !== index);
    setBudgetItems(newItems);
    const total = newItems.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    setTotalBudget(total);
  };

  const handleMediaChange = (e) => {
    const files = Array.from(e.target.files);
    const newMedia = [...media, ...files];
    const newPreview = [...preview, ...files.map(file => ({ url: URL.createObjectURL(file), file }))];
    setMedia(newMedia);
    setPreview(newPreview);
  };

  const removeMedia = (index) => {
    const newMedia = media.filter((_, i) => i !== index);
    const newPreview = preview.filter((_, i) => i !== index);
    setMedia(newMedia);
    setPreview(newPreview);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (media.length === 0 && !youtubeUrl && !totalBudget && !experienceDescription) {
      toast.error('Add some content');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('caption', caption);
      fd.append('youtubeUrl', youtubeUrl);
      fd.append('experienceLocation', experienceLocation);
      fd.append('experienceDescription', experienceDescription);
      fd.append('totalBudget', totalBudget);
      fd.append('currency', currency);
      fd.append('budgetItems', JSON.stringify(budgetItems.filter(item => item.label && item.amount)));
      media.forEach((file) => fd.append('media', file));
      
      await api.post('/posts', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Post created!');
      // Reset form
      setMedia([]);
      setPreview([]);
      setCaption('');
      setYoutubeUrl('');
      setBudgetItems([{ category: '', label: '', amount: '' }]);
      setTotalBudget(0);
      setExperienceLocation('');
      setExperienceDescription('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8 text-center">Create Vlog Post</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`flex items-center gap-2 px-4 py-3 -mb-px font-medium transition ${
                activeTab === tab.id
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700 hover:border-b border-gray-300'
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {/* Media Upload */}
          <div>
            <label className="block text-sm font-semibold mb-2">Media (Photos/Videos/Reel)</label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-2xl p-8 text-center hover:border-blue-400 transition cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <FiCamera className="mx-auto text-4xl text-gray-400 mb-2" />
              <p className="text-sm text-gray-500 mb-2">Click to add photos/videos</p>
              <p className="text-xs text-gray-400">JPG, PNG, MP4 up to 10</p>
              <input ref={fileInputRef} type="file" accept="image/*,video/*" multiple onChange={handleMediaChange} className="hidden" />
            </div>
            {preview.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mt-4">
                {preview.map((p, i) => (
                  <div key={i} className="relative group">
                    <img src={p.url} className="w-full aspect-square object-cover rounded-lg" alt="" />
                    <button type="button" onClick={() => removeMedia(i)} className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                      <FiX size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Active Tab Content */}
          {activeTab === 'youtube' && (
            <div>
              <label className="block text-sm font-semibold mb-2">YouTube Link</label>
              <input
                type="url"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          )}

          {activeTab === 'budget' && (
            <div className="space-y-4">
              <div className="flex gap-4">
                <input
                  type="number"
                  value={totalBudget}
                  onChange={(e) => setTotalBudget(parseFloat(e.target.value) || 0)}
                  placeholder="Total Budget"
                  className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm"
                />
                <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-24 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-3 text-sm">
                  <option value="USD">$ USD</option>
                  <option value="EUR">€ EUR</option>
                  <option value="INR">₹ INR</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Budget Items</label>
                <div className="space-y-3 max-h-48 overflow-y-auto">
                  {budgetItems.map((item, index) => (
                    <div key={index} className="flex gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                      <input
                        type="text"
                        placeholder="Category (Hotel)"
                        value={item.category}
                        onChange={(e) => updateBudgetItem(index, 'category', e.target.value)}
                        className="flex-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Label (Hilton 3 nights)"
                        value={item.label}
                        onChange={(e) => updateBudgetItem(index, 'label', e.target.value)}
                        className="flex-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm"
                      />
                      <input
                        type="number"
                        placeholder="Amount"
                        value={item.amount}
                        onChange={(e) => updateBudgetItem(index, 'amount', e.target.value)}
                        className="w-24 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm"
                      />
                      <button type="button" onClick={() => removeBudgetItem(index)} className="p-3 text-red-500 hover:text-red-600">
                        <FiX />
                      </button>
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addBudgetItem} className="flex items-center gap-2 mt-3 text-sm font-medium text-blue-600 hover:text-blue-700">
                  <FiPlus /> Add Item
                </button>
              </div>
            </div>
          )}

          {activeTab === 'experience' && (
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Location (e.g. Paris, France)"
                value={experienceLocation}
                onChange={(e) => setExperienceLocation(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm focus:border-blue-500"
              />
              <textarea
                placeholder="Experience description..."
                value={experienceDescription}
                onChange={(e) => setExperienceDescription(e.target.value)}
                rows={4}
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm focus:border-blue-500"
              />
            </div>
          )}

          {/* Caption */}
          <div>
            <label className="block text-sm font-semibold mb-2">Caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write caption... #vlog #travel"
              rows={4}
              maxLength={2200}
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-vertical"
            />
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={async () => {
                  try {
                    const { data } = await api.post('/ai/generate', {
                      caption,
                      postType: 'post',
                      budget: totalBudget,
                      loc: experienceLocation,
                      desc: experienceDescription,
                      numCaptions: 3
                    });
                    toast.success('AI Captions ready!');
                    const safeCaption = data.captions?.[0] || data.caption || 'AI Magic ✨';
                    const safeHashtags = data.hashtags || '#VlogLife #Travel';
                    setCaption(safeCaption + '\n\n' + safeHashtags);
                  } catch (err) {
                    toast.error('AI Fallback');
                    const inputText = caption || experienceDescription || experienceLocation || 'vlog adventure';
                    setCaption(`${inputText} vibes 🌟 Epic vlog adventure! #${inputText.replace(/\s+/g, '').substring(0,10)} #VlogLife #Travel #Vlogger`);
                  }
                }}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-4 py-2 rounded-lg font-medium text-sm transition-all flex items-center gap-2 justify-center"
              >
                ✨ AI Vlog Muse
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">{caption.length}/2200</p>
          </div>

          <button
            type="submit"
            disabled={loading || (!media.length && !youtubeUrl && !totalBudget && !experienceDescription)}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-2xl text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Publishing...' : 'Share Vlog Post'}
          </button>
        </div>
      </form>
    </div>
  );
}

