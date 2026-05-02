export interface User {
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
  interests: Interest[];
}

export interface Interest {
  id: number;
  name: string;
}

export interface CareerPath {
  id: number;
  title: string;
  slug: string;
  description: string;
  iconUrl: string | null;
  pointsReward: number;
  modules?: CareerPathModule[];
}

export interface CareerPathModule {
  id: number;
  careerPathId: number;
  title: string;
  description: string;
  estimatedHours: number;
  order: number;
}

export interface Post {
  id: number;
  title: string;
  body: string;
  imageUrl: string | null;
  createdAt: string;
  author: Pick<User, 'id' | 'name' | 'avatarUrl' | 'role' | 'isVerified'>;
  commentCount?: number;
  comments?: Comment[];
}

export interface Comment {
  id: number;
  body: string;
  createdAt: string;
  author: Pick<User, 'id' | 'name' | 'avatarUrl' | 'role'>;
}

export interface Prize {
  id: number;
  name: string;
  imageUrl: string | null;
  pointsCost: number;
  quantity: number;
}

export interface Redemption {
  id: number;
  pointsSpent: number;
  createdAt: string;
  prize: Prize;
}
