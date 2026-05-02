import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { CareerPath } from '../../types';
import { useAuthStore } from '../../store/authStore';

const PATH_EMOJIS: Record<string, string> = {
  'ai-engineer': '🤖',
  'quantum-computing-scientist': '⚛️',
  'automation-engineer': '🔧',
  'cloud-developer': '☁️',
  'machine-learning-engineer': '🧠',
};

export default function CareerPaths() {
  const user = useAuthStore((s) => s.user);

  const { data: pathsData, isLoading } = useQuery({
    queryKey: ['career-paths'],
    queryFn: () => api.getCareerPaths().then((r) => r.data),
  });

  const { data: dashData } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.getMenteeDashboard().then((r) => r.data),
  });

  const paths: CareerPath[] = pathsData?.data ?? [];
  const activeSlug = dashData?.data?.activeCareerPath?.path?.slug;

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl h-56" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Career Paths</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Explore STEM career paths and earn points by completing modules.
        </p>
      </div>

      {!activeSlug && (
        <div className="mb-6 p-4 bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800 rounded-xl flex items-center gap-3">
          <span className="text-2xl">💡</span>
          <div>
            <p className="font-medium text-brand-800 dark:text-brand-200">Not sure where to start?</p>
            <p className="text-sm text-brand-600 dark:text-brand-300">
              Take the{' '}
              <Link to="/quiz" className="underline font-medium">
                career quiz
              </Link>{' '}
              to get a personalised recommendation.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {paths.map((path) => {
          const isActive = path.slug === activeSlug;
          const progress = isActive ? dashData?.data?.activeCareerPath?.progress : 0;
          const completedModules = isActive ? dashData?.data?.activeCareerPath?.completedModules : 0;
          const totalModules = isActive ? dashData?.data?.activeCareerPath?.totalModules : (path as any).moduleCount ?? 5;
          const emoji = PATH_EMOJIS[path.slug] ?? '📚';

          return (
            <div
              key={path.id}
              className={`bg-white dark:bg-gray-800 rounded-xl border shadow-sm overflow-hidden flex flex-col transition-all hover:shadow-md ${
                isActive ? 'border-brand-400 ring-2 ring-brand-200 dark:ring-brand-800' : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="p-6 flex-1">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-4xl">{emoji}</span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs font-semibold rounded-full">
                    ⭐ {path.pointsReward} pts
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{path.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3 leading-relaxed">
                  {path.description}
                </p>
              </div>

              {isActive && progress !== undefined && (
                <div className="px-6 pb-3">
                  <div className="flex justify-between text-xs text-gray-500 mb-1">
                    <span>{completedModules}/{totalModules} modules</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-brand-600 h-2 rounded-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="px-6 pb-6">
                <Link
                  to={`/career-paths/${path.slug}`}
                  className={`block text-center w-full py-2.5 rounded-lg font-medium text-sm transition-colors ${
                    isActive
                      ? 'bg-brand-600 text-white hover:bg-brand-700'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {isActive ? 'Continue' : progress ? 'Resume' : 'Start Path'}
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-12 bg-gradient-to-r from-brand-600 to-brand-700 rounded-xl p-6 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold">Need guidance?</h3>
            <p className="text-brand-100 text-sm mt-1">
              Take our 12-question quiz to get a personalised career path recommendation.
            </p>
          </div>
          <Link
            to="/quiz"
            className="whitespace-nowrap px-5 py-2.5 bg-white text-brand-600 rounded-lg font-semibold hover:bg-brand-50 transition-colors"
          >
            Take the Quiz
          </Link>
        </div>
      </div>
    </div>
  );
}
