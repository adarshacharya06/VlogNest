import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiHome, FiSearch, FiCompass, FiPlusCircle, FiFilm, FiHeart, FiMessageSquare, FiUser, FiLogOut, FiBell } from 'react-icons/fi';

export default function DesktopSidebar() {
  const { user, logout } = useAuth();

  const navItems = [
    { to: '/', icon: <FiHome className="w-6 h-6" />, label: 'Home' },
    { to: '/explore', icon: <FiCompass className="w-6 h-6" />, label: 'Explore' },
    { to: '/search', icon: <FiSearch className="w-6 h-6" />, label: 'Search' },
    { to: '/reels', icon: <FiFilm className="w-6 h-6" />, label: 'Reels' },
    { to: '/stories', icon: <FiBell className="w-6 h-6" />, label: 'Stories' },
    { to: '/notifications', icon: <FiHeart className="w-6 h-6" />, label: 'Notifications' },
    { to: '/messages', icon: <FiMessageSquare className="w-6 h-6" />, label: 'Messages' },
    { to: `/${user?.username}`, icon: <FiUser className="w-6 h-6" />, label: 'Profile' },
  ];

  return (
    <div className="hidden lg:flex lg:w-64 lg:flex-col fixed left-0 top-14 bottom-20 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 z-40 overflow-y-auto">
      {/* Main Nav */}
      <div className="flex-1 p-4 space-y-1">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `flex items-center gap-4 p-3 rounded-xl transition-all font-medium ${
              isActive
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 border-2 border-blue-200 dark:border-blue-500'
                : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            {item.icon}
            <span className="text-base">{item.label}</span>
          </NavLink>
        ))}
      </div>

      {/* Create Section */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <NavLink to="/create/post" className="flex flex-col items-center gap-2 p-3 rounded-xl bg-gradient-to-br from-blue-400 to-blue-600 text-white font-medium hover:from-blue-500 hover:to-blue-700 transition-all text-xs">
            📸 Post
          </NavLink>
          <NavLink to="/create/budget" className="flex flex-col items-center gap-2 p-3 rounded-xl bg-gradient-to-br from-green-400 to-emerald-600 text-white font-medium hover:from-green-500 hover:to-emerald-700 transition-all text-xs">
            💰 Budget
          </NavLink>
          <NavLink to="/create/experience" className="flex flex-col items-center gap-2 p-3 rounded-xl bg-gradient-to-br from-indigo-400 to-purple-600 text-white font-medium hover:from-indigo-500 hover:to-purple-700 transition-all text-xs">
            ✈️ Experience
          </NavLink>
          <NavLink to="/create/collab" className="flex flex-col items-center gap-2 p-3 rounded-xl bg-gradient-to-br from-orange-400 to-pink-600 text-white font-medium hover:from-orange-500 hover:to-pink-700 transition-all text-xs">
            🤝 Collab
          </NavLink>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 p-3 rounded-xl text-red-500 font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
        >
          <FiLogOut className="w-5 h-5" />
          Log out
        </button>
      </div>
    </div>
  );
}

