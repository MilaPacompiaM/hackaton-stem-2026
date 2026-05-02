import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ChevronRight, ChevronLeft, Brain, Trophy } from 'lucide-react';
import { api } from '../../api/client';
import { CareerPath } from '../../types';
import { useToast } from '../../hooks/useToast';

interface QuizOption {
  id: string;
  text: string;
}

interface QuizQuestion {
  id: number;
  text: string;
  options: QuizOption[];
}

interface QuizResult {
  recommendation: CareerPath;
}

const PATH_EMOJIS: Record<string, string> = {
  'ai-engineer': '🤖',
  'quantum-computing-scientist': '⚛️',
  'automation-engineer': '🔧',
  'cloud-developer': '☁️',
  'machine-learning-engineer': '🧠',
};

export default function Quiz() {
  const toast = useToast();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<QuizResult | null>(null);

  const { data: questionsData, isLoading } = useQuery({
    queryKey: ['quiz-questions'],
    queryFn: () => api.getQuizQuestions().then((r) => r.data),
  });

  const submitMutation = useMutation({
    mutationFn: (submittedAnswers: { questionId: number; optionId: string }[]) =>
      api.submitQuiz(submittedAnswers),
    onSuccess: (response) => {
      setResult(response.data.data);
    },
    onError: () => toast.error('Failed to submit quiz. Please try again.'),
  });

  const questions: QuizQuestion[] = questionsData?.data ?? [];
  const total = questions.length;
  const current = questions[currentIndex];
  const selectedOption = current ? answers[current.id] : null;
  const progress = total > 0 ? Math.round(((currentIndex + 1) / total) * 100) : 0;

  const handleSelect = (optionId: string) => {
    if (!current) return;
    setAnswers((prev) => ({ ...prev, [current.id]: optionId }));
  };

  const handleNext = () => {
    if (currentIndex < total - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      const submittedAnswers = questions.map((q) => ({
        questionId: q.id,
        optionId: answers[q.id] ?? '',
      }));
      submitMutation.mutate(submittedAnswers);
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  };

  if (isLoading) {
    return (
      <div className="p-8 flex justify-center">
        <div className="animate-pulse space-y-4 max-w-xl w-full">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-14 bg-gray-200 dark:bg-gray-700 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (result) {
    const path = result.recommendation;
    const emoji = PATH_EMOJIS[path?.slug] ?? '📚';
    return (
      <div className="p-6 md:p-8 max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand-100 dark:bg-brand-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-8 h-8 text-brand-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Quiz Complete!</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Based on your answers, we recommend:
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-brand-300 dark:border-brand-700 ring-2 ring-brand-200 dark:ring-brand-800 p-8 text-center mb-6">
          <span className="text-6xl block mb-4">{emoji}</span>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">{path?.title}</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed mb-4">
            {path?.description}
          </p>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 text-sm font-semibold rounded-full">
            ⭐ {path?.pointsReward} points on completion
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            to={`/career-paths/${path?.slug}`}
            className="flex-1 text-center py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-colors"
          >
            Start this Path
          </Link>
          <Link
            to="/career-paths"
            className="flex-1 text-center py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Explore All Paths
          </Link>
        </div>

        <div className="text-center mt-4">
          <button
            onClick={() => {
              setAnswers({});
              setCurrentIndex(0);
              setResult(null);
            }}
            className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            Retake the quiz
          </button>
        </div>
      </div>
    );
  }

  if (total === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-gray-500">No quiz questions available.</p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/30 rounded-full flex items-center justify-center">
            <Brain className="w-5 h-5 text-brand-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">Career Path Quiz</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Question {currentIndex + 1} of {total}
            </p>
          </div>
        </div>

        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-1">
          <div
            className="bg-brand-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-5">
          {current?.text}
        </h2>

        <div className="space-y-3">
          {current?.options.map((option) => {
            const selected = selectedOption === option.id;
            return (
              <button
                key={option.id}
                onClick={() => handleSelect(option.id)}
                className={`w-full text-left px-4 py-3.5 rounded-xl border-2 transition-all font-medium text-sm ${
                  selected
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300'
                    : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:border-brand-300 hover:bg-brand-50 dark:hover:bg-brand-900/10'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center text-xs font-bold ${
                      selected
                        ? 'border-brand-500 bg-brand-500 text-white'
                        : 'border-gray-300 dark:border-gray-600 text-gray-400'
                    }`}
                  >
                    {option.id.toUpperCase()}
                  </span>
                  {option.text}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={handleBack}
          disabled={currentIndex === 0}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <button
          onClick={handleNext}
          disabled={!selectedOption || submitMutation.isPending}
          className="flex items-center gap-1.5 px-5 py-2.5 bg-brand-600 text-white rounded-lg font-semibold text-sm hover:bg-brand-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {submitMutation.isPending
            ? 'Submitting...'
            : currentIndex === total - 1
            ? 'Get Results'
            : 'Next'}
          {!submitMutation.isPending && <ChevronRight className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
