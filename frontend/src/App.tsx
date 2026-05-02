import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import MenteeLayout from './layouts/MenteeLayout';
import AdminLayout from './layouts/AdminLayout';

// Public pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Pending from './pages/Pending';
import MentorList from './pages/mentors/MentorList';
import MentorProfile from './pages/mentors/MentorProfile';
import PostList from './pages/community/PostList';
import PostDetail from './pages/community/PostDetail';

// Mentee pages
import MenteeDashboard from './pages/mentee/Dashboard';
import MenteeProfile from './pages/mentee/Profile';
import CareerPaths from './pages/mentee/CareerPaths';
import CareerPathDetail from './pages/mentee/CareerPathDetail';
import Quiz from './pages/mentee/Quiz';
import Shop from './pages/mentee/Shop';

// Admin pages
import AdminMentees from './pages/admin/MenteeApproval';
import AdminPrizes from './pages/admin/PrizeManagement';

function RequireMentee({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (user.status === 'PENDING') return <Navigate to="/pending" replace />;
  if (user.role !== 'MENTEE') return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/pending" element={<Pending />} />
          <Route path="/mentors" element={<MentorList />} />
          <Route path="/mentors/:id" element={<MentorProfile />} />
          <Route path="/community" element={<PostList />} />
          <Route path="/community/:id" element={<PostDetail />} />
        </Route>

        <Route
          element={
            <RequireMentee>
              <MenteeLayout />
            </RequireMentee>
          }
        >
          <Route path="/dashboard" element={<MenteeDashboard />} />
          <Route path="/profile" element={<MenteeProfile />} />
          <Route path="/career-paths" element={<CareerPaths />} />
          <Route path="/career-paths/:slug" element={<CareerPathDetail />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/shop" element={<Shop />} />
        </Route>

        <Route
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route path="/admin/mentees" element={<AdminMentees />} />
          <Route path="/admin/prizes" element={<AdminPrizes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
