import React from 'react';

export default function Skeleton({ type = 'post', count = 1 }) {
  const skeletons = Array(count).fill(0);

  const userRow = (
    <div className="flex items-center gap-3 p-3">
      <div className="w-10 h-10 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse" />
      <div className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
    </div>
  );

  const postCard = (
    <div className="space-y-4 p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse" />
        <div className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
      </div>
      <div className="w-full h-64 bg-gray-200 dark:bg-gray-800 rounded-xl animate-pulse" />
      <div className="space-y-2">
        <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
        <div className="h-3 w-1/2 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
      </div>
    </div>
  );

  const storyCircle = (
    <div className="w-16 h-16 bg-gradient-to-r dark:from-gray-700 from-gray-200 to-gray-300 rounded-full animate-pulse flex items-center justify-center">
      <div className="w-14 h-14 bg-white dark:bg-gray-800 rounded-full" />
    </div>
  );

  const gridItem = (
    <div className="aspect-square bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
  );

  const types = {
    user: userRow,
    post: postCard,
    story: storyCircle,
    grid: gridItem
  };

  return (
    <div className={`space-y-${type === 'grid' ? 2 : 4}`}>
      {skeletons.map((_, i) => (
        <div key={i}>{types[type]}</div>
      ))}
    </div>
  );
}

