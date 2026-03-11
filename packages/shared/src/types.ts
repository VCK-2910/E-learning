// Common types shared across frontend and backend
export enum Role {
  LEARNER = 'LEARNER',
  INSTRUCTOR = 'INSTRUCTOR',
  ADMIN = 'ADMIN',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  BANNED = 'BANNED',
}

export enum CourseStatus {
  DRAFT = 'DRAFT',
  PENDING_REVIEW = 'PENDING_REVIEW',
  PUBLISHED = 'PUBLISHED',
  REJECTED = 'REJECTED',
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  avatarUrl?: string;
  bio?: string;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface Course {
  id: number;
  instructorId: string;
  categoryId: number;
  title: string;
  description: string;
  thumbnailUrl?: string;
  price: number;
  status: CourseStatus;
  rejectReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  errors: Array<{ code: string; detail: string }> | null;
}
