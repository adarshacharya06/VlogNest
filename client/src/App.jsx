import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import FeedPage from './pages/FeedPage';
import ExplorePage from './pages/ExplorePage';
import ProfilePage from './pages/ProfilePage';
import ReelsPage from './pages/ReelsPage';
import PostPage from './pages/PostPage';
import NotificationsPage from './pages/NotificationsPage';
import SearchPage from './pages/SearchPage';
import EditProfilePage from './pages/EditProfilePage';
import MessagesPage from './pages/MessagesPage';
import StoriesPage from './pages/StoriesPage';
import SavedPage from './pages/SavedPage';
import CreatePostPage from './pages/CreatePostPage';
import BudgetCalculatorPage from './pages/BudgetCalculatorPage';
import BudgetPostsPage from './pages/BudgetPostsPage';
import BudgetPostDetail from './pages/BudgetPostDetail';
import ExperiencePostsPage from './pages/ExperiencePostsPage';
import ExperiencePostDetail from './pages/ExperiencePostDetail';
import CollabsPage from './pages/CollabsPage';
import NotFoundPage from './pages/NotFoundPage';
import ErrorBoundary from './components/ErrorBoundary';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user } = useAuth();
  return !user ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <ErrorBoundary>
        <BrowserRouter>
          <Toaster position="top-center" toastOptions={{ style: { background: '#333', color: '#fff' } }} />
          <Routes>
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
            <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
              <Route index element={<FeedPage />} />
              <Route path="explore" element={<ExplorePage />} />
              <Route path="budget-posts" element={<BudgetPostsPage />} />
              <Route path="budget-posts/:id" element={<BudgetPostDetail />} />
              <Route path="experience-posts" element={<ExperiencePostsPage />} />
              <Route path="experience-posts/:id" element={<ExperiencePostDetail />} />
              <Route path="collabs" element={<CollabsPage />} />
              <Route path="budget-calculator" element={<BudgetCalculatorPage />} />
              <Route path="create" element={<CreatePostPage />} />
              <Route path="create/:type" element={<CreatePostPage />} />
              <Route path="reels" element={<ReelsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="search" element={<SearchPage />} />
              <Route path="messages" element={<MessagesPage />} />
              <Route path="stories" element={<StoriesPage />} />
              <Route path="saved" element={<SavedPage />} />
              <Route path="accounts/edit" element={<EditProfilePage />} />
              <Route path="p/:id" element={<PostPage />} />
              <Route path=":username" element={<ProfilePage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </ErrorBoundary>
    </AuthProvider>
  );
}
