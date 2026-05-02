import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Loader2, Calendar, ArrowLeft, Trash2, Send } from 'lucide-react';
import { api, getImageUrl } from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useToast } from '../../hooks/useToast';
import Avatar from '../../components/Avatar';
import { Post } from '../../types';

export default function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [commentBody, setCommentBody] = useState('');

  const { data: post, isLoading, isError } = useQuery({
    queryKey: ['post', id],
    queryFn: () => api.getPost(Number(id)).then((r) => r.data.data as Post),
    enabled: !!id,
  });

  const addCommentMutation = useMutation({
    mutationFn: () => api.createComment(Number(id), commentBody),
    onSuccess: () => {
      toast.success('Comment added!');
      setCommentBody('');
      queryClient.invalidateQueries({ queryKey: ['post', id] });
    },
    onError: () => toast.error('Failed to add comment'),
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: number) => api.deleteComment(Number(id), commentId),
    onSuccess: () => {
      toast.success('Comment deleted');
      queryClient.invalidateQueries({ queryKey: ['post', id] });
    },
    onError: () => toast.error('Failed to delete comment'),
  });

  const deletePostMutation = useMutation({
    mutationFn: () => api.deletePost(Number(id)),
    onSuccess: () => {
      toast.success('Post deleted');
      navigate('/community');
    },
    onError: () => toast.error('Failed to delete post'),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-brand-600" />
      </div>
    );
  }

  if (isError || !post) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-red-500">
        Post not found or failed to load.
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate('/community')}
        className="flex items-center gap-2 text-gray-500 hover:text-brand-600 text-sm font-medium mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Community
      </button>

      {/* Post */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <Avatar
              src={post.author.avatarUrl}
              name={post.author.name}
              size="md"
              isVerified={post.author.isVerified}
            />
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{post.author.name}</p>
              <div className="flex items-center gap-1.5 text-xs text-gray-400">
                <Calendar className="w-3 h-3" />
                {new Date(post.createdAt).toLocaleDateString('en-AU', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>
          </div>
          {user && user.id === post.author.id && (
            <button
              onClick={() => deletePostMutation.mutate()}
              disabled={deletePostMutation.isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          )}
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">{post.title}</h1>

        {post.imageUrl && (
          <img
            src={getImageUrl(post.imageUrl) || ''}
            alt="Post image"
            className="rounded-lg mb-4 max-h-96 object-cover w-full"
          />
        )}

        <p className="text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
          {post.body}
        </p>
      </div>

      {/* Comments */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
          Comments ({post.comments?.length ?? 0})
        </h2>

        {post.comments && post.comments.length > 0 ? (
          <div className="flex flex-col gap-4 mb-6">
            {post.comments.map((comment) => (
              <div key={comment.id} className="flex items-start gap-3 group">
                <Avatar src={comment.author.avatarUrl} name={comment.author.name} size="sm" />
                <div className="flex-1 bg-gray-50 dark:bg-gray-700/50 rounded-lg px-4 py-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {comment.author.name}
                      </span>
                      <span className="text-xs text-gray-400 ml-2">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {user && user.id === comment.author.id && (
                      <button
                        onClick={() => deleteCommentMutation.mutate(comment.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{comment.body}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 mb-6">No comments yet. Be the first to reply!</p>
        )}

        {/* Add comment */}
        {user ? (
          <div className="flex items-end gap-3">
            <Avatar src={user.avatarUrl} name={user.name} size="sm" />
            <div className="flex-1">
              <textarea
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                rows={2}
                placeholder="Write a comment..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm resize-none"
              />
            </div>
            <button
              onClick={() => addCommentMutation.mutate()}
              disabled={!commentBody.trim() || addCommentMutation.isPending}
              className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" />
              {addCommentMutation.isPending ? 'Posting...' : 'Post'}
            </button>
          </div>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            <a href="/login" className="text-brand-600 font-medium">Login</a> to add a comment.
          </p>
        )}
      </div>
    </div>
  );
}
