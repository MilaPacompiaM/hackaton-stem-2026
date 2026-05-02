import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import InterestChip from './InterestChip';

interface MentorCardProps {
  mentor: {
    id: string;
    name: string;
    bio: string | null;
    avatarUrl: string | null;
    isVerified: boolean;
    interests: { id: number; name: string }[];
    menteeCount?: number;
  };
}

export default function MentorCard({ mentor }: MentorCardProps) {
  const bio = mentor.bio || 'No bio provided.';
  const excerpt = bio.length > 120 ? bio.slice(0, 120) + '...' : bio;
  const visibleInterests = mentor.interests.slice(0, 3);
  const remainingCount = mentor.interests.length - visibleInterests.length;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        <Avatar
          src={mentor.avatarUrl}
          name={mentor.name}
          size="lg"
          isVerified={mentor.isVerified}
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white truncate">
            {mentor.name}
          </h3>
          {mentor.isVerified && (
            <span className="text-xs text-yellow-600 font-medium">Verified Mentor</span>
          )}
          {mentor.menteeCount !== undefined && (
            <p className="text-xs text-gray-500 mt-0.5">
              {mentor.menteeCount} mentee{mentor.menteeCount !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">{excerpt}</p>

      {mentor.interests.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {visibleInterests.map((i) => (
            <InterestChip key={i.id} name={i.name} />
          ))}
          {remainingCount > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400">
              +{remainingCount} more
            </span>
          )}
        </div>
      )}

      <Link
        to={`/mentors/${mentor.id}`}
        className="mt-auto inline-flex items-center justify-center px-4 py-2 rounded-lg text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 transition-colors"
      >
        View Profile
      </Link>
    </div>
  );
}
