import { Link } from 'react-router-dom';

export default function CreatePage() {
  const types = [
    { key: 'post', icon: '📸', title: 'Regular Post', desc: 'Share photos and videos with caption', path: '/create/post' },
    { key: 'budget', icon: '💰', title: 'Budget Post', desc: 'Share travel budget breakdown', path: '/create/budget' },
    { key: 'experience', icon: '✈️', title: 'Experience Post', desc: 'Share travel stories and photos', path: '/create/experience' },
    { key: 'collab', icon: '🤝', title: 'Collab Post', desc: 'Find travel buddies or brand deals', path: '/create/collab' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-rose-50 py-8 sm:py-12 md:py-16 lg:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xs sm:max-w-sm md:max-w-2xl lg:max-w-4xl xl:max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16 md:mb-20 lg:mb-24">
          <div className="inline-flex items-center gap-3 bg-gradient-to-r from-pink-500 to-orange-400 text-white px-6 sm:px-8 py-3 sm:py-4 md:py-5 rounded-full shadow-2xl mx-auto mb-6 sm:mb-8">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              ➕
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black leading-tight">
                Create New Post
              </h1>
              <p className="text-sm sm:text-base md:text-lg opacity-90 mt-1">
                Choose your post type
              </p>
            </div>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-6 sm:gap-8 lg:gap-10 mb-12 sm:mb-16 md:mb-20">
          {types.map(({ key, icon, title, desc, path }) => (
            <Link
              key={key}
              to={path}
              className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white/90 backdrop-blur-sm shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] border border-gray-100 hover:border-pink-200 p-6 sm:p-8 md:p-10 h-full min-h-[200px] sm:min-h-[220px]"
            >
              {/* Background gradient */}
              <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-20 transition-opacity duration-500 from-pink-100/70 to-orange-100/70" />
              
              {/* Icon */}
              <div className="relative z-10 text-4xl sm:text-5xl md:text-6xl mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-500 text-center">
                <span aria-hidden="true">{icon}</span>
              </div>
              
              {/* Content */}
              <div className="relative z-10 flex flex-col h-full justify-between">
                <div>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-black mb-3 sm:mb-4 text-gray-900 group-hover:text-pink-600 transition-colors text-center leading-tight">
                    {title}
                  </h3>
                  <p className="text-sm sm:text-base md:text-lg text-gray-600 mb-6 sm:mb-8 leading-relaxed text-center px-2">
                    {desc}
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2 sm:gap-3 pt-2">
                  <span className="w-2 h-2 sm:w-3 sm:h-3 bg-gradient-to-r from-pink-400 to-orange-400 rounded-full group-hover:animate-ping opacity-0 group-hover:opacity-100 transition-all" />
                  <span className="font-semibold text-gray-700 text-sm sm:text-base md:text-lg whitespace-nowrap">
                    Create {title}
                  </span>
                  <span className="w-2 h-2 sm:w-3 sm:h-3 bg-gradient-to-r from-pink-400 to-orange-400 rounded-full group-hover:animate-ping opacity-0 group-hover:opacity-100 transition-all" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Back button */}
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-8 py-3 sm:py-4 border-2 border-gray-200 rounded-2xl text-base sm:text-lg font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 hover:shadow-lg transition-all duration-300 max-w-full"
          >
            ← Back to Feed
          </Link>
        </div>
      </div>
    </div>
  );
}

