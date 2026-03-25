export default function NicheBadge({ niche, className = '' }) {
  const nicheStyles = {
    travel: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-200',
    food: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-200',
    adventure: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200',
    luxury: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-200',
    budget: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200',
    default: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
  };

  const style = nicheStyles[niche?.toLowerCase()] || nicheStyles.default;

  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${style} ${className}`}>
      <div className="w-1.5 h-1.5 rounded-full bg-current" />
      {niche}
    </span>
  );
}

