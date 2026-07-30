import { PrismaClient, Role, MuscleGroup, AttendanceMethod, PaymentMethod, PaymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const HASH_ROUNDS = 12;
const DEFAULT_PASSWORD = 'Password123!';

async function hash(password: string): Promise<string> {
  return bcrypt.hash(password, HASH_ROUNDS);
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

async function main() {
  console.log('🌱 Seeding database...');

  await prisma.$transaction([
    prisma.notification.deleteMany(),
    prisma.postReaction.deleteMany(),
    prisma.communityComment.deleteMany(),
    prisma.communityPost.deleteMany(),
    prisma.payment.deleteMany(),
    prisma.memberSubscription.deleteMany(),
    prisma.workoutSessionExercise.deleteMany(),
    prisma.workoutSession.deleteMany(),
    prisma.workoutTemplateExercise.deleteMany(),
    prisma.workoutTemplate.deleteMany(),
    prisma.transformationPhoto.deleteMany(),
    prisma.progressLog.deleteMany(),
    prisma.attendanceLog.deleteMany(),
    prisma.trainerAssignment.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.user.deleteMany(),
    prisma.subscriptionPlan.deleteMany(),
    prisma.exercise.deleteMany(),
    prisma.branch.deleteMany(),
    prisma.organization.deleteMany(),
  ]);

  console.log('  ✓ Cleared existing data');

  // ── Organization ──────────────────────────────────────────────────────────
  const org = await prisma.organization.create({
    data: {
      name: 'FitZone Gyms',
      slug: 'fitzone',
      phone: '+91-80-4000-0000',
      email: 'info@fitzonesgym.com',
      address: 'No. 1, Fitness Avenue, Bangalore',
      website: 'https://fitzone.example.com',
      primaryColor: '#FF6B35',
      timezone: 'Asia/Kolkata',
      country: 'IN',
      currency: 'INR',
    },
  });

  console.log('  ✓ Organization created');

  // ── Branches ──────────────────────────────────────────────────────────────
  const branchMain = await prisma.branch.create({
    data: {
      orgId: org.id,
      name: 'Main Branch',
      address: '123 MG Road',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560001',
      phone: '+91-80-4001-0001',
      email: 'main@fitzone.example.com',
      latitude: 12.9716,
      longitude: 77.5946,
      openTime: '05:00',
      closeTime: '23:00',
      workingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'],
      capacity: 200,
    },
  });

  const branchDt = await prisma.branch.create({
    data: {
      orgId: org.id,
      name: 'Downtown Branch',
      address: '456 Brigade Road',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560025',
      phone: '+91-80-4001-0002',
      email: 'downtown@fitzone.example.com',
      latitude: 12.9758,
      longitude: 77.6083,
      openTime: '06:00',
      closeTime: '22:00',
      workingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'],
      capacity: 150,
    },
  });

  console.log('  ✓ Branches created');

  // ── Users ─────────────────────────────────────────────────────────────────
  const pw = await hash(DEFAULT_PASSWORD);

  const superAdmin = await prisma.user.create({
    data: {
      orgId: org.id,
      email: 'superadmin@fitzone.example.com',
      passwordHash: pw,
      firstName: 'Super',
      lastName: 'Admin',
      role: Role.SUPER_ADMIN,
      referralCode: 'SUPRADM1',
      phone: '+91-9000000001',
    },
  });

  const orgAdmin = await prisma.user.create({
    data: {
      orgId: org.id,
      email: 'admin@fitzone.example.com',
      passwordHash: pw,
      firstName: 'Rajesh',
      lastName: 'Kumar',
      role: Role.ORG_ADMIN,
      referralCode: 'ORGADM01',
      phone: '+91-9000000002',
    },
  });

  const owner1 = await prisma.user.create({
    data: {
      orgId: org.id,
      branchId: branchMain.id,
      email: 'owner.main@fitzone.example.com',
      passwordHash: pw,
      firstName: 'Priya',
      lastName: 'Sharma',
      role: Role.BRANCH_OWNER,
      referralCode: 'OWN1MAN1',
      phone: '+91-9000000003',
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      orgId: org.id,
      branchId: branchDt.id,
      email: 'owner.downtown@fitzone.example.com',
      passwordHash: pw,
      firstName: 'Amit',
      lastName: 'Patel',
      role: Role.BRANCH_OWNER,
      referralCode: 'OWN2DT01',
      phone: '+91-9000000004',
    },
  });

  const trainer1 = await prisma.user.create({
    data: {
      orgId: org.id,
      branchId: branchMain.id,
      email: 'trainer1@fitzone.example.com',
      passwordHash: pw,
      firstName: 'Vikram',
      lastName: 'Singh',
      role: Role.TRAINER,
      referralCode: 'TRN1MAN1',
      phone: '+91-9000000005',
      height: 178,
      weight: 80,
      gender: 'MALE',
    },
  });

  const trainer2 = await prisma.user.create({
    data: {
      orgId: org.id,
      branchId: branchMain.id,
      email: 'trainer2@fitzone.example.com',
      passwordHash: pw,
      firstName: 'Sneha',
      lastName: 'Reddy',
      role: Role.TRAINER,
      referralCode: 'TRN2MAN2',
      phone: '+91-9000000006',
      height: 165,
      weight: 60,
      gender: 'FEMALE',
    },
  });

  const trainer3 = await prisma.user.create({
    data: {
      orgId: org.id,
      branchId: branchDt.id,
      email: 'trainer3@fitzone.example.com',
      passwordHash: pw,
      firstName: 'Arjun',
      lastName: 'Nair',
      role: Role.TRAINER,
      referralCode: 'TRN3DT01',
      phone: '+91-9000000007',
      height: 182,
      weight: 85,
      gender: 'MALE',
    },
  });

  const memberData = [
    { firstName: 'Ananya', lastName: 'Bose', email: 'member1@fitzone.example.com', branchId: branchMain.id, height: 162, weight: 58, gender: 'FEMALE' as const },
    { firstName: 'Rahul', lastName: 'Mehta', email: 'member2@fitzone.example.com', branchId: branchMain.id, height: 175, weight: 72, gender: 'MALE' as const },
    { firstName: 'Divya', lastName: 'Iyer', email: 'member3@fitzone.example.com', branchId: branchMain.id, height: 158, weight: 55, gender: 'FEMALE' as const },
    { firstName: 'Karthik', lastName: 'Rao', email: 'member4@fitzone.example.com', branchId: branchMain.id, height: 180, weight: 78, gender: 'MALE' as const },
    { firstName: 'Pooja', lastName: 'Verma', email: 'member5@fitzone.example.com', branchId: branchMain.id, height: 160, weight: 62, gender: 'FEMALE' as const },
    { firstName: 'Suresh', lastName: 'Pillai', email: 'member6@fitzone.example.com', branchId: branchDt.id, height: 170, weight: 75, gender: 'MALE' as const },
    { firstName: 'Meena', lastName: 'Krishnan', email: 'member7@fitzone.example.com', branchId: branchDt.id, height: 155, weight: 52, gender: 'FEMALE' as const },
    { firstName: 'Deepak', lastName: 'Joshi', email: 'member8@fitzone.example.com', branchId: branchDt.id, height: 172, weight: 68, gender: 'MALE' as const },
    { firstName: 'Nisha', lastName: 'Gupta', email: 'member9@fitzone.example.com', branchId: branchDt.id, height: 163, weight: 57, gender: 'FEMALE' as const },
    { firstName: 'Rohan', lastName: 'Desai', email: 'member10@fitzone.example.com', branchId: branchDt.id, height: 177, weight: 73, gender: 'MALE' as const },
  ];

  const members = await Promise.all(
    memberData.map((m, i) =>
      prisma.user.create({
        data: {
          orgId: org.id,
          branchId: m.branchId,
          email: m.email,
          passwordHash: pw,
          firstName: m.firstName,
          lastName: m.lastName,
          role: Role.MEMBER,
          gender: m.gender,
          height: m.height,
          weight: m.weight,
          phone: `+91-900000${String(i + 8).padStart(4, '0')}`,
          referralCode: `MBR${String(i + 1).padStart(5, '0')}`,
          joinedAt: daysAgo(randomBetween(30, 180)),
        },
      }),
    ),
  );

  console.log('  ✓ Users created (1 super admin, 1 org admin, 2 branch owners, 3 trainers, 10 members)');

  // ── Trainer Assignments ────────────────────────────────────────────────────
  const mainMembers = members.filter((m) => m.branchId === branchMain.id);
  const dtMembers = members.filter((m) => m.branchId === branchDt.id);

  await Promise.all([
    ...mainMembers.map((m) =>
      prisma.trainerAssignment.create({
        data: {
          trainerId: randomItem([trainer1.id, trainer2.id]),
          memberId: m.id,
          branchId: branchMain.id,
        },
      }),
    ),
    ...dtMembers.map((m) =>
      prisma.trainerAssignment.create({
        data: { trainerId: trainer3.id, memberId: m.id, branchId: branchDt.id },
      }),
    ),
  ]);

  console.log('  ✓ Trainer assignments created');

  // ── Subscription Plans ─────────────────────────────────────────────────────
  const planMonthly = await prisma.subscriptionPlan.create({
    data: {
      orgId: org.id,
      name: 'Monthly',
      description: 'Month-to-month membership with full gym access',
      durationDays: 30,
      price: 999,
      features: ['Full gym access', 'Locker room', 'Group classes (2/week)', 'Fitness assessment'],
      maxFreeze: 1,
      branches: { connect: [{ id: branchMain.id }, { id: branchDt.id }] },
    },
  });

  const planQuarterly = await prisma.subscriptionPlan.create({
    data: {
      orgId: org.id,
      name: 'Quarterly',
      description: '3-month membership with trainer sessions',
      durationDays: 90,
      price: 2499,
      features: [
        'Full gym access',
        'Locker room',
        'Group classes (unlimited)',
        'Personal trainer (4 sessions)',
        'Diet consultation',
        '1 freeze allowed',
      ],
      maxFreeze: 2,
      branches: { connect: [{ id: branchMain.id }, { id: branchDt.id }] },
    },
  });

  const planAnnual = await prisma.subscriptionPlan.create({
    data: {
      orgId: org.id,
      name: 'Annual',
      description: 'Full year membership — best value',
      durationDays: 365,
      price: 7999,
      features: [
        'Full gym access (both branches)',
        'Locker room',
        'Group classes (unlimited)',
        'Personal trainer (12 sessions)',
        'Diet consultation (monthly)',
        'Body composition analysis (quarterly)',
        'Guest passes (4/year)',
        '2 freezes allowed',
      ],
      maxFreeze: 3,
      branches: { connect: [{ id: branchMain.id }, { id: branchDt.id }] },
    },
  });

  console.log('  ✓ Subscription plans created');

  // ── Exercises ──────────────────────────────────────────────────────────────
  const exerciseDefs: Array<{
    name: string;
    muscleGroup: MuscleGroup;
    equipment?: string;
    description?: string;
    instructions?: string;
  }> = [
    { name: 'Barbell Bench Press', muscleGroup: 'CHEST', equipment: 'Barbell', description: 'Compound chest press', instructions: 'Lie flat, grip barbell slightly wider than shoulder width, lower to chest and press up.' },
    { name: 'Push-Ups', muscleGroup: 'CHEST', equipment: 'Bodyweight', description: 'Classic chest builder', instructions: 'Start in plank, lower chest to floor keeping elbows at 45°, press back up.' },
    { name: 'Incline Dumbbell Press', muscleGroup: 'CHEST', equipment: 'Dumbbells', description: 'Upper chest focus', instructions: 'Set bench to 30–45°, press dumbbells up from chest level.' },
    { name: 'Deadlift', muscleGroup: 'BACK', equipment: 'Barbell', description: 'Full posterior chain compound', instructions: 'Hip hinge, grip barbell at shoulder width, drive hips forward to standing.' },
    { name: 'Pull-Ups', muscleGroup: 'BACK', equipment: 'Pull-up Bar', description: 'Bodyweight lat developer', instructions: 'Dead hang, pull body up until chin clears bar.' },
    { name: 'Bent-Over Barbell Row', muscleGroup: 'BACK', equipment: 'Barbell', description: 'Mid-back compound', instructions: 'Hinge at hips 45°, row bar to lower chest, control descent.' },
    { name: 'Overhead Press', muscleGroup: 'SHOULDERS', equipment: 'Barbell', description: 'Vertical shoulder press', instructions: 'Press barbell from shoulders overhead to full lockout.' },
    { name: 'Lateral Raise', muscleGroup: 'SHOULDERS', equipment: 'Dumbbells', description: 'Medial delt isolation', instructions: 'Raise dumbbells to shoulder height with slight elbow bend.' },
    { name: 'Barbell Curl', muscleGroup: 'ARMS', equipment: 'Barbell', description: 'Bicep mass builder', instructions: 'Curl barbell from hips to chest, squeeze at top.' },
    { name: 'Tricep Dips', muscleGroup: 'ARMS', equipment: 'Parallel Bars', description: 'Tricep compound', instructions: 'Lower body until upper arms parallel to floor, press back up.' },
    { name: 'Plank', muscleGroup: 'CORE', equipment: 'Bodyweight', description: 'Core stability', instructions: 'Hold prone position on forearms and toes, body straight.' },
    { name: 'Cable Crunch', muscleGroup: 'CORE', equipment: 'Cable Machine', description: 'Weighted ab exercise', instructions: 'Kneel at cable, crunch torso down bringing elbows toward knees.' },
    { name: 'Russian Twist', muscleGroup: 'CORE', equipment: 'Bodyweight', description: 'Rotational core work', instructions: 'Sit at 45°, rotate torso side to side keeping feet off ground.' },
    { name: 'Back Squat', muscleGroup: 'LEGS', equipment: 'Barbell', description: 'King of leg exercises', instructions: 'Bar on traps, squat to parallel or below, drive through heels to stand.' },
    { name: 'Romanian Deadlift', muscleGroup: 'LEGS', equipment: 'Barbell', description: 'Hamstring focus', instructions: 'Hinge at hips keeping back flat, lower bar to mid-shin, squeeze glutes at top.' },
    { name: 'Walking Lunges', muscleGroup: 'LEGS', equipment: 'Dumbbells', description: 'Unilateral leg work', instructions: 'Step forward into lunge, alternate legs walking forward.' },
    { name: 'Hip Thrust', muscleGroup: 'GLUTES', equipment: 'Barbell', description: 'Glute isolation', instructions: 'Shoulders on bench, barbell over hips, drive hips to full extension.' },
    { name: 'Treadmill Run', muscleGroup: 'CARDIO', equipment: 'Treadmill', description: 'Cardiovascular conditioning', instructions: 'Maintain comfortable pace with upright posture.' },
    { name: 'Burpees', muscleGroup: 'FULL_BODY', equipment: 'Bodyweight', description: 'Full body conditioning', instructions: 'Jump up, drop to push-up position, perform push-up, jump feet to hands, leap up.' },
    { name: 'Kettlebell Swing', muscleGroup: 'FULL_BODY', equipment: 'Kettlebell', description: 'Hip hinge power', instructions: 'Hinge at hips, swing kettlebell between legs then explosively drive hips forward to swing bell to chest height.' },
  ];

  const exercises = await Promise.all(
    exerciseDefs.map((ex) =>
      prisma.exercise.create({ data: { ...ex, isCustom: false } }),
    ),
  );

  console.log('  ✓ Exercises created (20 global exercises)');

  // ── Workout Templates ──────────────────────────────────────────────────────
  const benchPress = exercises.find((e) => e.name === 'Barbell Bench Press')!;
  const squat = exercises.find((e) => e.name === 'Back Squat')!;
  const deadlift = exercises.find((e) => e.name === 'Deadlift')!;
  const pullUps = exercises.find((e) => e.name === 'Pull-Ups')!;
  const ohp = exercises.find((e) => e.name === 'Overhead Press')!;
  const plank = exercises.find((e) => e.name === 'Plank')!;
  const treadmill = exercises.find((e) => e.name === 'Treadmill Run')!;
  const lunges = exercises.find((e) => e.name === 'Walking Lunges')!;
  const rdl = exercises.find((e) => e.name === 'Romanian Deadlift')!;
  const hipThrust = exercises.find((e) => e.name === 'Hip Thrust')!;

  const sets3x10 = [
    { reps: 10, restSeconds: 90 },
    { reps: 10, restSeconds: 90 },
    { reps: 10, restSeconds: 90 },
  ];

  const sets3x12 = [
    { reps: 12, restSeconds: 60 },
    { reps: 12, restSeconds: 60 },
    { reps: 12, restSeconds: 60 },
  ];

  await prisma.workoutTemplate.create({
    data: {
      orgId: org.id,
      trainerId: trainer1.id,
      name: 'Full Body Strength',
      description: 'Classic 3-day full body strength program',
      durationMinutes: 60,
      tags: ['strength', 'full-body', 'beginner'],
      isPublic: true,
      exercises: {
        create: [
          { exerciseId: squat.id, order: 0, sets: sets3x10 },
          { exerciseId: benchPress.id, order: 1, sets: sets3x10 },
          { exerciseId: deadlift.id, order: 2, sets: [{ reps: 5, restSeconds: 180 }, { reps: 5, restSeconds: 180 }, { reps: 5, restSeconds: 180 }] },
          { exerciseId: ohp.id, order: 3, sets: sets3x12 },
          { exerciseId: plank.id, order: 4, sets: [{ duration: 60, restSeconds: 30 }, { duration: 60, restSeconds: 30 }, { duration: 60, restSeconds: 30 }] },
        ],
      },
    },
  });

  await prisma.workoutTemplate.create({
    data: {
      orgId: org.id,
      trainerId: trainer2.id,
      name: 'Upper Body Hypertrophy',
      description: 'Chest, back, shoulders and arms volume day',
      durationMinutes: 75,
      tags: ['hypertrophy', 'upper-body', 'intermediate'],
      isPublic: true,
      exercises: {
        create: [
          { exerciseId: benchPress.id, order: 0, sets: sets3x12 },
          { exerciseId: pullUps.id, order: 1, sets: sets3x10 },
          { exerciseId: ohp.id, order: 2, sets: sets3x12 },
          { exerciseId: exercises.find((e) => e.name === 'Bent-Over Barbell Row')!.id, order: 3, sets: sets3x10 },
          { exerciseId: exercises.find((e) => e.name === 'Barbell Curl')!.id, order: 4, sets: sets3x12 },
          { exerciseId: exercises.find((e) => e.name === 'Tricep Dips')!.id, order: 5, sets: sets3x12 },
        ],
      },
    },
  });

  await prisma.workoutTemplate.create({
    data: {
      orgId: org.id,
      trainerId: trainer1.id,
      name: 'Lower Body Power',
      description: 'Leg day focused on strength and muscle growth',
      durationMinutes: 60,
      tags: ['power', 'lower-body', 'intermediate'],
      isPublic: false,
      exercises: {
        create: [
          { exerciseId: squat.id, order: 0, sets: [{ reps: 5, weight: 80, restSeconds: 180 }, { reps: 5, weight: 80, restSeconds: 180 }, { reps: 5, weight: 80, restSeconds: 180 }] },
          { exerciseId: rdl.id, order: 1, sets: sets3x10 },
          { exerciseId: lunges.id, order: 2, sets: sets3x12 },
          { exerciseId: hipThrust.id, order: 3, sets: sets3x12 },
          { exerciseId: treadmill.id, order: 4, sets: [{ duration: 600, notes: '10 min cool-down' }] },
        ],
      },
    },
  });

  console.log('  ✓ Workout templates created');

  // ── Attendance: Last 30 days ───────────────────────────────────────────────
  const allAttendanceLogs: Array<{
    memberId: string;
    branchId: string;
    type: string;
    method: AttendanceMethod;
    timestamp: Date;
  }> = [];

  for (const member of members) {
    const branchId = member.branchId!;
    for (let day = 30; day >= 0; day--) {
      if (Math.random() > 0.3) {
        const base = daysAgo(day);
        const checkInHour = randomBetween(6, 10);
        const checkInMin = randomBetween(0, 59);
        base.setHours(checkInHour, checkInMin, 0, 0);

        const checkOutTime = new Date(base);
        checkOutTime.setMinutes(checkOutTime.getMinutes() + randomBetween(45, 120));

        allAttendanceLogs.push({
          memberId: member.id,
          branchId,
          type: 'CHECK_IN',
          method: AttendanceMethod.MANUAL,
          timestamp: new Date(base),
        });

        allAttendanceLogs.push({
          memberId: member.id,
          branchId,
          type: 'CHECK_OUT',
          method: AttendanceMethod.MANUAL,
          timestamp: checkOutTime,
        });
      }
    }
  }

  await prisma.attendanceLog.createMany({ data: allAttendanceLogs });
  console.log(`  ✓ Attendance logs created (${allAttendanceLogs.length} entries over 30 days)`);

  // ── Member Subscriptions & Payments ───────────────────────────────────────
  const plans = [planMonthly, planQuarterly, planAnnual];
  const paymentMethods: PaymentMethod[] = ['CASH', 'UPI', 'CARD', 'NET_BANKING'];

  for (const member of members) {
    const plan = randomItem(plans);
    const branchId = member.branchId!;

    const startDate = daysAgo(randomBetween(60, 90));
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + plan.durationDays);

    const subscription = await prisma.memberSubscription.create({
      data: {
        memberId: member.id,
        planId: plan.id,
        branchId,
        startDate,
        endDate,
        status: 'ACTIVE',
        autoRenew: Math.random() > 0.5,
      },
    });

    const monthsBack = Math.ceil(plan.durationDays / 30);
    for (let m = monthsBack; m >= 0; m--) {
      const paymentDate = new Date(startDate);
      paymentDate.setMonth(paymentDate.getMonth() + (monthsBack - m));
      if (paymentDate > new Date()) break;

      await prisma.payment.create({
        data: {
          orgId: org.id,
          branchId,
          memberId: member.id,
          subscriptionId: subscription.id,
          amount: plan.price / monthsBack,
          currency: 'INR',
          method: randomItem(paymentMethods),
          status: PaymentStatus.SUCCESS,
          paidAt: paymentDate,
          createdById: owner1.id,
        },
      });
    }
  }

  console.log('  ✓ Subscriptions and payments created');

  // ── Progress Logs ──────────────────────────────────────────────────────────
  for (const member of members) {
    for (let week = 12; week >= 0; week--) {
      if (Math.random() > 0.4) {
        const recordedAt = daysAgo(week * 7);
        const weightDelta = (12 - week) * -0.2;
        const weight = (member.weight ?? 70) + weightDelta + (Math.random() - 0.5);
        const heightM = (member.height ?? 170) / 100;
        const bmi = parseFloat((weight / (heightM * heightM)).toFixed(2));

        await prisma.progressLog.create({
          data: {
            memberId: member.id,
            recordedAt,
            weight: parseFloat(weight.toFixed(1)),
            bmi,
            bodyFatPercent: parseFloat((20 + (Math.random() - 0.5) * 5).toFixed(1)),
            waist: parseFloat((85 + (Math.random() - 0.5) * 10).toFixed(1)),
            notes: week === 12 ? 'Initial measurement' : undefined,
          },
        });
      }
    }
  }

  console.log('  ✓ Progress logs created');

  // ── Community Posts ────────────────────────────────────────────────────────
  const postContents = [
    'Just hit a new PR on bench press! 💪 Consistency pays off.',
    'Morning workout done! Nothing beats starting the day right.',
    'Reminder: the leg day you skip today becomes the weakness you regret tomorrow.',
    'Week 8 progress update — down 4kg and feeling stronger than ever!',
    'Any recommendations for post-workout meals? Looking to optimize recovery.',
    'Great session with my trainer today. Technique corrections made a huge difference.',
  ];

  for (let i = 0; i < postContents.length; i++) {
    await prisma.communityPost.create({
      data: {
        authorId: randomItem(members).id,
        orgId: org.id,
        content: postContents[i]!,
        createdAt: daysAgo(randomBetween(0, 15)),
      },
    });
  }

  console.log('  ✓ Community posts created');

  // ── Notifications ──────────────────────────────────────────────────────────
  for (const member of members.slice(0, 5)) {
    await prisma.notification.create({
      data: {
        userId: member.id,
        type: 'SUBSCRIPTION',
        title: 'Subscription Reminder',
        body: 'Your subscription expires in 7 days. Renew now to continue your fitness journey!',
        data: { action: 'renew' },
      },
    });
    await prisma.notification.create({
      data: {
        userId: member.id,
        type: 'ATTENDANCE',
        title: 'Missed Workout Streak',
        body: 'You have not checked in for 3 days. Come back and keep the momentum going!',
        isRead: true,
        readAt: daysAgo(1),
        createdAt: daysAgo(2),
      },
    });
  }

  console.log('  ✓ Notifications created');

  console.log('\n✅ Seed completed successfully!');
  console.log('\nCredentials (all use password: Password123!):');
  console.log('  Super Admin  : superadmin@fitzone.example.com');
  console.log('  Org Admin    : admin@fitzone.example.com  (orgSlug: fitzone)');
  console.log('  Branch Owner : owner.main@fitzone.example.com');
  console.log('  Trainer      : trainer1@fitzone.example.com');
  console.log('  Member       : member1@fitzone.example.com');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
