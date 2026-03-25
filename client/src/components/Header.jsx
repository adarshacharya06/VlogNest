import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMenu, FiSearch, FiCompass, FiFilm, FiHome, FiBell, FiHeart, FiMessageSquare, FiUser, FiPlusCircle, FiLogOut, FiSun, FiMoon } from 'react-icons/fi';

export default function Header() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (localStorage.theme === 'dark' || (!localStorage.theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    if (newIsDark) {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
    }
  };

  const navItems = [
    { to: '/', icon: <FiHome className="w-6 h-6" />, label: 'Home' },
    { to: '/explore', icon: <FiCompass className="w-6 h-6" />, label: 'Explore' },
    { to: '/search', icon: <FiSearch className="w-6 h-6" />, label: 'Search' },
    { to: '/reels', icon: <FiFilm className="w-6 h-6" />, label: 'Reels' },
    { to: '/stories', icon: <FiBell className="w-6 h-6" />, label: 'Stories' },
    { to: '/notifications', icon: <FiHeart className="w-6 h-6" />, label: 'Notifications' },
    { to: '/messages', icon: <FiMessageSquare className="w-6 h-6" />, label: 'Messages' },
    { to: `/${user?.username || ''}`, icon: <FiUser className="w-6 h-6" />, label: 'Profile' },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 lg:border-r lg:border-b-0">
      <div className="max-w-screen-xl mx-auto px-4 h-14 flex items-center justify-between lg:pl-16">
        {/* Mobile hamburger */}
        <button 
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 -ml-1"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <FiMenu className="w-6 h-6" />
        </button>
        
        {/* Logo */}
        <NavLink to="/" className="text-xl font-bold italic tracking-tight brand-gradient bg-clip-text text-transparent hover:text-blue-500 transition flex-1 text-center lg:flex-none lg:ml-4">
          VlogNest
        </NavLink>
        
        {/* Search & Dark Toggle */}
        <div className="flex items-center gap-4">
          {searchOpen && (
            <input 
              placeholder="Search..." 
              className="w-64 px-4 py-2 rounded-full border bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none dark:bg-gray-800 dark:text-gray-200"
              autoFocus 
            />
          )}
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-all group"
            title={isDark ? 'Light mode' : 'Dark mode'}
            aria-label="Toggle dark mode"
          >
            <div className="relative w-6 h-6">
              <FiSun className={`absolute inset-0 w-6 h-6 transition-transform duration-300 ${isDark ? 'rotate-90 opacity-0 scale-75' : 'rotate-0 opacity-100 scale-100'}`} />
              <FiMoon className={`absolute inset-0 w-6 h-6 transition-transform duration-300 ${isDark ? 'rotate-0 opacity-100 scale-100' : 'rotate-90 opacity-0 scale-75'}`} />
            </div>
          </button>
        </div>
      </div>
      
      {/* Mobile Overlay Menu */}
      {mobileMenuOpen && (
        <div 
          className="lg:hidden fixed top-14 left-0 right-0 bg-white dark:bg-gray-900 border-t z-40 shadow-xl"
          style={{ maxHeight: 'calc(100vh - 3.5rem)' }}
        >
          <div className="p-4 space-y-2 max-h-[400px] overflow-y-auto">
            {/* Main Nav */}
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 p-3 rounded-xl font-medium transition-all ${
                    isActive
                      ? 'bg-primary/10 dark:bg-accent/20 text-primary border-2 border-primary/20 dark:border-accent/30'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                  }`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.icon}
                <span className="text-base">{item.label}</span>
              </NavLink>
            ))}
            
            {/* Create Section */}
            {user && (
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <NavLink 
                    to="/create/post" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 p-3 rounded-xl pro-button hover:shadow-lg"
                  >
                    <FiPlusCircle className="w-5 h-5" />
                    Post
                  </NavLink>
                  <NavLink 
                    to="/create/budget" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 p-3 rounded-xl bg-gradient-to-br from-gold to-accent text-white font-medium text-sm hover:from-accent hover:to-gold shadow-lg"
                  >
                    💰 Budget
                  </NavLink>
                  <NavLink 
                    to="/create/experience" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 p-3 rounded-xl bg-gradient-to-br from-secondary to-primary text-white font-medium text-sm hover:from-primary hover:to-secondary shadow-lg"
                  >
                    ✈️ Experience
                  </NavLink>
                  <NavLink 
                    to="/create/collab" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-2 p-3 rounded-xl bg-gradient-to-br from-accent to-secondary text-white font-medium text-sm hover:from-secondary hover:to-accent shadow-lg"
                  >
                    🤝 Collab
                  </NavLink>
                </div>
              </div>
            )}
            
            {/* Logout */}
            {user && (
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 p-3 rounded-xl text-destructive font-medium hover:bg-destructive/10 dark:hover:bg-destructive/20 transition-all"
              >
                <FiLogOut className="w-6 h-6" />
                Log out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

