import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, Circle, Clock, ArrowLeft, Trophy } from 'lucide-react';
import { api } from '../../api/client';
import { CareerPath, CareerPathModule } from '../../types';
import { useToast } from '../../hooks/useToast';

const PATH_EMOJIS: Record<string, string> = {
  'ai-engineer': '🤖',
  'quantum-computing-scientist': '⚛️',
  'automation-engineer': '🔧',
  'cloud-developer': '☁️',
  'machine-learning-engineer': '🧠',
};

export default function CareerPathDetail() {
  const { slug } = useParams<{ slug: string }>();
  const qc = useQueryClient();
  const toast = useToast();
  const [celebrating, setCelebrating] = useState(false);
  const [lastPointsEarned, setLastPointsEarned] = useState(0);

  const { data: pathData, isLoading: pathLoading } = useQuery({
    queryKey: ['career-path', slug],
    queryFn: () => api.getCareerPath(slug!).then((r) => r.data),
    enabled: !!slug,
  });

  const { data: progressData } = useQuery({
    queryKey: ['career-path-progress', slug],
    queryFn: () => api.getCareerPathProgress(slug!).then((r) => r.data),
    enabled: !!slug,
  });

  const completeMutation = useMutation({
    mutationFn: (moduleId: number) => api.completeModule(slug!, moduleId),
    onSuccess: (response) => {
      const result = response.data;
      qc.invalidateQueries({ queryKey: ['career-path-progress', slug] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });

      if (result.data?.pathCompleted) {
        setLastPointsEarned(result.data.pointsEarned ?? 0);
        setCelebrating(true);
        toast.success(`🎉 Path completed! You earned ${result.data.pointsEarned} points!`);
      } else {
        toast.success('Module completed!');
      }
    },
    onError: () => toast.error('Failed to mark module as complete'),
  });

  if (pathLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4 max-w-3xl">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
        </div>
      </div>
    );
  }

  const path: CareerPath & { modules: CareerPathModule[] } = pathData?.data;
  if (!path) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">Career path not found.</p>
        <Link to="/career-paths" className="text-brand-600 hover:underline mt-2 inline-block">
          Back to Career Paths
        </Link>
      </div>
    );
  }

  const completedIds: number[] = progressData?.data?.completedModuleIds ?? [];
  const percentComplete: number = progressData?.data?.percentComplete ?? 0;
  const totalModules = path.modules?.length ?? 0;
  const completedCount = completedIds.length;
  const emoji = PATH_EMOJIS[path.slug] ?? '📚';
  const allDone = totalModules > 0 && completedCount === totalModules;

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto">
      {celebrating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 text-center shadow-2xl">
            <div className="text-6xl mb-4">🎉</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Path Complete!
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              You've completed{' '}
              <span className="font-semibold text-gray-900 dark:text-white">{path.title}</span> and
              earned{' '}
              <span className="font-bold text-yellow-500">{lastPointsEarned} points</span>!
            </p>
            <div className="flex gap-3 justify-center">
              <Link
                to="/shop"
                onClick={() => setCelebrating(false)}
                className="px-5 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors"
              >
                Spend Points
              </Link>
              <button
                onClick={() => setCelebrating(false)}
                className="px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      <Link
        to="/career-paths"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Career Paths
      </Link>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <div className="flex items-start gap-4">
          <span className="text-5xl">{emoji}</span>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{path.title}</h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-xs font-semibold rounded-full">
                ⭐ {path.pointsReward} pts on completion
              </span>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
              {path.description}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-2">
            <span>
              {completedCount}/{totalModules} modules completed
            </span>
            <span className="font-medium">{percentComplete}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
            <div
              className="bg-brand-600 h-3 rounded-full transition-all"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
          {allDone && (
            <div className="mt-3 flex items-center gap-2 text-green-600 dark:text-green-400 font-medium text-sm">
              <Trophy className="w-4 h-4" />
              Path completed!
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Modules</h2>
        {(path.modules ?? []).sort((a, b) => a.order - b.order).map((module) => {
          const done = completedIds.includes(module.id);
          const pending = completeMutation.isPending && completeMutation.variables === module.id;
          return (
            <div
              key={module.id}
              className={`bg-white dark:bg-gray-800 rounded-xl border p-5 flex gap-4 transition-all ${
                done
                  ? 'border-green-300 dark:border-green-800 bg-green-50 dark:bg-green-900/10'
                  : 'border-gray-200 dark:border-gray-700 hover:border-brand-300'
              }`}
            >
              <button
                onClick={() => !done && completeMutation.mutate(module.id)}
                disabled={done || pending}
                className={`mt-0.5 flex-shrink-0 transition-colors ${
                  done
                    ? 'text-green-500 cursor-default'
                    : 'text-gray-400 hover:text-brand-600 cursor-pointer'
                }`}
                title={done ? 'Completed' : 'Mark as complete'}
              >
                {done ? (
                  <CheckCircle className="w-6 h-6" />
                ) : (
                  <Circle className="w-6 h-6" />
                )}
              </button>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <h3
                    className={`font-semibold ${
                      done ? 'text-green-700 dark:text-green-400 line-through' : 'text-gray-900 dark:text-white'
                    }`}
                  >
                    {module.title}
                  </h3>
                  <span className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock className="w-3.5 h-3.5" />
                    {module.estimatedHours}h
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                  {module.description}
                </p>
                {!done && (
                  <button
                    onClick={() => completeMutation.mutate(module.id)}
                    disabled={pending}
                    className="mt-3 text-xs px-3 py-1.5 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-60"
                  >
                    {pending ? 'Saving...' : 'Mark Complete'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
