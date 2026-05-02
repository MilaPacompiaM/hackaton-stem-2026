import { Link, Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Users, GraduationCap, Map, ArrowRight, CheckCircle } from 'lucide-react';
import { api } from '../api/client';
import { useAuthStore } from '../store/authStore';
import CareerPathCard from '../components/CareerPathCard';
import { CareerPath } from '../types';

interface Stats {
  totalMentees: number;
  totalMentors: number;
  completedPaths: number;
}

const ROLE_HOME: Record<string, string> = {
  MENTEE: '/dashboard',
  ADMIN: '/admin/mentees',
  MENTOR: '/mentors',
};

export default function Landing() {
  const user = useAuthStore((s) => s.user);
  if (user && user.status === 'ACTIVE') {
    return <Navigate to={ROLE_HOME[user.role] ?? '/dashboard'} replace />;
  }
  const { data: statsData } = useQuery({
    queryKey: ['publicStats'],
    queryFn: () => api.getPublicStats().then((r) => r.data.data as Stats),
  });

  const { data: pathsData } = useQuery({
    queryKey: ['careerPaths'],
    queryFn: () => api.getCareerPaths().then((r) => r.data.data as CareerPath[]),
  });

  const paths = pathsData?.slice(0, 3) ?? [];

  const steps = [
    {
      icon: GraduationCap,
      title: 'Register as a Student',
      desc: 'Create your account and tell us about your STEM interests.',
    },
    {
      icon: CheckCircle,
      title: 'Get Approved',
      desc: 'Our team reviews your application and approves your account.',
    },
    {
      icon: Users,
      title: 'Find a Mentor',
      desc: 'Browse verified STEM professionals and request a mentor.',
    },
    {
      icon: Map,
      title: 'Start Learning',
      desc: 'Follow career paths, complete modules, and earn points.',
    },
  ];

  return (
    <div className="bg-white dark:bg-gray-950">
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-600 to-brand-900 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
            Connect with STEM Mentors,{' '}
            <span className="text-blue-200">Shape Your Future</span>
          </h1>
          <p className="text-lg sm:text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            STEMentor pairs high school students with verified STEM professionals. Explore career
            paths, get personalised guidance, and build the skills you need to thrive.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/register"
              className="px-8 py-4 bg-white text-brand-700 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-colors shadow-lg"
            >
              Register as a Student
            </Link>
            <Link
              to="/mentors"
              className="px-8 py-4 border-2 border-white text-white rounded-xl font-semibold text-lg hover:bg-white/10 transition-colors"
            >
              Browse Mentors
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      {statsData && (
        <section className="py-12 bg-brand-50 dark:bg-gray-900">
          <div className="max-w-4xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            <div>
              <p className="text-4xl font-bold text-brand-600">{statsData.totalMentees}</p>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Students Registered</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-brand-600">{statsData.totalMentors}</p>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Expert Mentors</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-brand-600">{statsData.completedPaths || '0'}</p>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Career Paths Completed</p>
            </div>
          </div>
        </section>
      )}

      {/* Featured career paths */}
      {paths.length > 0 && (
        <section className="py-16 px-4 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Career Paths</h2>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Explore structured learning journeys in top STEM fields
              </p>
            </div>
            <Link
              to="/register"
              className="hidden sm:flex items-center gap-2 text-brand-600 font-medium hover:text-brand-700"
            >
              View all paths <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {paths.map((path) => (
              <CareerPathCard key={path.id} path={path} />
            ))}
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="py-16 px-4 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={i} className="flex flex-col items-center text-center gap-3">
                  <div className="w-14 h-14 bg-brand-100 dark:bg-brand-900 rounded-xl flex items-center justify-center">
                    <Icon className="w-7 h-7 text-brand-600" />
                  </div>
                  <div className="w-7 h-7 bg-brand-600 text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                    {i + 1}
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{step.title}</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA footer */}
      <section className="py-16 px-4 text-center bg-brand-600">
        <h2 className="text-2xl font-bold text-white mb-4">Ready to begin your STEM journey?</h2>
        <p className="text-blue-100 mb-8">Join hundreds of students already on the platform.</p>
        <Link
          to="/register"
          className="inline-flex items-center gap-2 px-8 py-4 bg-white text-brand-700 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-colors shadow-lg"
        >
          Get Started Free <ArrowRight className="w-5 h-5" />
        </Link>
      </section>
    </div>
  );
}
