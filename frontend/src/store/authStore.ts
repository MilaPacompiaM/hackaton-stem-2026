import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../api/client';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'MENTOR' | 'MENTEE' | 'ADMIN';
  status: 'PENDING' | 'ACTIVE' | 'DECLINED';
  avatarUrl: string | null;
  bio: string | null;
  school: string | null;
  yearLevel: number | null;
  points: number;
  isVerified: boolean;
  interests: { id: number; name: string }[];
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  setAuth: (user: User, accessToken: string) => void;
  setUser: (user: User) => void;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      setAuth: (user, accessToken) => {
        localStorage.setItem('accessToken', accessToken);
        set({ user, accessToken });
      },
      setUser: (user) => set({ user }),
      logout: async () => {
        try {
          await api.logout();
        } catch {
          // ignore
        }
        localStorage.removeItem('accessToken');
        set({ user: null, accessToken: null });
      },
      fetchMe: async () => {
        try {
          const { data } = await api.me();
          set({ user: data.data.user });
        } catch {
          set({ user: null, accessToken: null });
          localStorage.removeItem('accessToken');
        }
      },
    }),
    { name: 'auth', partialize: (s) => ({ accessToken: s.accessToken }) }
  )
);
