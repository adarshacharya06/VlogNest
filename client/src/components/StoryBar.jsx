import React from 'react';
import { useAuth } from '../context/AuthContext';
import { FiCamera } from 'react-icons/fi';

export default function StoryBar() {
  const { user } = useAuth();

  return null; // Completely disabled - no story feature
}

