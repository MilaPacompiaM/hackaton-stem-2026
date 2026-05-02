import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, XCircle, ChevronDown, ChevronUp, Users } from 'lucide-react';
import { api } from '../../api/client';
import Modal from '../../components/Modal';
import { useToast } from '../../hooks/useToast';

type StatusFilter = 'PENDING' | 'ACTIVE' | 'DECLINED';

interface Mentee {
  id: string;
  name: string;
  email: string;
  school: string | null;
  yearLevel: number | null;
  whyMentor: string | null;
  status: string;
  createdAt: string;
}

export default function MenteeApproval() {
  const qc = useQueryClient();
  const toast = useToast();
  const [tab, setTab] = useState<StatusFilter>('PENDING');
  const [declineTarget, setDeclineTarget] = useState<Mentee | null>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-mentees', tab],
    queryFn: () => api.getAdminMentees(tab).then((r) => r.data),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => api.approveMentee(id),
    onSuccess: () => {
      toast.success('Mentee approved and notified by email');
      qc.invalidateQueries({ queryKey: ['admin-mentees'] });
    },
    onError: () => toast.error('Failed to approve mentee'),
  });

  const declineMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      api.declineMentee(id, reason),
    onSuccess: () => {
      toast.success('Mentee declined and notified by email');
      setDeclineTarget(null);
      setDeclineReason('');
      qc.invalidateQueries({ queryKey: ['admin-mentees'] });
    },
    onError: () => toast.error('Failed to decline mentee'),
  });

  const mentees: Mentee[] = data?.data?.mentees ?? [];

  const tabs: { label: string; value: StatusFilter; color: string }[] = [
    { label: 'Pending', value: 'PENDING', color: 'text-yellow-600 dark:text-yellow-400' },
    { label: 'Active', value: 'ACTIVE', color: 'text-green-600 dark:text-green-400' },
    { label: 'Declined', value: 'DECLINED', color: 'text-red-600 dark:text-red-400' },
  ];

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      PENDING: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
      ACTIVE: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
      DECLINED: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
    };
    return `inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${map[status] ?? 'bg-gray-100 text-gray-600'}`;
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-6 h-6 text-brand-600" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mentee Approvals</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-gray-200 dark:border-gray-700">
        {tabs.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              tab === t.value
                ? `border-brand-600 ${t.color}`
                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse h-16 bg-gray-200 dark:bg-gray-700 rounded-xl" />
          ))}
        </div>
      ) : mentees.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p>No {tab.toLowerCase()} mentees.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
              <tr>
                <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-medium">Student</th>
                <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-medium hidden sm:table-cell">School</th>
                <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-medium hidden md:table-cell">Registered</th>
                <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-medium">Status</th>
                {tab === 'PENDING' && (
                  <th className="text-right px-4 py-3 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {mentees.map((m) => (
                <>
                  <tr
                    key={m.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/30 cursor-pointer"
                    onClick={() => setExpandedId(expandedId === m.id ? null : m.id)}
                  >
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">{m.name}</p>
                        <p className="text-xs text-gray-400">{m.email}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden sm:table-cell">
                      {m.school ? `${m.school}${m.yearLevel ? ` · Yr ${m.yearLevel}` : ''}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400 hidden md:table-cell">
                      {new Date(m.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className={statusBadge(m.status)}>{m.status}</span>
                        {expandedId === m.id ? (
                          <ChevronUp className="w-3.5 h-3.5 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                        )}
                      </div>
                    </td>
                    {tab === 'PENDING' && (
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => approveMutation.mutate(m.id)}
                            disabled={approveMutation.isPending}
                            className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-xs rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-60"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button
                            onClick={() => setDeclineTarget(m)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-red-600 text-white text-xs rounded-lg font-medium hover:bg-red-700 transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Decline
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                  {expandedId === m.id && (
                    <tr key={`${m.id}-expanded`} className="bg-brand-50 dark:bg-brand-900/10">
                      <td colSpan={tab === 'PENDING' ? 5 : 4} className="px-4 py-3">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">
                          Why do they want a mentor?
                        </p>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          {m.whyMentor || <span className="italic text-gray-400">Not provided</span>}
                        </p>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Decline Modal */}
      <Modal
        isOpen={!!declineTarget}
        onClose={() => { setDeclineTarget(null); setDeclineReason(''); }}
        title="Decline Application"
      >
        {declineTarget && (
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              Declining <span className="font-semibold">{declineTarget.name}</span>'s application.
              They will receive an email notification.
            </p>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Reason (optional)
            </label>
            <textarea
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none mb-4"
              placeholder="E.g. Application did not meet our current requirements..."
            />
            <div className="flex gap-3">
              <button
                onClick={() => declineMutation.mutate({ id: declineTarget.id, reason: declineReason })}
                disabled={declineMutation.isPending}
                className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-semibold text-sm hover:bg-red-700 transition-colors disabled:opacity-60"
              >
                {declineMutation.isPending ? 'Declining...' : 'Confirm Decline'}
              </button>
              <button
                onClick={() => { setDeclineTarget(null); setDeclineReason(''); }}
                className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold text-sm hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
