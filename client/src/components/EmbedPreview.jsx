import ReactPlayer from 'react-player';

export default function EmbedPreview({ url, platform, className = '' }) {
  const getEmbedUrl = (url) => {
    if (!url) return null;
    
    // YouTube
    if (url.includes('youtube.com') || url.includes('youtu.be')) {
      const videoId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)?.[1];
      if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    }
    
    // Instagram (simplified - real implementation would need oEmbed)
    if (url.includes('instagram.com')) {
      return url; // Placeholder for Instagram embed
    }
    
    // TikTok (placeholder)
    if (url.includes('tiktok.com')) {
      return url;
    }
    
    return null;
  };

  const embedUrl = getEmbedUrl(url);

  if (!embedUrl) {
    return (
      <div className={`w-full aspect-video bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center ${className}`}>
        <div className="text-center p-8 text-gray-500">
          <div className="w-16 h-16 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center mx-auto mb-4">
            ▶️
          </div>
          <p className="text-sm font-medium">{platform?.toUpperCase() || 'EMBED'}</p>
          <p className="text-xs">Preview not available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full aspect-video rounded-xl overflow-hidden shadow-lg bg-black ${className}`}>
      <ReactPlayer
        url={embedUrl}
        width="100%"
        height="100%"
        controls={true}
        config={{
          youtube: {
            playerVars: { origin: window.location.origin }
          }
        }}
      />
    </div>
  );
}

