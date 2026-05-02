import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Edit2, Save, X, Search, UserCheck } from 'lucide-react';
import { api, getImageUrl } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../hooks/useToast';
import Avatar from '../../components/Avatar';
import InterestChip from '../../components/InterestChip';
import Modal from '../../components/Modal';
import MentorCard from '../../components/MentorCard';

const ALL_INTERESTS = [
  'Artificial Intelligence', 'Robotics', 'Quantum Computing', 'Data Science',
  'Cybersecurity', 'Biomedical Engineering', 'Space & Astronomy', 'Environmental Science',
  'Mathematics', 'Chemistry', 'Physics', 'Software Engineering', 'Cloud Computing',
  'Machine Learning', 'Nanotechnology', 'Genetics & Biotechnology', 'Electrical Engineering',
  'Game Development',
];

export default function Profile() {
  const qc = useQueryClient();
  const toast = useToast();
  const { user, setUser } = useAuthStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const [editingBio, setEditingBio] = useState(false);
  const [bio, setBio] = useState(user?.bio ?? '');
  const [editingInterests, setEditingInterests] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    user?.interests?.map((i) => i.name) ?? []
  );
  const [showMentorSearch, setShowMentorSearch] = useState(false);
  const [mentorSearch, setMentorSearch] = useState('');

  const { data: profileData, isLoading } = useQuery({
    queryKey: ['my-profile'],
    queryFn: () => api.getMyProfile().then((r) => r.data),
  });

  const { data: mentorsData } = useQuery({
    queryKey: ['mentors', mentorSearch],
    queryFn: () => api.getMentors({ search: mentorSearch, limit: 20 }).then((r) => r.data),
    enabled: showMentorSearch,
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => api.updateMyProfile(data),
    onSuccess: (response) => {
      qc.invalidateQueries({ queryKey: ['my-profile'] });
      const updated = response.data?.data;
      if (updated) setUser({ ...user!, ...updated });
      toast.success('Profile updated');
      setEditingBio(false);
      setEditingInterests(false);
    },
    onError: () => toast.error('Failed to update profile'),
  });

  const assignMentorMutation = useMutation({
    mutationFn: (mentorId: string) => api.assignMentor(mentorId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-profile'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setShowMentorSearch(false);
      toast.success('Mentor assigned!');
    },
    onError: () => toast.error('Failed to assign mentor'),
  });

  const removeMentorMutation = useMutation({
    mutationFn: () => api.removeMentor(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-profile'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Mentor removed');
    },
    onError: () => toast.error('Failed to remove mentor'),
  });

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    formData.append('bio', bio);
    updateMutation.mutate(formData);
  };

  const handleSaveBio = () => {
    updateMutation.mutate({ bio });
  };

  const handleSaveInterests = () => {
    const interestIds = profileData?.data?.interests
      ?.filter((i: any) => selectedInterests.includes(i.name))
      .map((i: any) => i.id) ?? [];
    updateMutation.mutate({ interests: interestIds });
  };

  const toggleInterest = (name: string) => {
    setSelectedInterests((prev) =>
      prev.includes(name)
        ? prev.filter((i) => i !== name)
        : prev.length < 7
        ? [...prev, name]
        : prev
    );
  };

  const profile = profileData?.data;
  const mentor = profile?.mentor;
  const redemptions = profile?.redemptions ?? [];
  const mentors = mentorsData?.data ?? [];

  if (isLoading) {
    return (
      <div className="p-8 max-w-3xl mx-auto animate-pulse space-y-6">
        <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl" />
        <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Profile</h1>

      {/* Avatar + Basic Info */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-start gap-5 flex-wrap">
          <div className="relative">
            <Avatar src={getImageUrl(user?.avatarUrl)} name={user?.name ?? ''} size="lg" isVerified={user?.isVerified} />
            <button
              onClick={() => fileRef.current?.click()}
              className="absolute -bottom-1 -right-1 w-7 h-7 bg-brand-600 text-white rounded-full flex items-center justify-center shadow hover:bg-brand-700 transition-colors"
              title="Change avatar"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </div>

          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user?.name}</h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">{user?.email}</p>
            {user?.school && (
              <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">
                {user.school} · Year {user.yearLevel}
              </p>
            )}
            <div className="flex items-center gap-2 mt-2">
              <span className="px-2.5 py-0.5 bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-xs font-semibold rounded-full uppercase">
                {user?.role}
              </span>
              <span className="flex items-center gap-1 text-sm font-semibold text-yellow-600 dark:text-yellow-400">
                ⭐ {user?.points ?? 0} points
              </span>
            </div>
          </div>
        </div>

        {/* Bio */}
        <div className="mt-5">
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Bio</label>
            {!editingBio ? (
              <button
                onClick={() => { setEditingBio(true); setBio(user?.bio ?? ''); }}
                className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700"
              >
                <Edit2 className="w-3.5 h-3.5" /> Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button onClick={handleSaveBio} className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700">
                  <Save className="w-3.5 h-3.5" /> Save
                </button>
                <button onClick={() => setEditingBio(false)} className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600">
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              </div>
            )}
          </div>
          {editingBio ? (
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
              placeholder="Tell us about yourself..."
            />
          ) : (
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {user?.bio || <span className="text-gray-400 italic">No bio yet. Click edit to add one.</span>}
            </p>
          )}
        </div>
      </div>

      {/* Interests */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">STEM Interests</h3>
          <button
            onClick={() => setEditingInterests(!editingInterests)}
            className="flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700"
          >
            <Edit2 className="w-3.5 h-3.5" />
            {editingInterests ? 'Cancel' : 'Edit'}
          </button>
        </div>

        {editingInterests ? (
          <>
            <p className="text-xs text-gray-500 mb-3">Select up to 7 ({selectedInterests.length}/7 selected)</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
              {ALL_INTERESTS.map((name) => {
                const sel = selectedInterests.includes(name);
                const disabled = !sel && selectedInterests.length >= 7;
                return (
                  <button
                    key={name}
                    onClick={() => toggleInterest(name)}
                    disabled={disabled}
                    className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-all ${
                      sel ? 'bg-brand-600 text-white border-brand-600' :
                      disabled ? 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed dark:bg-gray-800 dark:border-gray-700' :
                      'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-brand-400'
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
            <button
              onClick={handleSaveInterests}
              disabled={updateMutation.isPending}
              className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors disabled:opacity-60"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save Interests'}
            </button>
          </>
        ) : (
          <div className="flex flex-wrap gap-2">
            {(user?.interests ?? []).length === 0 ? (
              <p className="text-sm text-gray-400 italic">No interests selected yet.</p>
            ) : (
              (user?.interests ?? []).map((i) => <InterestChip key={i.id} name={i.name} />)
            )}
          </div>
        )}
      </div>

      {/* Mentor */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <UserCheck className="w-4 h-4" /> My Mentor
          </h3>
          <button
            onClick={() => setShowMentorSearch(true)}
            className="text-xs text-brand-600 hover:text-brand-700 font-medium"
          >
            {mentor ? 'Change Mentor' : 'Find a Mentor'}
          </button>
        </div>
        {mentor ? (
          <div className="flex items-start gap-4">
            <Avatar src={getImageUrl(mentor.avatarUrl)} name={mentor.name} size="md" isVerified={mentor.isVerified} />
            <div className="flex-1">
              <p className="font-semibold text-gray-900 dark:text-white">{mentor.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{mentor.bio}</p>
              <div className="flex flex-wrap gap-1 mt-2">
                {(mentor.interests ?? []).slice(0, 3).map((i: any) => (
                  <InterestChip key={i.id} name={i.name} />
                ))}
              </div>
            </div>
            <button
              onClick={() => removeMentorMutation.mutate()}
              disabled={removeMentorMutation.isPending}
              className="text-xs text-red-500 hover:text-red-600 font-medium"
            >
              Remove
            </button>
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic">
            You don't have a mentor yet.{' '}
            <button onClick={() => setShowMentorSearch(true)} className="text-brand-600 underline">
              Find one now
            </button>
          </p>
        )}
      </div>

      {/* Redemptions */}
      {redemptions.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Redemption History</h3>
          <div className="space-y-2">
            {redemptions.map((r: any) => (
              <div key={r.id} className="flex items-center justify-between text-sm">
                <span className="text-gray-700 dark:text-gray-300">{r.prize?.name ?? '—'}</span>
                <div className="flex items-center gap-4">
                  <span className="text-yellow-600 font-semibold">-{r.pointsSpent} pts</span>
                  <span className="text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mentor Search Modal */}
      <Modal isOpen={showMentorSearch} onClose={() => setShowMentorSearch(false)} title="Find a Mentor">
        <div className="mb-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={mentorSearch}
              onChange={(e) => setMentorSearch(e.target.value)}
              placeholder="Search by name or expertise..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {mentors.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">No mentors found</p>
          ) : (
            mentors.map((m: any) => (
              <div key={m.id} className="flex items-center gap-3 p-3 border border-gray-100 dark:border-gray-700 rounded-xl hover:border-brand-300 transition-colors">
                <Avatar src={getImageUrl(m.avatarUrl)} name={m.name} size="sm" isVerified={m.isVerified} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-900 dark:text-white">{m.name}</p>
                  <p className="text-xs text-gray-400 truncate">{m.bio}</p>
                </div>
                <button
                  onClick={() => assignMentorMutation.mutate(m.id)}
                  disabled={assignMentorMutation.isPending}
                  className="flex-shrink-0 px-3 py-1.5 bg-brand-600 text-white text-xs rounded-lg font-medium hover:bg-brand-700 transition-colors disabled:opacity-60"
                >
                  {assignMentorMutation.isPending && assignMentorMutation.variables === m.id ? 'Assigning...' : 'Assign'}
                </button>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
