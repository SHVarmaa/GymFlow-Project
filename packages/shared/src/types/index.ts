export type Role = 'SUPER_ADMIN' | 'ORG_ADMIN' | 'BRANCH_OWNER' | 'TRAINER' | 'MEMBER';

export type SubscriptionStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'PAUSED' | 'CANCELLED';

export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';

export type PaymentMethod = 'CASH' | 'CARD' | 'UPI' | 'NET_BANKING' | 'WALLET';

export type AttendanceType = 'CHECK_IN' | 'CHECK_OUT';

export type Gender = 'MALE' | 'FEMALE' | 'OTHER' | 'PREFER_NOT_TO_SAY';

export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

export type NotificationType = 'ATTENDANCE' | 'PAYMENT' | 'SUBSCRIPTION' | 'WORKOUT' | 'ANNOUNCEMENT' | 'COMMUNITY';

export type MuscleGroup =
  | 'CHEST' | 'BACK' | 'SHOULDERS' | 'ARMS' | 'CORE'
  | 'LEGS' | 'GLUTES' | 'FULL_BODY' | 'CARDIO';

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = void> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface JWTPayload {
  userId: string;
  orgId: string;
  branchId?: string;
  role: Role;
  iat?: number;
  exp?: number;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string;
  primaryColor?: string;
  timezone: string;
  country: string;
  currency: string;
  isActive: boolean;
  createdAt: string;
}

export interface Branch {
  id: string;
  orgId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  isActive: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  orgId: string;
  branchId?: string;
  email: string;
  phone?: string;
  firstName: string;
  lastName: string;
  role: Role;
  gender?: Gender;
  dateOfBirth?: string;
  joinedAt: string;
  isActive: boolean;
  photoUrl?: string;
  emergencyContact?: string;
  bloodGroup?: string;
  height?: number;
  weight?: number;
}

export interface SubscriptionPlan {
  id: string;
  orgId: string;
  branchId?: string;
  name: string;
  durationDays: number;
  price: number;
  features: string[];
  isActive: boolean;
}

export interface MemberSubscription {
  id: string;
  memberId: string;
  planId: string;
  branchId: string;
  startDate: string;
  endDate: string;
  status: SubscriptionStatus;
  autoRenew: boolean;
  plan?: SubscriptionPlan;
}

export interface AttendanceLog {
  id: string;
  memberId: string;
  branchId: string;
  type: AttendanceType;
  timestamp: string;
  method: 'MANUAL' | 'QR' | 'BIOMETRIC';
  member?: Pick<User, 'id' | 'firstName' | 'lastName'>;
}

export interface Exercise {
  id: string;
  name: string;
  description?: string;
  muscleGroup: MuscleGroup;
  equipment?: string;
  videoUrl?: string;
  imageUrl?: string;
  isCustom: boolean;
  orgId?: string;
}

export interface WorkoutSet {
  reps?: number;
  weight?: number;
  duration?: number;
  restSeconds?: number;
  notes?: string;
}

export interface WorkoutExercise {
  exerciseId: string;
  exercise?: Exercise;
  sets: WorkoutSet[];
  order: number;
}

export interface WorkoutTemplate {
  id: string;
  orgId: string;
  trainerId?: string;
  name: string;
  description?: string;
  durationMinutes: number;
  exercises: WorkoutExercise[];
  isPublic: boolean;
  tags?: string[];
}

export interface WorkoutSession {
  id: string;
  memberId: string;
  templateId?: string;
  branchId: string;
  trainerId?: string;
  startedAt: string;
  completedAt?: string;
  durationMinutes?: number;
  exercises: WorkoutExercise[];
  notes?: string;
  caloriesBurned?: number;
}

export interface ProgressLog {
  id: string;
  memberId: string;
  recordedAt: string;
  weight?: number;
  bodyFatPercent?: number;
  muscleMassKg?: number;
  chest?: number;
  waist?: number;
  hips?: number;
  arms?: number;
  thighs?: number;
  calves?: number;
  shoulders?: number;
  bmi?: number;
  notes?: string;
}

export interface TransformationPhoto {
  id: string;
  memberId: string;
  photoUrl: string;
  type: 'FRONT' | 'SIDE' | 'BACK';
  takenAt: string;
  weightAtTime?: number;
}

export interface Payment {
  id: string;
  orgId: string;
  branchId: string;
  memberId: string;
  subscriptionId?: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  status: PaymentStatus;
  referenceId?: string;
  receiptUrl?: string;
  notes?: string;
  paidAt?: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  orgId: string;
  branchId?: string;
  content: string;
  mediaUrls?: string[];
  likesCount: number;
  commentsCount: number;
  isLiked?: boolean;
  createdAt: string;
  author?: Pick<User, 'id' | 'firstName' | 'lastName' | 'role'>;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, string>;
  isRead: boolean;
  createdAt: string;
}
