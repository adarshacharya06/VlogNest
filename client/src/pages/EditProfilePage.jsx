import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { FiCamera } from 'react-icons/fi';

export default function EditProfilePage() {
  const { user, updateUser } = useAuth();
const [form, setForm] = useState({
    fullName: user?.fullName || '',
    bio: user?.bio || '',
    website: user?.website || '',
    niche: user?.niche || '',
    youtubeUrl: user?.youtubeUrl || '',
    instagramUrl: user?.instagramUrl || '',
    subscriberCount: user?.subscriberCount?.toString() || '0',
    countries: user?.countries?.join(', ') || '',
    gear: user?.gear?.join(', ') || '',
    isCreator: user?.isCreator || false,
    creatorBadge: user?.creatorBadge || '',
    isPrivate: user?.isPrivate || false,
  });
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(user?.avatar || '');
  const [loading, setLoading] = useState(false);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (avatar) fd.append('avatar', avatar);
      const { data } = await api.put('/users/me/update', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      updateUser(data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const defaultAvatar = `https://ui-avatars.com/api/?name=${user?.fullName}&background=random&size=200`;

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-8">Edit Profile</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-6">
          <div className="relative">
            <img
              src={preview || defaultAvatar}
              className="w-20 h-20 rounded-full object-cover"
              alt=""
            />
            <label className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full cursor-pointer opacity-0 hover:opacity-100 transition">
              <FiCamera size={20} className="text-white" />
              <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </label>
          </div>
          <div>
            <p className="font-semibold">{user?.username}</p>
            <label className="text-blue-500 text-sm font-semibold cursor-pointer hover:text-blue-600">
              Change photo
              <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </label>
          </div>
        </div>

{[
          { label: 'Full Name', key: 'fullName', type: 'text' },
        ].map(({ label, key, type }) => (
          <div key={key}>
            <label className="block text-sm font-semibold mb-1">{label}</label>
            <input
              type={type}
              value={form[key]}
              onChange={e => setForm({ ...form, [key]: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-400"
            />
          </div>
        ))}

        <div>
          <label className="block text-sm font-semibold mb-1">Bio</label>
          <textarea
            value={form.bio}
            onChange={e => setForm({ ...form, bio: e.target.value })}
            rows={3}
            maxLength={150}
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-400 resize-none"
          />
        <p className="text-xs text-gray-400 text-right">{form.bio.length}/150</p>
        </div>

        {[
          { label: 'Niche', key: 'niche', type: 'select', options: ['Travel', 'Food', 'Gaming', 'Fitness', 'Tech', 'Fashion', 'Music', 'Photography', 'Lifestyle', 'Other'] },
          { label: 'YouTube URL', key: 'youtubeUrl', type: 'url' },
          { label: 'Instagram URL', key: 'instagramUrl', type: 'url' },
        ].map(({ label, key, type, options }) => (
          <div key={key}>
            <label className="block text-sm font-semibold mb-1">{label}</label>
            <input
              type={type}
              value={form[key]}
              onChange={e => setForm({ ...form, [key]: e.target.value })}
              list={key === 'niche' ? 'niche-list' : undefined}
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-400"
            />
            {key === 'niche' && (
              <datalist id="niche-list">
                {options.map(opt => <option key={opt} value={opt} />)}
              </datalist>
            )}
          </div>
        ))}

        <div>
          <label className="block text-sm font-semibold mb-1">Subscriber Count</label>
          <input
            type="number"
            min="0"
            step="1"
            value={form.subscriberCount}
            onChange={e => setForm({ ...form, subscriberCount: e.target.value })}
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-400"
            placeholder="0"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Countries (comma separated)</label>
          <textarea
            value={form.countries}
            onChange={e => setForm({ ...form, countries: e.target.value })}
            rows={2}
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-400 resize-none"
            placeholder="India, USA, UK"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-1">Gear (comma separated)</label>
          <textarea
            value={form.gear}
            onChange={e => setForm({ ...form, gear: e.target.value })}
            rows={2}
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-400 resize-none"
            placeholder="iPhone 15, Sony A7IV, DJI Mini 3"
          />
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="font-semibold text-sm">Creator Account</p>
            <p className="text-xs text-gray-400">Enable creator features and badge</p>
          </div>
          <button
            type="button"
            onClick={() => setForm({ ...form, isCreator: !form.isCreator })}
            className={`relative w-12 h-6 rounded-full transition-colors ${form.isCreator ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-700'}`}
          >
            <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.isCreator ? 'left-6' : 'left-0.5'}`} />
          </button>
        </div>

        {form.isCreator && (
          <div>
            <label className="block text-sm font-semibold mb-1">Creator Badge</label>
            <input
              type="text"
              value={form.creatorBadge}
              onChange={e => setForm({ ...form, creatorBadge: e.target.value })}
              className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-400"
              placeholder="e.g. Gold Partner"
            />
          </div>
        )}

        <div className="flex items-center justify-between py-3 border-t border-gray-200 dark:border-gray-800"> 
          <div>
            <p className="font-semibold text-sm">Private Account</p>
            <p className="text-xs text-gray-400">Only approved followers can see your content</p>
          </div>
          <button
            type="button"
            onClick={() => setForm({ ...form, isPrivate: !form.isPrivate })}
            className={`relative w-12 h-6 rounded-full transition-colors ${form.isPrivate ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-700'}`}
          >
            <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.isPrivate ? 'left-6' : 'left-0.5'}`} />
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-lg text-sm transition disabled:opacity-60"
        >
          {loading ? 'Saving...' : 'Submit'}
        </button>
      </form>
    </div>
  );
}
