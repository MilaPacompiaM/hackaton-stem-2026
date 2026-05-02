import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Gift, Star, Image } from 'lucide-react';
import { api, getImageUrl } from '../../api/client';
import Modal from '../../components/Modal';
import { useToast } from '../../hooks/useToast';
import { Prize } from '../../types';

interface PrizeForm {
  name: string;
  pointsCost: string;
  quantity: string;
}

const emptyForm: PrizeForm = { name: '', pointsCost: '', quantity: '' };

export default function PrizeManagement() {
  const qc = useQueryClient();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [showForm, setShowForm] = useState(false);
  const [editPrize, setEditPrize] = useState<Prize | null>(null);
  const [form, setForm] = useState<PrizeForm>(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Prize | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-prizes'],
    queryFn: () => api.getAdminPrizes().then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (formData: FormData) => api.createPrize(formData),
    onSuccess: () => {
      toast.success('Prize created!');
      qc.invalidateQueries({ queryKey: ['admin-prizes'] });
      qc.invalidateQueries({ queryKey: ['prizes'] });
      handleCloseForm();
    },
    onError: () => toast.error('Failed to create prize'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) => api.updatePrize(id, data),
    onSuccess: () => {
      toast.success('Prize updated!');
      qc.invalidateQueries({ queryKey: ['admin-prizes'] });
      qc.invalidateQueries({ queryKey: ['prizes'] });
      handleCloseForm();
    },
    onError: () => toast.error('Failed to update prize'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deletePrize(id),
    onSuccess: () => {
      toast.success('Prize deleted');
      qc.invalidateQueries({ queryKey: ['admin-prizes'] });
      qc.invalidateQueries({ queryKey: ['prizes'] });
      setDeleteConfirm(null);
    },
    onError: () => toast.error('Failed to delete prize'),
  });

  const handleOpenCreate = () => {
    setEditPrize(null);
    setForm(emptyForm);
    setImageFile(null);
    setShowForm(true);
  };

  const handleOpenEdit = (prize: Prize) => {
    setEditPrize(prize);
    setForm({
      name: prize.name,
      pointsCost: String(prize.pointsCost),
      quantity: String(prize.quantity),
    });
    setImageFile(null);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditPrize(null);
    setForm(emptyForm);
    setImageFile(null);
  };

  const handleSubmit = () => {
    if (!form.name || !form.pointsCost || !form.quantity) {
      toast.error('All fields are required');
      return;
    }
    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('pointsCost', form.pointsCost);
    fd.append('quantity', form.quantity);
    if (imageFile) fd.append('image', imageFile);

    if (editPrize) {
      updateMutation.mutate({ id: editPrize.id, data: fd });
    } else {
      createMutation.mutate(fd);
    }
  };

  const prizes: Prize[] = data?.data?.prizes ?? data?.data ?? [];
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <Gift className="w-6 h-6 text-brand-600" />
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Prize Management</h1>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Prize
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded-xl h-48" />
          ))}
        </div>
      ) : prizes.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Gift className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p>No prizes yet. Add the first one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {prizes.map((prize) => {
            const imgUrl = getImageUrl(prize.imageUrl);
            return (
              <div
                key={prize.id}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-sm"
              >
                <div className="h-32 bg-gradient-to-br from-brand-50 to-blue-100 dark:from-brand-900/20 dark:to-blue-900/20 flex items-center justify-center relative">
                  {imgUrl ? (
                    <img src={imgUrl} alt={prize.name} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-4xl">🎁</span>
                  )}
                  <div className="absolute top-2 right-2 flex gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(prize)}
                      className="w-7 h-7 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center shadow text-gray-500 hover:text-brand-600 transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(prize)}
                      className="w-7 h-7 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center shadow text-gray-500 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">
                    {prize.name}
                  </h3>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400 font-bold text-sm">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      {prize.pointsCost} pts
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        prize.quantity > 0
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
                      }`}
                    >
                      {prize.quantity} in stock
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={handleCloseForm}
        title={editPrize ? 'Edit Prize' : 'Add New Prize'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Prize Name
            </label>
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="e.g. Cinema Ticket"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Points Cost
              </label>
              <input
                type="number"
                min="1"
                value={form.pointsCost}
                onChange={(e) => setForm((f) => ({ ...f, pointsCost: e.target.value }))}
                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="e.g. 25"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                Quantity
              </label>
              <input
                type="number"
                min="0"
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                placeholder="e.g. 5"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Image (optional)
            </label>
            <div
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center cursor-pointer hover:border-brand-400 transition-colors"
            >
              {imageFile ? (
                <p className="text-sm text-gray-700 dark:text-gray-300">{imageFile.name}</p>
              ) : (
                <div className="flex flex-col items-center gap-1 text-gray-400">
                  <Image className="w-5 h-5" />
                  <span className="text-sm">Click to upload image</span>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleSubmit}
              disabled={isSaving}
              className="flex-1 py-2.5 bg-brand-600 text-white rounded-lg font-semibold text-sm hover:bg-brand-700 transition-colors disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : editPrize ? 'Save Changes' : 'Create Prize'}
            </button>
            <button
              onClick={handleCloseForm}
              className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold text-sm hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Prize"
      >
        {deleteConfirm && (
          <div className="text-center">
            <div className="text-4xl mb-3">⚠️</div>
            <p className="text-gray-700 dark:text-gray-300 mb-6">
              Are you sure you want to delete{' '}
              <span className="font-bold">{deleteConfirm.name}</span>?
              This cannot be undone.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => deleteMutation.mutate(deleteConfirm.id)}
                disabled={deleteMutation.isPending}
                className="px-6 py-2.5 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-60"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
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
