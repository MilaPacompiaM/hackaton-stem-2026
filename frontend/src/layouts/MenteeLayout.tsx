import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  Users,
  Map,
  Brain,
  ShoppingBag,
  MessageSquare,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import ToastContainer from '../components/ToastContainer';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/profile', label: 'My Profile', icon: User },
  { to: '/mentors', label: 'Find a Mentor', icon: Users },
  { to: '/career-paths', label: 'Career Paths', icon: Map },
  { to: '/quiz', label: 'Career Quiz', icon: Brain },
  { to: '/shop', label: 'Prize Shop', icon: ShoppingBag },
  { to: '/community', label: 'Community', icon: MessageSquare },
];

export default function MenteeLayout() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col">
      <Navbar />
      <div className="flex flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 gap-6">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-56 shrink-0">
          <nav className="flex flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-600 text-white'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
