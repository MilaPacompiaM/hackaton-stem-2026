import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Users, UserPlus, UserMinus } from 'lucide-react';
import { api } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../hooks/useToast';
import Avatar from '../../components/Avatar';
import InterestChip from '../../components/InterestChip';

interface MentorDetail {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
  isVerified: boolean;
  interests: { id: number; name: string }[];
  menteeCount: number;
  email?: string;
}

export default function MentorProfile() {
  const { id } = useParams<{ id: string }>();
  const { user, fetchMe } = useAuthStore();
  const toast = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['mentor', id],
    queryFn: () => api.getMentor(id!).then((r) => r.data.data as MentorDetail),
    enabled: !!id,
  });

  const { data: profileData } = useQuery({
    queryKey: ['myProfile'],
    queryFn: () => api.getMyProfile().then((r) => r.data.data),
    enabled: user?.role === 'MENTEE',
  });

  const currentMentorId = profileData?.mentor?.id;

  const assignMutation = useMutation({
    mutationFn: () => api.assignMentor(id!),
    onSuccess: async () => {
      toast.success('Mentor assigned successfully!');
      await fetchMe();
      queryClient.invalidateQueries({ queryKey: ['myProfile'] });
      navigate('/dashboard');
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to assign mentor';
      toast.error(msg);
    },
  });

  const removeMutation = useMutation({
    mutationFn: () => api.removeMentor(),
    onSuccess: async () => {
      toast.success('Mentor removed.');
      await fetchMe();
      queryClient.invalidateQueries({ queryKey: ['myProfile'] });
    },
    onError: () => toast.error('Failed to remove mentor'),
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
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-red-500">
        Mentor not found or failed to load.
      </div>
    );
  }

  const isMentee = user?.role === 'MENTEE';
  const isMyMentor = currentMentorId === data.id;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-brand-600 to-brand-800 px-8 pt-10 pb-16 text-white">
          <div className="flex items-start gap-6">
            <Avatar src={data.avatarUrl} name={data.name} size="lg" isVerified={data.isVerified} />
            <div>
              <h1 className="text-2xl font-bold">{data.name}</h1>
              {data.isVerified && (
                <span className="text-xs bg-yellow-400 text-yellow-900 px-2 py-0.5 rounded-full font-medium mt-1 inline-block">
                  Verified Mentor
                </span>
              )}
              <div className="flex items-center gap-1.5 mt-2 text-blue-100">
                <Users className="w-4 h-4" />
                <span className="text-sm">
                  {data.menteeCount} mentee{data.menteeCount !== 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-8 py-6 -mt-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">About</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
              {data.bio || 'No bio provided.'}
            </p>
          </div>

          {data.interests.length > 0 && (
            <div className="mt-5">
              <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3">
                Areas of Expertise
              </h2>
              <div className="flex flex-wrap gap-2">
                {data.interests.map((i) => (
                  <InterestChip key={i.id} name={i.name} />
                ))}
              </div>
            </div>
          )}

          {/* Assign button */}
          {isMentee && (
            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              {isMyMentor ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-green-600">
                    <UserPlus className="w-5 h-5" />
                    <span className="font-medium text-sm">This is your current mentor</span>
                  </div>
                  <button
                    onClick={() => removeMutation.mutate()}
                    disabled={removeMutation.isPending}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-60 transition-colors"
                  >
                    <UserMinus className="w-4 h-4" />
                    {removeMutation.isPending ? 'Removing...' : 'Remove Mentor'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => assignMutation.mutate()}
                  disabled={assignMutation.isPending}
                  className="flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 disabled:opacity-60 transition-colors"
                >
                  <UserPlus className="w-5 h-5" />
                  {assignMutation.isPending ? 'Assigning...' : 'Assign as My Mentor'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
