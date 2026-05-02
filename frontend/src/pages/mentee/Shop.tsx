import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ShoppingBag, Star, Package } from 'lucide-react';
import { api, getImageUrl } from '../../api/client';
import { Prize, Redemption } from '../../types';
import { useAuthStore } from '../../store/authStore';
import Modal from '../../components/Modal';
import { useToast } from '../../hooks/useToast';

export default function Shop() {
  const qc = useQueryClient();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const [confirmPrize, setConfirmPrize] = useState<Prize | null>(null);

  const { data: prizesData, isLoading } = useQuery({
    queryKey: ['prizes'],
    queryFn: () => api.getPrizes().then((r) => r.data),
  });

  const { data: redemptionsData } = useQuery({
    queryKey: ['my-redemptions'],
    queryFn: () => api.getMyRedemptions().then((r) => r.data),
  });

  const redeemMutation = useMutation({
    mutationFn: (prizeId: number) => api.redeemPrize(prizeId),
    onSuccess: (response) => {
      const newBalance = response.data?.data?.newPointsBalance;
      qc.invalidateQueries({ queryKey: ['prizes'] });
      qc.invalidateQueries({ queryKey: ['my-redemptions'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      if (newBalance !== undefined) {
        useAuthStore.setState((s) => ({
          user: s.user ? { ...s.user, points: newBalance } : s.user,
        }));
      }
      toast.success(`🎉 Prize redeemed! You now have ${newBalance ?? '—'} points remaining.`);
      setConfirmPrize(null);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.error ?? 'Redemption failed');
      setConfirmPrize(null);
    },
  });

  const prizes: Prize[] = prizesData?.data?.prizes ?? prizesData?.data ?? [];
  const redemptions: Redemption[] = redemptionsData?.data?.redemptions ?? redemptionsData?.data ?? [];
  const points = user?.points ?? 0;

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Prize Shop</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Redeem your points for exciting prizes.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl">
          <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
          <span className="font-bold text-yellow-700 dark:text-yellow-400 text-lg">{points}</span>
          <span className="text-yellow-600 dark:text-yellow-500 text-sm font-medium">points</span>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl h-52" />
          ))}
        </div>
      ) : prizes.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>No prizes available right now.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
          {prizes.map((prize) => {
            const canAfford = points >= prize.pointsCost;
            const inStock = prize.quantity > 0;
            const canRedeem = canAfford && inStock;
            const imgUrl = getImageUrl(prize.imageUrl);

            return (
              <div
                key={prize.id}
                className={`bg-white dark:bg-gray-800 rounded-xl border shadow-sm overflow-hidden flex flex-col transition-all ${
                  canRedeem ? 'border-gray-200 dark:border-gray-700 hover:shadow-md' : 'border-gray-100 dark:border-gray-800 opacity-60'
                }`}
              >
                <div className="h-36 bg-gradient-to-br from-brand-50 to-blue-100 dark:from-brand-900/20 dark:to-blue-900/20 flex items-center justify-center">
                  {imgUrl ? (
                    <img src={imgUrl} alt={prize.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-5xl">🎁</span>
                  )}
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">
                    {prize.name}
                  </h3>
                  <div className="flex items-center justify-between mb-3 mt-auto">
                    <span className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400 font-bold text-sm">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {prize.pointsCost} pts
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        inStock
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                      }`}
                    >
                      {inStock ? `${prize.quantity} left` : 'Out of stock'}
                    </span>
                  </div>
                  <button
                    onClick={() => setConfirmPrize(prize)}
                    disabled={!canRedeem}
                    className={`w-full py-2 rounded-lg text-sm font-semibold transition-colors ${
                      canRedeem
                        ? 'bg-brand-600 text-white hover:bg-brand-700'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {!inStock ? 'Out of Stock' : !canAfford ? 'Not enough points' : 'Redeem'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {redemptions.length > 0 && (
        <div className="mt-12">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Package className="w-5 h-5" />
            Redemption History
          </h2>
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-medium">Prize</th>
                  <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-medium">Points Spent</th>
                  <th className="text-left px-4 py-3 text-gray-500 dark:text-gray-400 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {redemptions.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                      {r.prize?.name ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-yellow-600 dark:text-yellow-400 font-semibold">
                      -{r.pointsSpent}
                    </td>
                    <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={!!confirmPrize} onClose={() => setConfirmPrize(null)} title="Confirm Redemption">
        {confirmPrize && (
          <div className="text-center">
            <div className="text-5xl mb-4">🎁</div>
            <p className="text-gray-700 dark:text-gray-300 mb-2">
              Redeem <span className="font-bold">{confirmPrize.name}</span> for{' '}
              <span className="font-bold text-yellow-600">{confirmPrize.pointsCost} points</span>?
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              You currently have <span className="font-semibold">{points} points</span>. After
              redemption you will have{' '}
              <span className="font-semibold">{points - confirmPrize.pointsCost} points</span>.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => redeemMutation.mutate(confirmPrize.id)}
                disabled={redeemMutation.isPending}
                className="px-6 py-2.5 bg-brand-600 text-white rounded-lg font-semibold hover:bg-brand-700 disabled:opacity-60 transition-colors"
              >
                {redeemMutation.isPending ? 'Processing...' : 'Confirm'}
              </button>
              <button
                onClick={() => setConfirmPrize(null)}
                className="px-6 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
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
