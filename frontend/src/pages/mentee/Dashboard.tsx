import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Loader2, Trophy, Users, Map, Brain, ShoppingBag, MessageSquare, Star, Quote,
} from 'lucide-react';
import { api, getImageUrl } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import Avatar from '../../components/Avatar';
import ProgressBar from '../../components/ProgressBar';

// ─── Inspirational quotes from women in STEM ────────────────────────────────
const QUOTES = [
  {
    text: "I was taught that the way of progress was neither swift nor easy.",
    author: "Marie Curie",
    role: "Nobel Prize-winning Physicist & Chemist",
    emoji: "⚗️",
  },
  {
    text: "Girls are capable of doing everything men are capable of doing. Sometimes they have more imagination than men.",
    author: "Katherine Johnson",
    role: "NASA Mathematician — Hidden Figures",
    emoji: "🚀",
  },
  {
    text: "The question isn't who's going to let me; it's who is going to stop me.",
    author: "Ada Lovelace",
    role: "World's First Computer Programmer",
    emoji: "💻",
  },
  {
    text: "A ship in port is safe, but that is not what ships are built for.",
    author: "Grace Hopper",
    role: "Pioneer of Computer Programming & US Navy Rear Admiral",
    emoji: "⚓",
  },
  {
    text: "Science is not a boy's game, it's not a girl's game. It's everyone's game.",
    author: "Nichelle Nichols",
    role: "NASA Ambassador & STEM Advocate",
    emoji: "🌌",
  },
  {
    text: "The most courageous act is still to think for yourself. Aloud.",
    author: "Hedy Lamarr",
    role: "Inventor of Frequency-Hopping Spread Spectrum",
    emoji: "📡",
  },
  {
    text: "I never let anything or anyone stop me from pursuing my passion for science.",
    author: "Mae C. Jemison",
    role: "First African-American Woman in Space",
    emoji: "🛸",
  },
  {
    text: "Science and everyday life cannot and should not be separated.",
    author: "Rosalind Franklin",
    role: "Chemist who helped discover DNA's double helix",
    emoji: "🧬",
  },
];

// ─── Circular stat component ─────────────────────────────────────────────────
interface CircularStatProps {
  value: number;
  max: number;
  label: string;
  color: string;       // Tailwind stroke color class isn't usable in SVG; use hex
  trackColor: string;
  icon: React.ReactNode;
}

function CircularStat({ value, max, label, color, trackColor, icon }: CircularStatProps) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  const offset = circumference * (1 - pct);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24 flex items-center justify-center">
        <svg
          className="absolute inset-0 w-full h-full -rotate-90"
          viewBox="0 0 96 96"
        >
          {/* Track */}
          <circle cx="48" cy="48" r={radius} fill="none" stroke={trackColor} strokeWidth="8" />
          {/* Progress */}
          <circle
            cx="48" cy="48" r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.8s ease' }}
          />
        </svg>
        {/* Center content */}
        <div className="flex flex-col items-center z-10">
          <span className="text-xl font-bold text-gray-900 dark:text-white leading-none">{value}</span>
          <span className="mt-0.5">{icon}</span>
        </div>
      </div>
      <p className="text-xs font-medium text-gray-600 dark:text-gray-400 text-center leading-tight">
        {label}
      </p>
    </div>
  );
}

// ─── Quick actions ────────────────────────────────────────────────────────────
const quickActions = [
  { label: 'Find a Mentor', icon: Users, to: '/mentors', color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400' },
  { label: 'Career Quiz', icon: Brain, to: '/quiz', color: 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400' },
  { label: 'Prize Shop', icon: ShoppingBag, to: '/shop', color: 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400' },
  { label: 'Community', icon: MessageSquare, to: '/community', color: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400' },
];

// ─── Dashboard ────────────────────────────────────────────────────────────────
export default function MenteeDashboard() {
  const { user: authUser } = useAuthStore();

  // Pick a daily quote (changes each calendar day)
  const quote = useMemo(() => {
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86_400_000
    );
    return QUOTES[dayOfYear % QUOTES.length];
  }, []);

  const { data: raw, isLoading, isError } = useQuery({
    queryKey: ['menteeDashboard'],
    queryFn: () => api.getMenteeDashboard().then((r) => r.data.data),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (isError || !raw) {
    return (
      <div className="py-8 text-center text-red-500">Failed to load dashboard. Please refresh.</div>
    );
  }

  // ── Normalise API shape ──────────────────────────────────────────────────
  const points: number = raw.points ?? 0;
  const mentor = raw.mentor ?? null;
  const platformStats = raw.platformStats ?? {};
  const totalMentees: number = platformStats.totalMentees ?? 0;
  const totalMentors: number = platformStats.totalMentors ?? 0;
  const totalCompletedPaths: number = platformStats.totalCompletedPaths ?? 0;

  const activeCareerPath = raw.activeCareerPath
    ? {
        title: raw.activeCareerPath.path?.title ?? raw.activeCareerPath.title ?? '—',
        slug: raw.activeCareerPath.path?.slug ?? raw.activeCareerPath.slug ?? '',
        completedModules: raw.activeCareerPath.completedModules ?? 0,
        totalModules: raw.activeCareerPath.totalModules ?? 0,
        progress: raw.activeCareerPath.progress ?? raw.activeCareerPath.percentage ?? 0,
      }
    : null;

  const leaderboard: { id: string; name: string; points: number; avatarUrl: string | null }[] =
    raw.leaderboard ?? [];

  const chartData = leaderboard.map((u: any) => ({
    name: u.name.split(' ')[0],
    points: u.points,
  }));

  return (
    <div className="space-y-6">
      {/* ── Welcome card ────────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-brand-600 to-brand-800 rounded-xl p-6 text-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar
              src={getImageUrl(authUser?.avatarUrl)}
              name={authUser?.name ?? ''}
              size="lg"
              isVerified={authUser?.isVerified}
            />
            <div>
              <h1 className="text-xl font-bold">
                Welcome back, {authUser?.name?.split(' ')[0] ?? 'Student'}!
              </h1>
              <p className="text-blue-100 text-sm mt-0.5">Ready to continue your STEM journey?</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="flex items-center gap-1.5 justify-end">
              <Trophy className="w-5 h-5 text-yellow-300" />
              <span className="text-2xl font-bold">{points}</span>
            </div>
            <p className="text-blue-100 text-xs">points</p>
          </div>
        </div>

        {mentor && (
          <div className="mt-4 pt-4 border-t border-white/20 flex items-center gap-3">
            <Avatar src={getImageUrl(mentor.avatarUrl)} name={mentor.name} size="sm" isVerified={mentor.isVerified} />
            <div>
              <p className="text-xs text-blue-100">Your Mentor</p>
              <p className="font-medium">{mentor.name}</p>
            </div>
          </div>
        )}
      </div>

      {/* ── Stats + Active path ──────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Circular stats */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-6 text-center">
            Platform at a Glance
          </h2>
          <div className="flex items-center justify-around">
            <CircularStat
              value={totalMentees}
              max={Math.max(totalMentees, 20)}
              label="Students Registered"
              color="#2563eb"
              trackColor="#dbeafe"
              icon={<Users className="w-4 h-4 text-blue-500" />}
            />
            <CircularStat
              value={totalMentors}
              max={Math.max(totalMentors, 10)}
              label="Expert Mentors"
              color="#16a34a"
              trackColor="#dcfce7"
              icon={<Star className="w-4 h-4 text-green-500 fill-green-500" />}
            />
            <CircularStat
              value={totalCompletedPaths}
              max={Math.max(totalCompletedPaths, 15)}
              label="Career Paths Completed"
              color="#9333ea"
              trackColor="#f3e8ff"
              icon={<Trophy className="w-4 h-4 text-purple-500" />}
            />
          </div>
        </div>

        {/* Active career path */}
        {activeCareerPath ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900 dark:text-white">Active Career Path</h2>
              <Link
                to={`/career-paths/${activeCareerPath.slug}`}
                className="text-sm text-brand-600 font-medium hover:text-brand-700"
              >
                Continue →
              </Link>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                {activeCareerPath.title}
              </p>
              <ProgressBar
                value={activeCareerPath.progress}
                label={`${activeCareerPath.completedModules}/${activeCareerPath.totalModules} modules`}
              />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-center">
              <div className="bg-brand-50 dark:bg-brand-900/20 rounded-lg p-3">
                <p className="text-2xl font-bold text-brand-700 dark:text-brand-300">
                  {activeCareerPath.completedModules}
                </p>
                <p className="text-xs text-brand-500 mt-0.5">Done</p>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                <p className="text-2xl font-bold text-gray-700 dark:text-gray-300">
                  {activeCareerPath.totalModules - activeCareerPath.completedModules}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">Remaining</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 flex flex-col items-center justify-center text-center gap-3">
            <Map className="w-10 h-10 text-gray-300" />
            <p className="text-gray-500 dark:text-gray-400 text-sm">No active career path yet</p>
            <Link
              to="/quiz"
              className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700"
            >
              Take Career Quiz
            </Link>
          </div>
        )}
      </div>

      {/* ── Inspirational quote ──────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-100 dark:border-purple-800/40 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="text-3xl shrink-0">{quote.emoji}</div>
          <div className="flex-1">
            <div className="flex items-start gap-2 mb-2">
              <Quote className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <p className="text-gray-800 dark:text-gray-200 font-medium italic leading-relaxed">
                "{quote.text}"
              </p>
            </div>
            <div className="ml-6">
              <p className="text-sm font-semibold text-purple-700 dark:text-purple-300">
                — {quote.author}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{quote.role}</p>
            </div>
          </div>
        </div>
        <p className="text-right text-xs text-purple-400 dark:text-purple-500 mt-3">
          ✨ Women in STEM — daily inspiration
        </p>
      </div>

      {/* ── Leaderboard ──────────────────────────────────────────────────── */}
      {leaderboard.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="font-semibold text-gray-900 dark:text-white mb-5">
            Top Mentees Leaderboard
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="points" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>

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
                  {leaderboard.map((entry: any, i: number) => {
                    const isCurrentUser = authUser?.id === entry.id;
                    return (
                      <tr
                        key={entry.id}
                        className={`border-b border-gray-50 dark:border-gray-700/50 ${
                          isCurrentUser ? 'bg-brand-50 dark:bg-brand-900/20 font-semibold' : ''
                        }`}
                      >
                        <td className="py-2 text-gray-500">
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                        </td>
                        <td className="py-2">
                          <div className="flex items-center gap-2">
                            <Avatar src={getImageUrl(entry.avatarUrl)} name={entry.name} size="sm" />
                            <span className="text-gray-900 dark:text-white">{entry.name}</span>
                            {isCurrentUser && (
                              <span className="text-xs text-brand-600">(you)</span>
                            )}
                          </div>
                        </td>
                        <td className="py-2 text-right font-medium text-gray-900 dark:text-white">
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

      {/* ── Quick actions ────────────────────────────────────────────────── */}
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
