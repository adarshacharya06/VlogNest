import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import Skeleton from '../components/Skeleton';
import { FiSearch, FiSend, FiMessageSquare, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function MessagesPage() {
  const { user } = useAuth();
  const [followers, setFollowers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageTimeouts, setMessageTimeouts] = useState({});
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('messages');
  const [following, setFollowing] = useState([]);  
  const [filteredFollowing, setFilteredFollowing] = useState([]);
  const messagesEndRef = useRef(null);

  // Ephemeral
  const EPHEMERAL_TIMEOUT = 30000;

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const cleanupOldMessages = useCallback(() => {
    setMessages(prev => prev.filter(msg => {
      const age = Date.now() - new Date(msg.createdAt).getTime();
      return age < EPHEMERAL_TIMEOUT * 2;
    }));
  }, []);

  useEffect(() => {
    const interval = setInterval(cleanupOldMessages, 5000);
    return () => clearInterval(interval);
  }, [cleanupOldMessages]);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const targetUserId = urlParams.get('user');
    if (targetUserId && user) {
      loadConversation(targetUserId);
    }
  }, [user]);

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const [followersRes, followingRes, inboxRes] = await Promise.all([
        api.get(`/users/${user.username}/followers`),
        api.get(`/users/${user.username}/following`),
        api.get('/messages/inbox')
      ]);
      setFollowers(followersRes.data || []);
      setFollowing(followingRes.data || []);
      setFilteredFollowing(followingRes.data || []);
      setConversations(inboxRes.data || []);
    } catch (error) {
      console.error('Load data error:', error);
      toast.error('Failed to load messages');
      setFollowers([]);
      setFollowing([]);
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const filtered = following.filter(f => 
      f?.username?.toLowerCase().includes(search.toLowerCase()) ||
      f?.fullName?.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredFollowing(filtered);
  }, [search, following]);

  const loadConversation = async (userId) => {
    try {
      const { data } = await api.get(`/messages/${userId}`);
      const validMessages = (data || []).filter(msg => msg && msg.sender && msg.createdAt);
      setMessages(validMessages);
      
      const peer = [...followers, ...following, ...conversations.map(c => c.peer || c)].find(p => 
        p?._id === userId || p?.id === userId
      );
      if (peer) {
        setCurrentChat(peer);
        setTimeout(scrollToBottom, 100);
      }
    } catch (error) {
      console.error('Load conversation error:', error);
      toast.error('Failed to load messages');
      setMessages([]);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentChat || !user) return;

    const tempId = `temp-${Date.now()}`;
    const optimisticMessage = {
      _id: tempId,
      text: newMessage.trim(),
      sender: { _id: user._id },
      createdAt: new Date().toISOString()
    };

    setMessages(prev => [...prev, optimisticMessage]);
    setNewMessage('');
    scrollToBottom();

    try {
      await api.post(`/messages/${currentChat._id || currentChat.id}`, { text: newMessage.trim() });
      // Refetch full conversation
      await loadConversation(currentChat._id || currentChat.id);
    } catch (error) {
      console.error('Send error:', error);
      toast.error('Failed to send');
      setMessages(prev => prev.filter(msg => msg._id !== tempId));
    }
  };

  // Fade timeouts
  useEffect(() => {
    const timeouts = {};
    messages.forEach(msg => {
      if (msg?._id && !messageTimeouts[msg._id]) {
        timeouts[msg._id] = setTimeout(() => {
          setMessageTimeouts(prev => ({ ...prev, [msg._id]: true }));
        }, EPHEMERAL_TIMEOUT);
      }
    });
    return () => Object.values(timeouts).forEach(clearTimeout);
  }, [messages]);

  const filteredFollowers = followers.filter(f => 
    f?.username?.toLowerCase().includes(search.toLowerCase()) ||
    f?.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredConversations = conversations.filter(c => 
    c?.peer?.username?.toLowerCase().includes(search.toLowerCase()) ||
    c?.peer?.fullName?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading && !user) return <div className="h-screen flex items-center justify-center"><Skeleton type="user" count={3} /></div>;

  const MessageBubble = ({ msg, index }) => (
    <div 
      key={`${msg._id}-${index}`}
      className={`flex w-full mb-3 ${msg?.sender?._id === user?._id ? 'justify-end' : 'justify-start'}`}
      style={{ opacity: messageTimeouts[msg?._id] ? 0 : 1, transition: 'opacity 1s ease-out' }}
    >
      <div className={`max-w-[70vw] md:max-w-xs lg:max-w-md px-3 md:px-4 py-2 rounded-2xl shadow-sm ${
        msg?.sender?._id === user?._id 
          ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' 
          : 'bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white'
      }`}>
        <p className="text-xs md:text-sm whitespace-pre-wrap leading-relaxed">{msg?.text}</p>
        <p className="text-xs mt-1 opacity-75 text-right">
          {msg?.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row h-screen max-w-6xl mx-auto bg-gray-50 dark:bg-gray-900">
      {/* Mobile header */}
      <div className="lg:hidden p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 flex items-center gap-3">
        <FiMessageSquare className="text-gray-800 dark:text-gray-200" size={24} />
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 flex-1">Messages</h1>
        <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">Ephemeral</span>
      </div>

      {/* Sidebar */}
      <div className="w-full lg:w-80 flex flex-col border-r border-gray-200 dark:border-white bg-white dark:bg-black lg:flex lg:flex-col">
        {/* Mobile tabs */}
        <div className="lg:hidden p-4 sticky top-0 bg-white dark:bg-gray-850 z-10 border-b border-gray-200 dark:border-gray-700">
          <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            {[
              { key: 'messages', label: 'Messages', badge: filteredConversations.length },
              { key: 'following', label: 'Following', badge: filteredFollowing.length },
              { key: 'followers', label: 'Followers', badge: filteredFollowers.length }
            ].map(({ key, label, badge }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg transition-all ${tab === key 
                  ? 'bg-white shadow-sm text-blue-600' 
                  : 'text-gray-600 dark:text-gray-400 hover:text-blue-500'}`}
              >
                {label}
                {badge > 0 && <span className="ml-1 text-xs bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded-full">{badge}</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="p-4 sticky top-0 z-10 bg-white dark:bg-gray-850 border-b border-gray-200 dark:border-gray-700 lg:sticky lg:top-0">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400" size={18} />
            <input
              placeholder="Search messages..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-750 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 dark:focus:ring-blue-500 text-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {tab === 'messages' && filteredConversations.map(conv => (
            <button
              key={conv.peer?._id}
              onClick={() => loadConversation(conv.peer?._id)}
              className={`w-full flex gap-3 p-3 lg:p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all text-left ${
                currentChat?._id === conv.peer?._id ? 'bg-blue-50 dark:bg-blue-950/20 border-l-4 border-blue-500' : ''
              }`}
            >
              <img 
                src={conv.peer?.avatar || `https://ui-avatars.com/api/?name=${conv.peer?.username}`} 
                className="w-10 h-10 lg:w-12 lg:h-12 rounded-full object-cover flex-shrink-0" 
                alt="" 
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between">
                  <p className="font-semibold text-sm truncate">{conv.peer?.username}</p>
                  {conv.unreadCount > 0 && (
                    <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
                <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-400 truncate">{conv.lastMessage?.text}</p>
              </div>
            </button>
          ))}
          {/* Similar for following/followers with responsive sizing */}
          {tab !== 'messages' && (
            (tab === 'following' ? filteredFollowing : filteredFollowers).map(follower => (
              <button
                key={follower._id}
                onClick={() => loadConversation(follower._id)}
                className="w-full flex gap-3 p-3 lg:p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-left"
              >
                <img 
                  src={follower.avatar || `https://ui-avatars.com/api/?name=${follower.username}`} 
                  className="w-10 h-10 lg:w-12 lg:h-12 rounded-full object-cover flex-shrink-0" 
                  alt="" 
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{follower.username}</p>
                  <p className="text-xs lg:text-sm text-gray-600 dark:text-gray-400 truncate">{follower.fullName}</p>
                </div>
              </button>
            ))
          )}
          {(tab === 'messages' ? filteredConversations.length : 
            (tab === 'following' ? filteredFollowing.length : filteredFollowers.length)) === 0 && (
            <div className="text-center py-16 px-4 text-gray-500">
              <FiMessageSquare className="w-12 h-12 lg:w-16 lg:h-16 mx-auto mb-4 opacity-40" />
              <p className="text-lg font-semibold">No {tab === 'messages' ? 'messages' : tab}</p>
              <p className="text-sm mt-1 px-4 opacity-75">{tab === 'messages' ? 'Send ephemeral messages that disappear!' : 'No connections yet'}</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col min-h-0">
        {currentChat ? (
          <>
            {/* Chat Header */}
            <div className="p-4 lg:p-6 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3 bg-white dark:bg-gray-900 shrink-0">
              <img 
                src={currentChat.avatar || `https://ui-avatars.com/api/?name=${currentChat.username}`} 
                className="w-8 h-8 lg:w-10 lg:h-10 rounded-full object-cover" 
                alt="" 
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm lg:text-base truncate">{currentChat.username}</p>
                <p className="text-xs lg:text-sm text-gray-500 truncate">{currentChat.fullName}</p>
              </div>
              <span className="hidden lg:inline text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">Disappears 10min</span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-3 lg:space-y-4 bg-gradient-to-b from-gray-50/50 to-white dark:from-gray-900/50 dark:to-gray-800 min-h-0">
              {messages.map((msg, index) => (
                <MessageBubble key={`${msg._id}-${index}`} msg={msg} index={index} />
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="p-4 lg:p-6 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
              <div className="flex items-end gap-2 lg:gap-3">
                <textarea
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="Send ephemeral message (disappears in 30s)..."
                  rows="1"
                  className="flex-1 min-h-[40px] lg:min-h-[44px] max-h-20 lg:max-h-24 resize-none bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl px-3 lg:px-4 py-2 lg:py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 dark:focus:ring-blue-500 text-sm leading-relaxed"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="w-10 h-10 lg:w-11 lg:h-11 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-300 disabled:to-gray-400 flex items-center justify-center transition-all shadow-lg text-white flex-shrink-0"
                >
                  <FiSend size={18} className="lg:size-20" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 lg:p-12 text-gray-500 dark:text-gray-400">
            <div className="text-center max-w-md">
              <FiMessageSquare className="w-16 h-16 lg:w-20 lg:h-20 mx-auto mb-6 opacity-40" />
              <h3 className="text-xl lg:text-2xl font-semibold mb-3">Ephemeral Messages</h3>
              <p className="text-lg mb-6 opacity-75">Snapchat-style chats with followers</p>
              <p className="text-sm lg:text-base opacity-75 mb-8">Messages fade in 30s + auto-delete 10min</p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button 
                  onClick={() => setTab('following')}
                  className="px-6 py-2.5 bg-blue-500 text-white rounded-xl font-semibold hover:bg-blue-600 transition-all shadow-lg"
                >
                  Start Chatting
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const MessageBubble = ({ msg, index }) => (
  <div 
    className={`flex w-full mb-2 lg:mb-3 ${msg?.sender?._id === user?._id ? 'justify-end' : 'justify-start'}`}
    style={{ opacity: messageTimeouts[msg?._id] ? 0 : 1, transition: 'opacity 1s ease-out' }}
  >
    <div className={`max-w-[75vw] lg:max-w-xs xl:max-w-md px-2 lg:px-3 xl:px-4 py-1.5 lg:py-2 rounded-2xl shadow-sm ${
      msg?.sender?._id === user?._id 
        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white' 
        : 'bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white'
    }`}>
      <p className="text-xs lg:text-sm whitespace-pre-wrap leading-relaxed break-words">{msg?.text}</p>
      <p className="text-xs mt-1 opacity-75 text-right">
        {msg?.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ''}
      </p>
    </div>
  </div>
);

