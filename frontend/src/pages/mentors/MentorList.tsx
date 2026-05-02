import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Loader2, Filter } from 'lucide-react';
import { api } from '../../api/client';
import MentorCard from '../../components/MentorCard';

const INTERESTS = [
  'Artificial Intelligence',
  'Robotics',
  'Quantum Computing',
  'Data Science',
  'Cybersecurity',
  'Biomedical Engineering',
  'Space & Astronomy',
  'Environmental Science',
  'Mathematics',
  'Chemistry',
  'Physics',
  'Software Engineering',
  'Cloud Computing',
  'Machine Learning',
  'Nanotechnology',
  'Genetics & Biotechnology',
  'Electrical Engineering',
  'Game Development',
];

interface Mentor {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  isVerified: boolean;
  interests: { id: number; name: string }[];
  menteeCount?: number;
}

export default function MentorList() {
  const [search, setSearch] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['mentors', search, selectedInterests, page],
    queryFn: () =>
      api
        .getMentors({
          search: search || undefined,
          interests: selectedInterests.length ? selectedInterests.join(',') : undefined,
          page,
        })
        .then((r) => r.data),
    placeholderData: (prev) => prev,
  });

  const mentors: Mentor[] = data?.data?.mentors ?? data?.data ?? [];
  const total: number = data?.data?.total ?? mentors.length;
  const perPage = 12;
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  const toggleInterest = (name: string) => {
    setPage(1);
    setSelectedInterests((prev) =>
      prev.includes(name) ? prev.filter((i) => i !== name) : [...prev, name]
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Find a Mentor</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Browse verified STEM professionals ready to guide you
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Filters sidebar */}
        <aside className="lg:w-56 shrink-0">
          <button
            onClick={() => setShowFilters((s) => !s)}
            className="lg:hidden flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 mb-4"
          >
            <Filter className="w-4 h-4" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
          <div className={`${showFilters ? 'block' : 'hidden'} lg:block`}>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Filter by Interest
            </h3>
            <div className="flex flex-col gap-1.5 max-h-96 overflow-y-auto pr-1">
              {INTERESTS.map((interest) => (
                <label
                  key={interest}
                  className="flex items-center gap-2 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={selectedInterests.includes(interest)}
                    onChange={() => toggleInterest(interest)}
                    className="rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-white">
                    {interest}
                  </span>
                </label>
              ))}
            </div>
            {selectedInterests.length > 0 && (
              <button
                onClick={() => { setSelectedInterests([]); setPage(1); }}
                className="mt-3 text-xs text-brand-600 hover:text-brand-700 font-medium"
              >
                Clear filters
              </button>
            )}
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search mentors by name or bio..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
            />
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
            </div>
          ) : isError ? (
            <div className="text-center py-16 text-red-500">Failed to load mentors.</div>
          ) : mentors.length === 0 ? (
            <div className="text-center py-16 text-gray-500 dark:text-gray-400">
              No mentors found. Try adjusting your filters.
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                Showing {mentors.length} mentor{mentors.length !== 1 ? 's' : ''}
                {selectedInterests.length > 0 && ` matching your filters`}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {mentors.map((mentor) => (
                  <MentorCard key={mentor.id} mentor={mentor} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
