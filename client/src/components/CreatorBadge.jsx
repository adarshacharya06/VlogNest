export default function CreatorBadge({ niche, subscriberCount, size = 'md' }) {
  const badgeSizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  const nicheColors = {
    travel: 'from-orange-400 to-pink-500',
    food: 'from-yellow-400 to-orange-500',
    adventure: 'from-green-400 to-blue-500',
    luxury: 'from-purple-500 to-pink-500',
    budget: 'from-blue-500 to-indigo-500'
  };

  const getColor = nicheColors[niche?.toLowerCase()] || 'from-gray-500 to-gray-600';

  return (
    <div className={`inline-flex items-center gap-1.5 bg-gradient-to-r ${getColor} text-white rounded-full font-semibold shadow-lg ${badgeSizes[size]}`}>
      <div className="w-2 h-2 bg-white rounded-full" />
      <span>{niche?.toUpperCase()}</span>
      {subscriberCount > 0 && (
        <span className="text-[10px]">{subscriberCount.toLocaleString()}</span>
      )}
    </div>
  );
}

