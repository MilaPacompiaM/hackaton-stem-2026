import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Attach access token from localStorage
apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401, try to refresh token
apiClient.interceptors.response.use(
  res => res,
  async error => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const { data } = await axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true });
        localStorage.setItem('accessToken', data.data.accessToken);
        original.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return apiClient(original);
      } catch {
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const getImageUrl = (path: string | null | undefined): string | null => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const base = import.meta.env.VITE_API_URL
    ? import.meta.env.VITE_API_URL.replace('/api', '')
    : 'http://localhost:4000';
  return `${base}${path}`;
};

// Typed API helpers
export const api = {
  // Auth
  register: (data: unknown) => apiClient.post('/auth/register', data),
  login: (email: string, password: string) => apiClient.post('/auth/login', { email, password }),
  logout: () => apiClient.post('/auth/logout'),
  me: () => apiClient.get('/auth/me'),
  refresh: () => apiClient.post('/auth/refresh'),

  // Mentors
  getMentors: (params?: unknown) => apiClient.get('/mentors', { params }),
  getMentor: (id: string) => apiClient.get(`/mentors/${id}`),

  // Users
  getMyProfile: () => apiClient.get('/users/me/profile'),
  updateMyProfile: (data: unknown) => apiClient.patch('/users/me/profile', data),
  assignMentor: (mentorId: string) => apiClient.post('/users/me/mentor', { mentorId }),
  removeMentor: () => apiClient.delete('/users/me/mentor'),

  // Career paths
  getCareerPaths: () => apiClient.get('/career-paths'),
  getCareerPath: (slug: string) => apiClient.get(`/career-paths/${slug}`),
  getCareerPathProgress: (slug: string) => apiClient.get(`/career-paths/${slug}/progress`),
  completeModule: (slug: string, moduleId: number) =>
    apiClient.post(`/career-paths/${slug}/modules/${moduleId}/complete`),

  // Quiz
  getQuizQuestions: () => apiClient.get('/quiz/questions'),
  submitQuiz: (answers: unknown[]) => apiClient.post('/quiz/submit', { answers }),
  getMyQuizResult: () => apiClient.get('/quiz/my-result'),

  // Posts
  getPosts: (page = 1, search = '') => apiClient.get('/posts', { params: { page, ...(search ? { search } : {}) } }),
  getPost: (id: number) => apiClient.get(`/posts/${id}`),
  createPost: (data: unknown) => apiClient.post('/posts', data),
  deletePost: (id: number) => apiClient.delete(`/posts/${id}`),
  createComment: (postId: number, body: string) =>
    apiClient.post(`/posts/${postId}/comments`, { body }),
  deleteComment: (postId: number, commentId: number) =>
    apiClient.delete(`/posts/${postId}/comments/${commentId}`),

  // Dashboard
  getMenteeDashboard: () => apiClient.get('/dashboard/mentee'),
  getPublicStats: () => apiClient.get('/dashboard/stats'),

  // Prizes
  getPrizes: () => apiClient.get('/prizes'),
  redeemPrize: (prizeId: number) => apiClient.post(`/prizes/redeem/${prizeId}`),
  getMyRedemptions: () => apiClient.get('/prizes/my-redemptions'),

  // Admin
  getAdminMentees: (status?: string) => apiClient.get('/admin/mentees', { params: { status } }),
  approveMentee: (id: string) => apiClient.patch(`/admin/mentees/${id}/approve`),
  declineMentee: (id: string, reason: string) =>
    apiClient.patch(`/admin/mentees/${id}/decline`, { reason }),
  getAdminPrizes: () => apiClient.get('/admin/prizes'),
  createPrize: (data: FormData) =>
    apiClient.post('/admin/prizes', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updatePrize: (id: number, data: unknown) => apiClient.patch(`/admin/prizes/${id}`, data),
  deletePrize: (id: number) => apiClient.delete(`/admin/prizes/${id}`),
};
