import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Skeleton from '../components/Skeleton';
import { FiX } from 'react-icons/fi';

export default function StoriesPage() {
  const [stories, setStories] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const timerRef = useRef(null);
  const progressRef = useRef([]);

  const advanceStory = useCallback(() => {
    const nextIndex = (currentIndex + 1) % stories.length;
    setCurrentIndex(nextIndex);
    setProgress(0);
    progressRef.current[nextIndex] = 0;
  }, [currentIndex, stories.length]);

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const { data } = await api.get('/stories');
        setStories(data);
      } catch {
        console.error('Failed to load stories');
      } finally {
        setLoading(false);
      }
    };
    fetchStories();
  }, []);

  useEffect(() => {
    if (!loading && stories.length > 0) {
      progressRef.current = new Array(stories.length).fill(0);
      timerRef.current = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            advanceStory();
            return 0;
          }
          return prev + (100 / 15); // 15 seconds
        });
      }, 100);
      return () => clearInterval(timerRef.current);
    }
  }, [stories.length, loading, advanceStory]);

  useEffect(() => {
    progressRef.current[currentIndex] = progress;
  }, [currentIndex, progress]);

  const handlePrev = () => {
    clearInterval(timerRef.current);
    const prevIndex = currentIndex === 0 ? stories.length - 1 : currentIndex - 1;
    setCurrentIndex(prevIndex);
    setProgress(0);
  };

  const handleNext = () => {
    clearInterval(timerRef.current);
    advanceStory();
  };

  if (loading) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <Skeleton type="story" count={3} />
      </div>
    );
  }

  if (stories.length === 0) {
    return (
      <div className="h-screen bg-black flex items-center justify-center text-white text-center">
        <div>
          <h1 className="text-2xl font-bold mb-4">No stories</h1>
          <p>Check back later for new stories</p>
        </div>
      </div>
    );
  }

  const currentStory = stories[currentIndex];

  return (
    <div className="fixed inset-0 z-50 bg-black" onClick={handleNext}>
      {/* Progress bars */}
      <div className="absolute top-12 left-4 right-4 z-10 flex gap-2">
        {stories.map((_, i) => (
          <div key={i} className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-400 to-purple-500 rounded-full transition-all"
              style={{ width: `${progressRef.current[i] || 0}%` }}
            />
          </div>
        ))}
      </div>

      {/* Close button */}
      <button 
        onClick={(e) => {
          e.stopPropagation();
          navigate(-1);
        }}
        className="absolute top-6 right-6 z-20 p-2 rounded-full bg-black/50 hover:bg-black/75 text-white transition"
      >
        <FiX size={24} />
      </button>

      {/* Story media */}
      <div className="w-full h-full flex items-center justify-center p-4">
        {currentStory.mediaType === 'video' ? (
          <video 
            src={currentStory.mediaUrl} 
            className="max-w-full max-h-full object-contain"
            autoPlay
            muted
            loop
          />
        ) : (
          <img 
            src={currentStory.mediaUrl} 
            className="max-w-full max-h-full object-contain"
            alt=""
            loading="lazy"
          />
        )}
      </div>

      {/* Author info */}
      <div className="absolute bottom-20 left-4 right-4 flex items-center gap-3 z-10">
        <img 
          src={currentStory.author.avatar || `https://ui-avatars.com/api/?name=${currentStory.author.username}`}
          className="w-12 h-12 rounded-full object-cover border-2 border-white"
          alt={currentStory.author.username}
        />
        <div>
          <p className="text-white font-semibold text-sm">{currentStory.author.username}</p>
          <p className="text-white/70 text-xs">{Math.floor((15 * progress) / 100)}s</p>
        </div>
      </div>

      {/* Tap zones */}
      <button 
        className="absolute left-0 top-0 bottom-0 w-1/2 z-10"
        onClick={(e) => {
          e.stopPropagation();
          handlePrev();
        }}
      />
      <button 
        className="absolute right-0 top-0 bottom-0 w-1/2 z-10"
        onClick={(e) => {
          e.stopPropagation();
          handleNext();
        }}
      />
    </div>
  );
}

