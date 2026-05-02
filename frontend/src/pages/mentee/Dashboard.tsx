import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Loader2,
  Trophy,
  Users,
  Map,
  Brain,
  ShoppingBag,
  MessageSquare,
  Star,
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import Avatar from '../../components/Avatar';
import ProgressBar from '../../components/ProgressBar';

interface DashboardData {
  user: {
    id: string;
    name: string;
    points: number;
    avatarUrl: string | null;
    isVerified: boolean;
  };
  mentor: {
    id: string;
    name: string;
    avatarUrl: string | null;
    isVerified: boolean;
  } | null;
  activeCareerPath: {
    title: string;
    slug: string;
    completedModules: number;
    totalModules: number;
    percentage: number;
  } | null;
  stats: {
    totalMentees: number;
    totalMentors: number;
    completedPaths: number;
  };
  leaderboard: {
    id: string;
    name: string;
    points: number;
    avatarUrl: string | null;
  }[];
}

const quickActions = [
  { label: 'Find a Mentor', icon: Users, to: '/mentors', color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' },
  { label: 'Career Quiz', icon: Brain, to: '/quiz', color: 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400' },
  { label: 'Prize Shop', icon: ShoppingBag, to: '/shop', color: 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400' },
  { label: 'Community', icon: MessageSquare, to: '/community', color: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400' },
];

export default function MenteeDashboard() {
  const { user: authUser } = useAuthStore();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['menteeDashboard'],
    queryFn: () => api.getMenteeDashboard().then((r) => r.data.data as DashboardData),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="py-8 text-center text-red-500">Failed to load dashboard.</div>
    );
  }

  const chartData = data.leaderboard.map((u, i) => ({
    name: u.name.split(' ')[0],
    points: u.points,
    rank: i + 1,
  }));

  return (
    <div className="space-y-6">
      {/* Welcome card */}
      <div className="bg-gradient-to-r from-brand-600 to-brand-800 rounded-xl p-6 text-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar
              src={data.user.avatarUrl}
              name={data.user.name}
              size="lg"
              isVerified={data.user.isVerified}
            />
            <div>
              <h1 className="text-xl font-bold">Welcome back, {data.user.name.split(' ')[0]}!</h1>
              <p className="text-blue-100 text-sm mt-0.5">Ready to continue your STEM journey?</p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1.5 justify-end">
              <Trophy className="w-5 h-5 text-yellow-300" />
              <span className="text-2xl font-bold">{data.user.points}</span>
            </div>
            <p className="text-blue-100 text-xs">points</p>
          </div>
        </div>

        {data.mentor && (
          <div className="mt-4 pt-4 border-t border-white/20 flex items-center gap-3">
            <Avatar src={data.mentor.avatarUrl} name={data.mentor.name} size="sm" />
            <div>
              <p className="text-xs text-blue-100">Your Mentor</p>
              <p className="font-medium">{data.mentor.name}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Career path progress */}
        {data.activeCareerPath ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 dark:text-white">Active Career Path</h2>
              <Link
                to={`/career-paths/${data.activeCareerPath.slug}`}
                className="text-sm text-brand-600 font-medium hover:text-brand-700"
              >
                Continue →
              </Link>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
              {data.activeCareerPath.title}
            </p>
            <ProgressBar
              value={data.activeCareerPath.percentage}
              label={`${data.activeCareerPath.completedModules}/${data.activeCareerPath.totalModules} modules`}
            />
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 flex flex-col items-center justify-center text-center gap-3">
            <Map className="w-10 h-10 text-gray-300" />
            <p className="text-gray-500 dark:text-gray-400 text-sm">No active career path yet</p>
            <Link
              to="/career-paths"
              className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700"
            >
              Explore Paths
            </Link>
          </div>
        )}

        {/* Platform stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total Mentees', value: data.stats.totalMentees, icon: Users, color: 'text-blue-600' },
            { label: 'Total Mentors', value: data.stats.totalMentors, icon: Star, color: 'text-green-600' },
            { label: 'Paths Completed', value: data.stats.completedPaths, icon: Map, color: 'text-purple-600' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 text-center"
            >
              <Icon className={`w-6 h-6 ${color} mx-auto mb-2`} />
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Leaderboard */}
      {data.leaderboard.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-5">
            Top Mentees Leaderboard
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart */}
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="points" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 dark:text-gray-400 text-xs border-b border-gray-100 dark:border-gray-700">
                    <th className="pb-2 font-medium">Rank</th>
                    <th className="pb-2 font-medium">Name</th>
                    <th className="pb-2 font-medium text-right">Points</th>
                  </tr>
                </thead>
                <tbody>
                  {data.leaderboard.map((entry, i) => {
                    const isCurrentUser = authUser?.id === entry.id;
                    return (
                      <tr
                        key={entry.id}
                        className={`border-b border-gray-50 dark:border-gray-700/50 ${
                          isCurrentUser
                            ? 'bg-brand-50 dark:bg-brand-900/20 font-semibold'
                            : ''
                        }`}
                      >
                        <td className="py-2 text-gray-500">
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                        </td>
                        <td className="py-2 flex items-center gap-2">
                          <Avatar src={entry.avatarUrl} name={entry.name} size="sm" />
                          <span className="text-gray-900 dark:text-white">{entry.name}</span>
                          {isCurrentUser && (
                            <span className="text-xs text-brand-600">(you)</span>
                          )}
                        </td>
                        <td className="py-2 text-right text-gray-900 dark:text-white">
                          {entry.points}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div>
        <h2 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {quickActions.map(({ label, icon: Icon, to, color }) => (
            <Link
              key={to}
              to={to}
              className={`${color} rounded-xl p-4 flex flex-col items-center gap-2 text-center hover:opacity-80 transition-opacity`}
            >
              <Icon className="w-7 h-7" />
              <span className="text-sm font-medium">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
