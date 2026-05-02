import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import ProgressBar from './ProgressBar';
import { CareerPath } from '../types';

const PATH_EMOJIS: Record<string, string> = {
  'ai-engineer': '🤖',
  'quantum-computing-scientist': '⚛️',
  'automation-engineer': '🔧',
  'cloud-developer': '☁️',
  'machine-learning-engineer': '🧠',
};

interface CareerPathCardProps {
  path: CareerPath;
  progressData?: {
    completedModules: number;
    totalModules: number;
    percentage: number;
    isCompleted: boolean;
  };
}

export default function CareerPathCard({ path, progressData }: CareerPathCardProps) {
  const emoji = PATH_EMOJIS[path.slug] || '📚';
  const excerpt =
    path.description.length > 120 ? path.description.slice(0, 120) + '...' : path.description;
  const hasStarted = progressData && progressData.completedModules > 0;
  const isCompleted = progressData?.isCompleted;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-4xl">{emoji}</span>
          <div>
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">{path.title}</h3>
            {isCompleted && (
              <span className="text-xs text-green-600 font-medium">Completed!</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 px-2.5 py-1 rounded-full text-xs font-medium shrink-0">
          <Trophy className="w-3.5 h-3.5" />
          {path.pointsReward} pts
        </div>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400">{excerpt}</p>

      {progressData && (
        <ProgressBar
          value={progressData.percentage}
          label={`${progressData.completedModules}/${progressData.totalModules} modules`}
        />
      )}

      <Link
        to={`/career-paths/${path.slug}`}
        className="mt-auto inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 transition-colors"
      >
        {isCompleted ? 'Review Path' : hasStarted ? 'Continue' : 'Start'}
      </Link>
    </div>
  );
}
