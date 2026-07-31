import { format, subDays, addDays, subMonths } from 'date-fns';
import type {
  User,
  AttendanceLog,
  ProgressLog,
  WorkoutSession,
  WorkoutTemplate,
  MemberSubscription,
  SubscriptionPlan,
  Payment,
  CommunityPost,
  TransformationPhoto,
  Exercise,
} from '@gymflow/shared';

// ─── Users ──────────────────────────────────────────────────────────────────

export const MOCK_USERS = {
  admin: {
    id: '1',
    firstName: 'Arjun',
    lastName: 'Sharma',
    email: 'admin@fitzone.in',
    role: 'ORG_ADMIN' as const,
    orgId: 'org1',
    branchId: 'branch1',
    joinedAt: '2023-01-15T00:00:00.000Z',
    isActive: true,
    photoUrl: undefined,
    phone: '+91 98765 43210',
    height: 175,
    weight: 78,
    bloodGroup: 'B+',
    gender: 'MALE' as const,
    dateOfBirth: '1985-06-12T00:00:00.000Z',
    emergencyContact: '+91 98765 43211',
  } as unknown as User,
  trainer: {
    id: '2',
    firstName: 'Priya',
    lastName: 'Nair',
    email: 'priya@fitzone.in',
    role: 'TRAINER' as const,
    orgId: 'org1',
    branchId: 'branch1',
    joinedAt: '2023-03-20T00:00:00.000Z',
    isActive: true,
    photoUrl: undefined,
    phone: '+91 87654 32109',
    height: 162,
    weight: 58,
    bloodGroup: 'O+',
    gender: 'FEMALE' as const,
    dateOfBirth: '1992-09-05T00:00:00.000Z',
    emergencyContact: '+91 87654 32110',
  } as unknown as User,
  member: {
    id: '3',
    firstName: 'Rahul',
    lastName: 'Verma',
    email: 'rahul@fitzone.in',
    role: 'MEMBER' as const,
    orgId: 'org1',
    branchId: 'branch1',
    joinedAt: '2023-08-01T00:00:00.000Z',
    isActive: true,
    photoUrl: undefined,
    phone: '+91 76543 21098',
    height: 178,
    weight: 82,
    bloodGroup: 'A+',
    gender: 'MALE' as const,
    dateOfBirth: '1995-03-22T00:00:00.000Z',
    emergencyContact: '+91 76543 21099',
  } as unknown as User,
};

// ─── Members ─────────────────────────────────────────────────────────────────

export const MOCK_MEMBERS: User[] = [
  { id: '3', firstName: 'Rahul', lastName: 'Verma', email: 'rahul@fitzone.in', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2023-08-01T00:00:00.000Z', isActive: true, phone: '+91 76543 21098', height: 178, weight: 82, bloodGroup: 'A+', gender: 'MALE', dateOfBirth: '1995-03-22T00:00:00.000Z', emergencyContact: '+91 76543 21099' },
  { id: '4', firstName: 'Sneha', lastName: 'Patel', email: 'sneha@gmail.com', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2023-09-10T00:00:00.000Z', isActive: true, phone: '+91 91234 56789', height: 158, weight: 56, bloodGroup: 'A-', gender: 'FEMALE', dateOfBirth: '1998-11-14T00:00:00.000Z', emergencyContact: '+91 91234 56790' },
  { id: '5', firstName: 'Vikram', lastName: 'Singh', email: 'vikram@gmail.com', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2023-07-22T00:00:00.000Z', isActive: true, phone: '+91 82345 67890', height: 183, weight: 90, bloodGroup: 'B-', gender: 'MALE', dateOfBirth: '1990-05-30T00:00:00.000Z', emergencyContact: '+91 82345 67891' },
  { id: '6', firstName: 'Kavya', lastName: 'Reddy', email: 'kavya@gmail.com', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2024-01-05T00:00:00.000Z', isActive: true, phone: '+91 73456 78901', height: 163, weight: 60, bloodGroup: 'O-', gender: 'FEMALE', dateOfBirth: '1997-02-18T00:00:00.000Z', emergencyContact: '+91 73456 78902' },
  { id: '7', firstName: 'Aditya', lastName: 'Kumar', email: 'aditya@gmail.com', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2024-02-14T00:00:00.000Z', isActive: false, phone: '+91 64567 89012', height: 170, weight: 68, bloodGroup: 'AB+', gender: 'MALE', dateOfBirth: '1993-08-08T00:00:00.000Z', emergencyContact: '+91 64567 89013' },
  { id: '8', firstName: 'Meera', lastName: 'Iyer', email: 'meera@gmail.com', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2023-11-30T00:00:00.000Z', isActive: true, phone: '+91 55678 90123', height: 155, weight: 50, bloodGroup: 'B+', gender: 'FEMALE', dateOfBirth: '2000-12-25T00:00:00.000Z', emergencyContact: '+91 55678 90124' },
  { id: '9', firstName: 'Rohan', lastName: 'Gupta', email: 'rohan@gmail.com', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2024-03-01T00:00:00.000Z', isActive: true, phone: '+91 46789 01234', height: 176, weight: 75, bloodGroup: 'O+', gender: 'MALE', dateOfBirth: '1996-07-19T00:00:00.000Z', emergencyContact: '+91 46789 01235' },
  { id: '10', firstName: 'Ananya', lastName: 'Bose', email: 'ananya@gmail.com', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2024-04-10T00:00:00.000Z', isActive: true, phone: '+91 37890 12345', height: 161, weight: 55, bloodGroup: 'A+', gender: 'FEMALE', dateOfBirth: '1999-04-03T00:00:00.000Z', emergencyContact: '+91 37890 12346' },
  { id: '11', firstName: 'Karan', lastName: 'Malhotra', email: 'karan@gmail.com', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2023-12-15T00:00:00.000Z', isActive: false, phone: '+91 28901 23456', height: 180, weight: 85, bloodGroup: 'B+', gender: 'MALE', dateOfBirth: '1988-10-10T00:00:00.000Z', emergencyContact: '+91 28901 23457' },
  { id: '12', firstName: 'Divya', lastName: 'Nambiar', email: 'divya@gmail.com', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2024-05-20T00:00:00.000Z', isActive: true, phone: '+91 19012 34567', height: 157, weight: 53, bloodGroup: 'AB-', gender: 'FEMALE', dateOfBirth: '2001-01-28T00:00:00.000Z', emergencyContact: '+91 19012 34568' },
  { id: '13', firstName: 'Suresh', lastName: 'Pillai', email: 'suresh@gmail.com', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2024-06-01T00:00:00.000Z', isActive: true, phone: '+91 09123 45678', height: 168, weight: 72, bloodGroup: 'O+', gender: 'MALE', dateOfBirth: '1991-06-15T00:00:00.000Z', emergencyContact: '+91 09123 45679' },
  { id: '14', firstName: 'Pooja', lastName: 'Saxena', email: 'pooja@gmail.com', role: 'MEMBER', orgId: 'org1', branchId: 'branch1', joinedAt: '2024-06-15T00:00:00.000Z', isActive: true, phone: '+91 98712 34560', height: 165, weight: 61, bloodGroup: 'A-', gender: 'FEMALE', dateOfBirth: '1994-09-09T00:00:00.000Z', emergencyContact: '+91 98712 34561' },
] as unknown as User[];

// ─── Attendance ───────────────────────────────────────────────────────────────

export const MOCK_ATTENDANCE_TODAY: AttendanceLog[] = Array.from({ length: 8 }, (_, i) => ({
  id: `att-today-${i + 1}`,
  memberId: MOCK_MEMBERS[i].id,
  member: MOCK_MEMBERS[i] as User,
  type: i % 5 === 4 ? ('CHECK_OUT' as const) : ('CHECK_IN' as const),
  timestamp: format(new Date().setHours(6 + i, 10 + (i * 7 % 50)), "yyyy-MM-dd'T'HH:mm:ss.000'Z'"),
  method: (['QR', 'MANUAL', 'BIOMETRIC', 'QR'] as const)[i % 4],
  branchId: 'branch1',
}));

export const MOCK_ATTENDANCE_HISTORY: AttendanceLog[] = Array.from({ length: 30 }, (_, day) => {
  const date = subDays(new Date(), day);
  const entriesPerDay = 3 + (day % 5);
  return Array.from({ length: entriesPerDay }, (_, i) => ({
    id: `att-hist-${day}-${i}`,
    memberId: MOCK_MEMBERS[i % MOCK_MEMBERS.length].id,
    member: MOCK_MEMBERS[i % MOCK_MEMBERS.length] as User,
    type: 'CHECK_IN' as const,
    timestamp: format(new Date(date).setHours(6 + i * 2, 0), "yyyy-MM-dd'T'HH:mm:ss.000'Z'"),
    method: 'QR' as const,
    branchId: 'branch1',
  }));
}).flat();

export const MOCK_ATTENDANCE_STATS = {
  today: 23,
  week: 142,
  month: 489,
};

// ─── Plans ────────────────────────────────────────────────────────────────────

export const MOCK_PLANS: SubscriptionPlan[] = [
  {
    id: 'plan1',
    orgId: 'org1',
    name: 'Monthly',
    price: 999,
    durationDays: 30,
    features: ['Unlimited gym access', 'Locker facility', 'Basic fitness assessment'],
    isActive: true,
  },
  {
    id: 'plan2',
    orgId: 'org1',
    name: 'Quarterly',
    price: 2499,
    durationDays: 90,
    features: ['Unlimited gym access', 'Locker facility', 'Monthly fitness assessment', '1 personal trainer session'],
    isActive: true,
  },
  {
    id: 'plan3',
    orgId: 'org1',
    name: 'Annual',
    price: 7999,
    durationDays: 365,
    features: ['Unlimited gym access', 'Locker facility', 'Weekly fitness assessment', '12 personal trainer sessions', 'Diet consultation', 'Priority booking'],
    isActive: true,
  },
];

// ─── Subscriptions ────────────────────────────────────────────────────────────

export const MOCK_SUBSCRIPTIONS: (MemberSubscription & { member: User })[] = [
  { id: 'sub1', memberId: '3', planId: 'plan3', startDate: '2024-01-01T00:00:00.000Z', endDate: addDays(new Date(), 180).toISOString(), status: 'ACTIVE', autoRenew: true, plan: MOCK_PLANS[2], member: MOCK_MEMBERS[0] },
  { id: 'sub2', memberId: '4', planId: 'plan1', startDate: '2024-06-01T00:00:00.000Z', endDate: addDays(new Date(), 5).toISOString(), status: 'ACTIVE', autoRenew: false, plan: MOCK_PLANS[0], member: MOCK_MEMBERS[1] },
  { id: 'sub3', memberId: '5', planId: 'plan2', startDate: '2024-04-15T00:00:00.000Z', endDate: addDays(new Date(), 45).toISOString(), status: 'ACTIVE', autoRenew: true, plan: MOCK_PLANS[1], member: MOCK_MEMBERS[2] },
  { id: 'sub4', memberId: '6', planId: 'plan1', startDate: '2024-06-15T00:00:00.000Z', endDate: addDays(new Date(), 3).toISOString(), status: 'ACTIVE', autoRenew: false, plan: MOCK_PLANS[0], member: MOCK_MEMBERS[3] },
  { id: 'sub5', memberId: '7', planId: 'plan2', startDate: '2024-02-14T00:00:00.000Z', endDate: subDays(new Date(), 10).toISOString(), status: 'EXPIRED', autoRenew: false, plan: MOCK_PLANS[1], member: MOCK_MEMBERS[4] },
  { id: 'sub6', memberId: '8', planId: 'plan3', startDate: '2023-12-01T00:00:00.000Z', endDate: addDays(new Date(), 150).toISOString(), status: 'ACTIVE', autoRenew: true, plan: MOCK_PLANS[2], member: MOCK_MEMBERS[5] },
  { id: 'sub7', memberId: '9', planId: 'plan1', startDate: '2024-05-01T00:00:00.000Z', endDate: addDays(new Date(), 6).toISOString(), status: 'ACTIVE', autoRenew: false, plan: MOCK_PLANS[0], member: MOCK_MEMBERS[6] },
  { id: 'sub8', memberId: '10', planId: 'plan2', startDate: '2024-04-10T00:00:00.000Z', endDate: addDays(new Date(), 70).toISOString(), status: 'ACTIVE', autoRenew: true, plan: MOCK_PLANS[1], member: MOCK_MEMBERS[7] },
  { id: 'sub9', memberId: '11', planId: 'plan1', startDate: '2023-12-15T00:00:00.000Z', endDate: subDays(new Date(), 25).toISOString(), status: 'EXPIRED', autoRenew: false, plan: MOCK_PLANS[0], member: MOCK_MEMBERS[8] },
  { id: 'sub10', memberId: '12', planId: 'plan3', startDate: '2024-05-20T00:00:00.000Z', endDate: addDays(new Date(), 320).toISOString(), status: 'ACTIVE', autoRenew: true, plan: MOCK_PLANS[2], member: MOCK_MEMBERS[9] },
  { id: 'sub11', memberId: '13', planId: 'plan2', startDate: '2024-06-01T00:00:00.000Z', endDate: addDays(new Date(), 60).toISOString(), status: 'ACTIVE', autoRenew: false, plan: MOCK_PLANS[1], member: MOCK_MEMBERS[10] },
  { id: 'sub12', memberId: '14', planId: 'plan1', startDate: '2024-06-15T00:00:00.000Z', endDate: addDays(new Date(), 4).toISOString(), status: 'ACTIVE', autoRenew: false, plan: MOCK_PLANS[0], member: MOCK_MEMBERS[11] },
] as unknown as (MemberSubscription & { member: User })[];

// ─── Payments ─────────────────────────────────────────────────────────────────

const paymentMethods = ['CASH', 'UPI', 'CARD', 'NET_BANKING', 'WALLET'] as const;
const paymentStatuses = ['SUCCESS', 'SUCCESS', 'SUCCESS', 'SUCCESS', 'PENDING', 'FAILED', 'REFUNDED'] as const;

export const MOCK_PAYMENTS: (Payment & { member: { firstName: string; lastName: string } })[] = Array.from({ length: 20 }, (_, i) => {
  const member = MOCK_MEMBERS[i % MOCK_MEMBERS.length];
  const plan = MOCK_PLANS[i % MOCK_PLANS.length];
  const daysAgo = i * 3;
  const paidDate = subDays(new Date(), daysAgo);
  return {
    id: `pay${i + 1}`,
    memberId: member.id,
    orgId: 'org1',
    branchId: 'branch1',
    amount: plan.price,
    currency: 'INR',
    method: paymentMethods[i % paymentMethods.length],
    status: paymentStatuses[i % paymentStatuses.length],
    subscriptionId: `sub${(i % 12) + 1}`,
    referenceId: `REF${String(100000 + i * 7823).padStart(10, '0')}`,
    notes: i % 4 === 0 ? `${plan.name} plan renewal` : undefined,
    paidAt: paidDate.toISOString(),
    createdAt: paidDate.toISOString(),
    member: { firstName: member.firstName, lastName: member.lastName },
  };
});

export const MOCK_PAYMENT_STATS = {
  today: 4999,
  month: 87450,
  year: 892000,
};

// ─── Exercises ────────────────────────────────────────────────────────────────

export const MOCK_EXERCISES: Exercise[] = [
  { id: 'ex1', name: 'Bench Press', muscleGroup: 'CHEST', orgId: 'org1', description: 'Barbell bench press', isCustom: false },
  { id: 'ex2', name: 'Incline Dumbbell Press', muscleGroup: 'CHEST', orgId: 'org1', description: 'Incline bench with dumbbells', isCustom: false },
  { id: 'ex3', name: 'Pull-ups', muscleGroup: 'BACK', orgId: 'org1', description: 'Bodyweight pull-ups', isCustom: false },
  { id: 'ex4', name: 'Deadlift', muscleGroup: 'BACK', orgId: 'org1', description: 'Conventional deadlift', isCustom: false },
  { id: 'ex5', name: 'Shoulder Press', muscleGroup: 'SHOULDERS', orgId: 'org1', description: 'Overhead barbell press', isCustom: false },
  { id: 'ex6', name: 'Lateral Raises', muscleGroup: 'SHOULDERS', orgId: 'org1', description: 'Dumbbell lateral raises', isCustom: false },
  { id: 'ex7', name: 'Bicep Curls', muscleGroup: 'ARMS', orgId: 'org1', description: 'Dumbbell bicep curls', isCustom: false },
  { id: 'ex8', name: 'Tricep Dips', muscleGroup: 'ARMS', orgId: 'org1', description: 'Bodyweight tricep dips', isCustom: false },
  { id: 'ex9', name: 'Plank', muscleGroup: 'CORE', orgId: 'org1', description: 'Core stability exercise', isCustom: false },
  { id: 'ex10', name: 'Crunches', muscleGroup: 'CORE', orgId: 'org1', description: 'Abdominal crunches', isCustom: false },
  { id: 'ex11', name: 'Squats', muscleGroup: 'LEGS', orgId: 'org1', description: 'Barbell back squats', isCustom: false },
  { id: 'ex12', name: 'Leg Press', muscleGroup: 'LEGS', orgId: 'org1', description: 'Machine leg press', isCustom: false },
  { id: 'ex13', name: 'Hip Thrusts', muscleGroup: 'GLUTES', orgId: 'org1', description: 'Barbell hip thrusts', isCustom: false },
  { id: 'ex14', name: 'Burpees', muscleGroup: 'FULL_BODY', orgId: 'org1', description: 'Full body conditioning', isCustom: false },
  { id: 'ex15', name: 'Treadmill Run', muscleGroup: 'CARDIO', orgId: 'org1', description: '5km treadmill run', isCustom: false },
];

// ─── Workout Templates ────────────────────────────────────────────────────────

export const MOCK_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'tmpl1',
    orgId: 'org1',
    name: 'Push Day — Chest & Shoulders',
    description: 'Focused push session targeting chest, shoulders and triceps for maximum hypertrophy.',
    durationMinutes: 60,
    isPublic: true,
    tags: ['push', 'chest', 'hypertrophy'],
    exercises: [
      { exerciseId: 'ex1', exercise: MOCK_EXERCISES[0], sets: [{ reps: 10, weight: 80, restSeconds: 90 }, { reps: 8, weight: 85, restSeconds: 90 }, { reps: 6, weight: 90, restSeconds: 120 }], order: 0 },
      { exerciseId: 'ex2', exercise: MOCK_EXERCISES[1], sets: [{ reps: 12, weight: 24, restSeconds: 60 }, { reps: 10, weight: 26, restSeconds: 60 }, { reps: 10, weight: 26, restSeconds: 60 }], order: 1 },
      { exerciseId: 'ex5', exercise: MOCK_EXERCISES[4], sets: [{ reps: 10, weight: 60, restSeconds: 90 }, { reps: 8, weight: 65, restSeconds: 90 }], order: 2 },
      { exerciseId: 'ex8', exercise: MOCK_EXERCISES[7], sets: [{ reps: 15, weight: 0, restSeconds: 60 }, { reps: 12, weight: 0, restSeconds: 60 }], order: 3 },
    ],
  },
  {
    id: 'tmpl2',
    orgId: 'org1',
    name: 'Pull Day — Back & Biceps',
    description: 'Compound and isolation movements to build a strong, wide back with defined biceps.',
    durationMinutes: 55,
    isPublic: true,
    tags: ['pull', 'back', 'strength'],
    exercises: [
      { exerciseId: 'ex4', exercise: MOCK_EXERCISES[3], sets: [{ reps: 5, weight: 120, restSeconds: 180 }, { reps: 5, weight: 130, restSeconds: 180 }, { reps: 3, weight: 140, restSeconds: 180 }], order: 0 },
      { exerciseId: 'ex3', exercise: MOCK_EXERCISES[2], sets: [{ reps: 8, weight: 0, restSeconds: 90 }, { reps: 6, weight: 0, restSeconds: 90 }, { reps: 5, weight: 0, restSeconds: 90 }], order: 1 },
      { exerciseId: 'ex7', exercise: MOCK_EXERCISES[6], sets: [{ reps: 12, weight: 16, restSeconds: 60 }, { reps: 10, weight: 18, restSeconds: 60 }, { reps: 10, weight: 18, restSeconds: 60 }], order: 2 },
    ],
  },
  {
    id: 'tmpl3',
    orgId: 'org1',
    name: 'Leg Day — Quads & Glutes',
    description: 'Lower body power session focusing on quads, hamstrings and glutes.',
    durationMinutes: 65,
    isPublic: false,
    tags: ['legs', 'lower-body', 'power'],
    exercises: [
      { exerciseId: 'ex11', exercise: MOCK_EXERCISES[10], sets: [{ reps: 8, weight: 100, restSeconds: 120 }, { reps: 6, weight: 110, restSeconds: 120 }, { reps: 5, weight: 120, restSeconds: 150 }], order: 0 },
      { exerciseId: 'ex12', exercise: MOCK_EXERCISES[11], sets: [{ reps: 12, weight: 120, restSeconds: 90 }, { reps: 10, weight: 130, restSeconds: 90 }, { reps: 10, weight: 130, restSeconds: 90 }], order: 1 },
      { exerciseId: 'ex13', exercise: MOCK_EXERCISES[12], sets: [{ reps: 15, weight: 70, restSeconds: 60 }, { reps: 12, weight: 80, restSeconds: 60 }, { reps: 12, weight: 80, restSeconds: 60 }], order: 2 },
      { exerciseId: 'ex9', exercise: MOCK_EXERCISES[8], sets: [{ reps: 60, weight: 0, restSeconds: 60 }], order: 3 },
    ],
  },
];

// ─── Workout Sessions ─────────────────────────────────────────────────────────

export const MOCK_WORKOUT_SESSIONS: WorkoutSession[] = Array.from({ length: 10 }, (_, i) => ({
  id: `ws${i + 1}`,
  memberId: MOCK_MEMBERS[i % 3].id,
  orgId: 'org1',
  branchId: 'branch1',
  templateId: MOCK_TEMPLATES[i % 3].id,
  startedAt: subDays(new Date(), i * 3).toISOString(),
  completedAt: subDays(new Date(), i * 3).toISOString(),
  durationMinutes: 45 + (i % 5) * 10,
  caloriesBurned: 300 + i * 40,
  exercises: MOCK_TEMPLATES[i % 3].exercises,
  notes: i % 3 === 0 ? 'Great session, hit a new PR!' : i % 3 === 1 ? 'Felt strong today.' : undefined,
})) as unknown as WorkoutSession[];

// ─── Progress Logs ────────────────────────────────────────────────────────────

export const MOCK_PROGRESS_LOGS: ProgressLog[] = Array.from({ length: 8 }, (_, i) => {
  const baseWeight = 82;
  const weightChange = -(i * 0.4);
  const weight = baseWeight + weightChange;
  return {
    id: `prog${i + 1}`,
    memberId: '3',
    recordedAt: subMonths(new Date(), 2 - i * 0.25).toISOString(),
    weight: parseFloat(weight.toFixed(1)),
    height: 178,
    bmi: parseFloat((weight / (1.78 * 1.78)).toFixed(1)),
    bodyFatPercent: parseFloat((20 - i * 0.3).toFixed(1)),
    muscleMassKg: parseFloat((62 + i * 0.5).toFixed(1)),
    chest: 98 - i * 0.3,
    waist: 86 - i * 0.6,
    hips: 95 - i * 0.2,
    arms: 35 + i * 0.2,
    thighs: 55 - i * 0.1,
    calves: 38,
    shoulders: 115 + i * 0.1,
    notes: i === 0 ? 'Starting measurements' : i === 7 ? 'Feeling great, visible progress!' : undefined,
  };
});

// ─── Transformation Photos ────────────────────────────────────────────────────

const photoColors = {
  FRONT: ['#dbeafe', '#bfdbfe'],
  SIDE: ['#dcfce7', '#bbf7d0'],
  BACK: ['#fef3c7', '#fde68a'],
};

export const MOCK_TRANSFORMATION_PHOTOS: TransformationPhoto[] = [
  { id: 'photo1', memberId: '3', type: 'FRONT', photoUrl: '', takenAt: subMonths(new Date(), 2).toISOString(), weightAtTime: 82 },
  { id: 'photo2', memberId: '3', type: 'SIDE', photoUrl: '', takenAt: subMonths(new Date(), 2).toISOString(), weightAtTime: 82 },
  { id: 'photo3', memberId: '3', type: 'BACK', photoUrl: '', takenAt: subMonths(new Date(), 2).toISOString(), weightAtTime: 82 },
  { id: 'photo4', memberId: '3', type: 'FRONT', photoUrl: '', takenAt: subMonths(new Date(), 1).toISOString(), weightAtTime: 80.1 },
  { id: 'photo5', memberId: '3', type: 'SIDE', photoUrl: '', takenAt: subMonths(new Date(), 1).toISOString(), weightAtTime: 80.1 },
  { id: 'photo6', memberId: '3', type: 'BACK', photoUrl: '', takenAt: subMonths(new Date(), 1).toISOString(), weightAtTime: 80.1 },
];

export const MOCK_PHOTO_COLORS = photoColors;

// ─── Community Posts ──────────────────────────────────────────────────────────

export const MOCK_COMMUNITY_POSTS: (CommunityPost & { isLiked: boolean; isPinned?: boolean })[] = [
  {
    id: 'post1',
    orgId: 'org1',
    authorId: '2',
    content: 'Big shoutout to all our morning warriors who showed up at 6am today despite the rain! Your dedication is truly inspiring. Keep pushing, the results will come!',
    mediaUrls: [],
    likesCount: 24,
    commentsCount: 5,
    isLiked: false,
    isPinned: true,
    createdAt: subDays(new Date(), 1).toISOString(),
    author: { id: '2', firstName: 'Priya', lastName: 'Nair', role: 'TRAINER' },
  },
  {
    id: 'post2',
    orgId: 'org1',
    authorId: '3',
    content: 'Just hit a new personal record on deadlifts — 140kg! Three months ago I could barely do 80kg. The structured training plan from Priya really works. Thank you FitZone!',
    mediaUrls: [],
    likesCount: 41,
    commentsCount: 8,
    isLiked: true,
    isPinned: false,
    createdAt: subDays(new Date(), 2).toISOString(),
    author: { id: '3', firstName: 'Rahul', lastName: 'Verma', role: 'MEMBER' },
  },
  {
    id: 'post3',
    orgId: 'org1',
    authorId: '1',
    content: "ANNOUNCEMENT: New equipment arrives next Monday! We're adding 4 new cable machines, a dedicated stretching zone, and upgrading the cardio section. Exciting times ahead for FitZone!",
    mediaUrls: [],
    likesCount: 67,
    commentsCount: 12,
    isLiked: false,
    isPinned: true,
    createdAt: subDays(new Date(), 3).toISOString(),
    author: { id: '1', firstName: 'Arjun', lastName: 'Sharma', role: 'ORG_ADMIN' },
  },
  {
    id: 'post4',
    orgId: 'org1',
    authorId: '4',
    content: 'Lost 5kg in my first month here! The community support and trainer guidance has been incredible. Sneha from the reception team is always so welcoming. Highly recommend FitZone to everyone!',
    mediaUrls: [],
    likesCount: 33,
    commentsCount: 7,
    isLiked: false,
    isPinned: false,
    createdAt: subDays(new Date(), 5).toISOString(),
    author: { id: '4', firstName: 'Sneha', lastName: 'Patel', role: 'MEMBER' },
  },
  {
    id: 'post5',
    orgId: 'org1',
    authorId: '2',
    content: 'Nutrition tip of the week: Post-workout protein intake within 30 minutes significantly improves muscle recovery. Aim for 25-40g of protein paired with fast-acting carbs. Whey protein + banana = perfect combo!',
    mediaUrls: [],
    likesCount: 28,
    commentsCount: 4,
    isLiked: true,
    isPinned: false,
    createdAt: subDays(new Date(), 7).toISOString(),
    author: { id: '2', firstName: 'Priya', lastName: 'Nair', role: 'TRAINER' },
  },
  {
    id: 'post6',
    orgId: 'org1',
    authorId: '5',
    content: "Who else is doing the Diwali fitness challenge? Already on day 10 of no sugar! The accountability group on WhatsApp is keeping me going. Let's finish strong!",
    mediaUrls: [],
    likesCount: 19,
    commentsCount: 6,
    isLiked: false,
    isPinned: false,
    createdAt: subDays(new Date(), 10).toISOString(),
    author: { id: '5', firstName: 'Vikram', lastName: 'Singh', role: 'MEMBER' },
  },
];

export const MOCK_POST_COMMENTS: Record<string, { id: string; content: string; author: { firstName: string; lastName: string } }[]> = {
  post1: [
    { id: 'c1', content: "We're here rain or shine!", author: { firstName: 'Rahul', lastName: 'Verma' } },
    { id: 'c2', content: 'Best gym community ever!', author: { firstName: 'Sneha', lastName: 'Patel' } },
  ],
  post2: [
    { id: 'c3', content: "That's amazing progress! Inspired!", author: { firstName: 'Priya', lastName: 'Nair' } },
    { id: 'c4', content: 'Beast mode activated!', author: { firstName: 'Vikram', lastName: 'Singh' } },
  ],
  post3: [
    { id: 'c5', content: "Can't wait for the new equipment!", author: { firstName: 'Rahul', lastName: 'Verma' } },
    { id: 'c6', content: 'Finally! The cable section needed an upgrade.', author: { firstName: 'Kavya', lastName: 'Reddy' } },
  ],
  post4: [
    { id: 'c7', content: 'You look amazing! Keep it up!', author: { firstName: 'Meera', lastName: 'Iyer' } },
    { id: 'c8', content: 'Inspiring transformation!', author: { firstName: 'Priya', lastName: 'Nair' } },
  ],
  post5: [
    { id: 'c9', content: 'Thanks for the tip! Started using whey right after gym.', author: { firstName: 'Rahul', lastName: 'Verma' } },
    { id: 'c10', content: 'Chicken rice works too!', author: { firstName: 'Vikram', lastName: 'Singh' } },
  ],
  post6: [
    { id: 'c11', content: 'Day 10 here too! The group is on fire!', author: { firstName: 'Sneha', lastName: 'Patel' } },
    { id: 'c12', content: 'Great challenge idea! Love it.', author: { firstName: 'Ananya', lastName: 'Bose' } },
  ],
};

// ─── Notifications ────────────────────────────────────────────────────────────

export const MOCK_NOTIFICATIONS = [
  { id: 'n1', type: 'EXPIRY', title: 'Subscription expiring soon', message: "Sneha Patel's monthly plan expires in 5 days", read: false, createdAt: subDays(new Date(), 0).toISOString() },
  { id: 'n2', type: 'PAYMENT', title: 'Payment received', message: 'Rahul Verma paid ₹7,999 for annual plan', read: false, createdAt: subDays(new Date(), 1).toISOString() },
  { id: 'n3', type: 'CHECKIN', title: 'High attendance today', message: '47 members checked in — record for a Tuesday!', read: true, createdAt: subDays(new Date(), 1).toISOString() },
  { id: 'n4', type: 'EXPIRY', title: 'Subscription expiring soon', message: "Kavya Reddy's plan expires in 3 days", read: false, createdAt: subDays(new Date(), 2).toISOString() },
  { id: 'n5', type: 'MEMBER', title: 'New member joined', message: 'Divya Nambiar signed up for the annual plan', read: true, createdAt: subDays(new Date(), 3).toISOString() },
  { id: 'n6', type: 'PAYMENT', title: 'Payment failed', message: "Karan Malhotra's auto-renewal failed", read: false, createdAt: subDays(new Date(), 4).toISOString() },
  { id: 'n7', type: 'MEMBER', title: 'New member joined', message: 'Pooja Saxena signed up for the monthly plan', read: true, createdAt: subDays(new Date(), 5).toISOString() },
  { id: 'n8', type: 'REPORT', title: 'Weekly report ready', message: "This week's performance report is available", read: true, createdAt: subDays(new Date(), 7).toISOString() },
];

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

export const MOCK_DASHBOARD_STATS = {
  checkInsToday: 23,
  activeMembers: 147,
  revenueMonth: 87450,
  expiringSoon: 8,
  checkinTrend: 12,
  memberTrend: 4,
  revenueTrend: 8,
};

// ─── Revenue Data (30 days) ───────────────────────────────────────────────────

export const MOCK_REVENUE_DATA = Array.from({ length: 30 }, (_, i) => {
  const date = subDays(new Date(), 29 - i);
  const base = 2500 + Math.sin(i * 0.7) * 800;
  const weekendBoost = [0, 6].includes(date.getDay()) ? 1.4 : 1;
  const amount = Math.round(base * weekendBoost + Math.random() * 400);
  return {
    date: format(date, 'MMM d'),
    amount,
    fullDate: date.toISOString(),
  };
});

// ─── Member Growth (12 months) ────────────────────────────────────────────────

export const MOCK_MEMBER_GROWTH = Array.from({ length: 12 }, (_, i) => ({
  month: format(subMonths(new Date(), 11 - i), 'MMM yy'),
  count: 90 + i * 5 + Math.floor(Math.random() * 8),
  new: 4 + Math.floor(Math.random() * 8),
}));

// ─── Streaks ──────────────────────────────────────────────────────────────────

export const MOCK_STREAKS = [
  { memberId: '3', currentStreak: 21, longestStreak: 35, lastWorkout: '2026-07-30', weeklyGoal: 5, weekCompleted: 4 },
  { memberId: '4', currentStreak: 14, longestStreak: 22, lastWorkout: '2026-07-30', weeklyGoal: 4, weekCompleted: 3 },
  { memberId: '5', currentStreak: 30, longestStreak: 45, lastWorkout: '2026-07-30', weeklyGoal: 5, weekCompleted: 5 },
  { memberId: '6', currentStreak: 7, longestStreak: 14, lastWorkout: '2026-07-29', weeklyGoal: 3, weekCompleted: 3 },
  { memberId: '7', currentStreak: 0, longestStreak: 8, lastWorkout: '2026-07-20', weeklyGoal: 4, weekCompleted: 0 },
  { memberId: '8', currentStreak: 45, longestStreak: 60, lastWorkout: '2026-07-30', weeklyGoal: 6, weekCompleted: 6 },
  { memberId: '9', currentStreak: 3, longestStreak: 10, lastWorkout: '2026-07-29', weeklyGoal: 3, weekCompleted: 2 },
  { memberId: '10', currentStreak: 18, longestStreak: 25, lastWorkout: '2026-07-30', weeklyGoal: 5, weekCompleted: 4 },
  { memberId: '11', currentStreak: 0, longestStreak: 5, lastWorkout: '2026-07-15', weeklyGoal: 2, weekCompleted: 0 },
  { memberId: '12', currentStreak: 12, longestStreak: 20, lastWorkout: '2026-07-30', weeklyGoal: 4, weekCompleted: 3 },
  { memberId: '13', currentStreak: 9, longestStreak: 15, lastWorkout: '2026-07-30', weeklyGoal: 3, weekCompleted: 3 },
  { memberId: '14', currentStreak: 25, longestStreak: 28, lastWorkout: '2026-07-30', weeklyGoal: 5, weekCompleted: 5 },
];

// ─── Client Arrivals ──────────────────────────────────────────────────────────

export const MOCK_CLIENT_ARRIVALS = [
  { memberId: '4', name: 'Preethi Sharma', checkInTime: '08:42 AM', streak: 14, checkedIn: true },
  { memberId: '5', name: 'Vikram Singh', checkInTime: '09:15 AM', streak: 30, checkedIn: true },
  { memberId: '6', name: 'Ananya Krishnan', checkInTime: '09:32 AM', streak: 7, checkedIn: true },
  { memberId: '10', name: 'Deepa Menon', checkInTime: '10:05 AM', streak: 18, checkedIn: true },
  { memberId: '12', name: 'Rajan Pillai', checkInTime: '10:22 AM', streak: 12, checkedIn: true },
  { memberId: '8', name: 'Meera Iyer', checkInTime: null, streak: 45, checkedIn: false },
  { memberId: '9', name: 'Rohan Gupta', checkInTime: null, streak: 3, checkedIn: false },
  { memberId: '14', name: 'Pooja Saxena', checkInTime: null, streak: 25, checkedIn: false },
];

// ─── Achievements ─────────────────────────────────────────────────────────────

export const MOCK_ACHIEVEMENTS = [
  { id: 'ach1', title: 'First Workout', description: 'Completed your very first session', icon: '🏋️', unlockedAt: '2023-08-02', memberId: '3', tier: 'bronze' as const },
  { id: 'ach2', title: '7-Day Streak', description: 'Worked out 7 days in a row', icon: '🔥', unlockedAt: '2023-08-09', memberId: '3', tier: 'silver' as const },
  { id: 'ach3', title: '30-Day Streak', description: 'Maintained a 30-day workout streak', icon: '💪', unlockedAt: '2023-09-01', memberId: '3', tier: 'gold' as const },
  { id: 'ach4', title: '50 Sessions', description: 'Completed 50 workout sessions', icon: '🏆', unlockedAt: '2024-01-15', memberId: '3', tier: 'gold' as const },
  { id: 'ach5', title: '100kg Bench', description: 'Bench pressed 100kg', icon: '🦁', unlockedAt: null, memberId: '3', tier: 'gold' as const },
  { id: 'ach6', title: '6-Month Member', description: 'Been a member for 6 months', icon: '⭐', unlockedAt: '2024-02-01', memberId: '3', tier: 'silver' as const },
];

// ─── Workout Log (in-progress) ────────────────────────────────────────────────

export const MOCK_WORKOUT_LOG = {
  sessionId: 'live-session-1',
  templateName: 'Push Day',
  startedAt: new Date().toISOString(),
  exercises: [
    {
      exerciseId: 'ex1',
      name: 'Bench Press',
      muscleGroup: 'CHEST',
      sets: [
        { setNum: 1, targetReps: 10, actualReps: 10, weight: 80, completed: true },
        { setNum: 2, targetReps: 8, actualReps: 8, weight: 85, completed: true },
        { setNum: 3, targetReps: 6, actualReps: 0, weight: 90, completed: false },
      ],
    },
    {
      exerciseId: 'ex5',
      name: 'Shoulder Press',
      muscleGroup: 'SHOULDERS',
      sets: [
        { setNum: 1, targetReps: 10, actualReps: 0, weight: 60, completed: false },
        { setNum: 2, targetReps: 8, actualReps: 0, weight: 65, completed: false },
      ],
    },
  ],
};

// ─── Trainer Clients ──────────────────────────────────────────────────────────

export const MOCK_TRAINER_CLIENTS = [
  { id: 'tc1', firstName: 'Preethi', lastName: 'Sharma', email: 'preethi@gmail.com', streak: 14, plan: 'Annual', lastSeen: '2026-07-30', checkedInToday: true },
  { id: 'tc2', firstName: 'Vikram', lastName: 'Singh', email: 'vikram@gmail.com', streak: 30, plan: 'Quarterly', lastSeen: '2026-07-30', checkedInToday: true },
  { id: 'tc3', firstName: 'Ananya', lastName: 'Krishnan', email: 'ananya@gmail.com', streak: 7, plan: 'Monthly', lastSeen: '2026-07-30', checkedInToday: true },
  { id: 'tc4', firstName: 'Deepa', lastName: 'Menon', email: 'deepa@gmail.com', streak: 18, plan: 'Annual', lastSeen: '2026-07-30', checkedInToday: true },
  { id: 'tc5', firstName: 'Rajan', lastName: 'Pillai', email: 'rajan@gmail.com', streak: 12, plan: 'Quarterly', lastSeen: '2026-07-30', checkedInToday: true },
  { id: 'tc6', firstName: 'Meera', lastName: 'Iyer', email: 'meera@gmail.com', streak: 45, plan: 'Annual', lastSeen: '2026-07-29', checkedInToday: false },
  { id: 'tc7', firstName: 'Rohan', lastName: 'Gupta', email: 'rohan@gmail.com', streak: 3, plan: 'Monthly', lastSeen: '2026-07-29', checkedInToday: false },
  { id: 'tc8', firstName: 'Pooja', lastName: 'Saxena', email: 'pooja@gmail.com', streak: 25, plan: 'Quarterly', lastSeen: '2026-07-30', checkedInToday: false },
];
