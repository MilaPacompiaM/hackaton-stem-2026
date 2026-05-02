import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, MessageSquare, Calendar, Image as ImageIcon, X, Search } from 'lucide-react';
import { api, getImageUrl } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../hooks/useToast';
import Avatar from '../../components/Avatar';
import Modal from '../../components/Modal';
import { Post } from '../../types';

function useDebounce(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export default function PostList() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newImage, setNewImage] = useState<File | null>(null);
  const { user } = useAuthStore();
  const toast = useToast();
  const queryClient = useQueryClient();
  const searchRef = useRef<HTMLInputElement>(null);

  const search = useDebounce(searchInput, 350);

  // Reset to page 1 whenever search changes
  useEffect(() => { setPage(1); }, [search]);

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ['posts', page, search],
    queryFn: () => api.getPosts(page, search).then((r) => r.data),
    placeholderData: (prev) => prev,
  });

  const posts: Post[] = data?.data?.posts ?? data?.data ?? [];
  const total: number = data?.data?.total ?? data?.pagination?.total ?? posts.length;
  const totalPages = Math.max(1, Math.ceil(total / 10));

  const createMutation = useMutation({
    mutationFn: async () => {
      if (newImage) {
        const formData = new FormData();
        formData.append('title', newTitle);
        formData.append('body', newBody);
        formData.append('image', newImage);
        return api.createPost(formData);
      }
      return api.createPost({ title: newTitle, body: newBody });
    },
    onSuccess: () => {
      toast.success('Post created!');
      setIsCreateOpen(false);
      setNewTitle('');
      setNewBody('');
      setNewImage(null);
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: () => toast.error('Failed to create post'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deletePost(id),
    onSuccess: () => {
      toast.success('Post deleted');
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: () => toast.error('Failed to delete post'),
  });

  const clearSearch = () => {
    setSearchInput('');
    searchRef.current?.focus();
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Community</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Share ideas and connect with other students and mentors
          </p>
        </div>
        {user && (
          <button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Post
          </button>
        )}
      </div>

      {/* Search bar */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        <input
          ref={searchRef}
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by title or description..."
          className="w-full pl-10 pr-10 py-2.5 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm transition-colors"
        />
        {searchInput && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Result count when searching */}
      {search && !isLoading && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          {total === 0
            ? `No posts found for "${search}"`
            : `${total} post${total !== 1 ? 's' : ''} found for "${search}"`}
        </p>
      )}

      {/* Posts list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
        </div>
      ) : isError ? (
        <div className="text-center py-16 text-red-500">Failed to load posts.</div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 text-gray-500 dark:text-gray-400">
          {search ? (
            <div className="space-y-2">
              <Search className="w-10 h-10 mx-auto opacity-30" />
              <p>No posts match your search.</p>
              <button
                onClick={clearSearch}
                className="text-brand-600 hover:underline text-sm"
              >
                Clear search
              </button>
            </div>
          ) : (
            'No posts yet. Be the first to start a conversation!'
          )}
        </div>
      ) : (
        <div className={`flex flex-col gap-4 transition-opacity ${isFetching ? 'opacity-60' : 'opacity-100'}`}>
          {posts.map((post) => (
            <div
              key={post.id}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={getImageUrl(post.author.avatarUrl)}
                    name={post.author.name}
                    size="sm"
                    isVerified={post.author.isVerified}
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {post.author.name}
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                      <Calendar className="w-3 h-3" />
                      {new Date(post.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                {user && (user.id === post.author.id || user.role === 'ADMIN') && (
                  <button
                    onClick={() => deleteMutation.mutate(post.id)}
                    className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                    title="Delete post"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <Link to={`/community/${post.id}`} className="block mt-3 group">
                <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-brand-600 transition-colors">
                  <Highlight text={post.title} query={search} />
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                  <Highlight text={post.body} query={search} />
                </p>
              </Link>

              {post.imageUrl && (
                <img
                  src={getImageUrl(post.imageUrl) || ''}
                  alt="Post image"
                  className="mt-3 rounded-lg max-h-48 object-cover w-full"
                />
              )}

              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                <Link
                  to={`/community/${post.id}`}
                  className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-brand-600 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  {post.commentCount ?? 0} comments
                </Link>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create Post Modal */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Post" size="lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Post title"
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Body
            </label>
            <textarea
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              rows={5}
              placeholder="What's on your mind?"
              className="w-full px-3 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Image (optional)
            </label>
            <label className="flex items-center gap-2 px-4 py-2 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-brand-400 transition-colors">
              <ImageIcon className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-500">
                {newImage ? newImage.name : 'Choose an image'}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setNewImage(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              onClick={() => createMutation.mutate()}
              disabled={!newTitle.trim() || !newBody.trim() || createMutation.isPending}
              className="px-4 py-2 rounded-lg text-sm font-medium bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {createMutation.isPending ? 'Posting...' : 'Create Post'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ── Highlight matching text ──────────────────────────────────────────────────
function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark
            key={i}
            className="bg-yellow-200 dark:bg-yellow-800 text-gray-900 dark:text-white rounded px-0.5"
          >
            {part}
          </mark>
        ) : (
          part
        )
      )}
    </>
  );
}
