import { NavLink } from 'react-router-dom';
import {
  FiHome, FiCompass, FiPlusCircle, FiFilm, FiUser
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user } = useAuth();

  const navItems = [
    { to: '/', icon: <FiHome size={24} />, label: 'Home' },
    { to: '/explore', icon: <FiCompass size={24} />, label: 'Explore' },
    { to: '/create', icon: <FiPlusCircle size={24} />, label: 'Post' },
    { to: '/reels', icon: <FiFilm size={24} />, label: 'Reels' },
    { to: `/${user?.username || ''}`, icon: <FiUser size={24} />, label: 'Profile' }
  ];

  const baseClasses = 'flex flex-col items-center justify-center text-xs text-gray-600 dark:text-slate-300 transition-colors rounded-lg p-2 min-w-[72px] hover:text-primary dark:hover:text-slate-100 hover:bg-gray-50 dark:hover:bg-primary-900/50';
  const activeClasses = 'text-accent-500 bg-white dark:bg-slate-800 shadow-sm border-2 border-accent-400 dark:border-accent-300';

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-gray-200 dark:border-slate-700 z-[100] md:hidden h-20">
      <nav className="flex h-full p-1 space-x-1 overflow-x-auto scrollbar-hide">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `${baseClasses} ${isActive ? activeClasses : ''}`}
          >
            <div className="text-xl mb-0.5">
              {item.icon}
            </div>
            <span className="mt-0.5 font-semibold text-[10px] leading-tight text-center">
              {item.label}
            </span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

