import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', fullName: '', username: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-black px-4">
      <div className="w-full max-w-sm">
        <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-8 mb-3">
          <h1 className="text-4xl font-bold italic text-center mb-2 tracking-tight">Vlogger</h1>
          <p className="text-center text-gray-500 text-sm mb-6 font-medium">Sign up to see photos and videos from your friends.</p>
          <form onSubmit={handleSubmit} className="space-y-3">
            {[
              { key: 'email', type: 'email', placeholder: 'Email' },
              { key: 'fullName', type: 'text', placeholder: 'Full Name' },
              { key: 'username', type: 'text', placeholder: 'Username' },
              { key: 'password', type: 'password', placeholder: 'Password' },
            ].map(({ key, type, placeholder }) => (
              <input
                key={key}
                type={type}
                placeholder={placeholder}
                value={form[key]}
                onChange={e => setForm({ ...form, [key]: e.target.value })}
                className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-3 text-sm outline-none focus:border-gray-400"
                required
              />
            ))}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-lg text-sm transition disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Sign up'}
            </button>
          </form>
          <p className="text-xs text-center text-gray-400 mt-4">
            By signing up, you agree to our Terms and Privacy Policy.
          </p>
        </div>
        <div className="bg-white dark:bg-black border border-gray-200 dark:border-gray-800 rounded-xl p-5 text-center text-sm">
          Have an account?{' '}
          <Link to="/login" className="text-blue-500 font-semibold">Log in</Link>
        </div>
      </div>
    </div>
  );
}
