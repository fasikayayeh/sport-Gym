import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load models
import User from '../models/User.js';
import Trainer from '../models/Trainer.js';
import Membership from '../models/Membership.js';
import Attendance from '../models/Attendance.js';
import WorkoutPlan from '../models/WorkoutPlan.js';
import DietPlan from '../models/DietPlan.js';
import Progress from '../models/Progress.js';
import Payment from '../models/Payment.js';
import Booking from '../models/Booking.js';
import Equipment from '../models/Equipment.js';
import Notification from '../models/Notification.js';

// Resolve paths for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected for Seeding...');

    // Clear collections
    await User.deleteMany();
    await Trainer.deleteMany();
    await Membership.deleteMany();
    await Attendance.deleteMany();
    await WorkoutPlan.deleteMany();
    await DietPlan.deleteMany();
    await Progress.deleteMany();
    await Payment.deleteMany();
    await Booking.deleteMany();
    await Equipment.deleteMany();
    await Notification.deleteMany();
    console.log('Cleared existing collections.');

    // 1. Create Admin
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@gym.com',
      password: 'password123',
      role: 'admin',
      phone: '+1 (555) 019-2834',
      gender: 'Male',
      address: '789 Main Gym Avenue, Suite 100',
    });
    console.log('Seeded Admin account.');

    // 2. Create Trainers
    const trainer1User = await User.create({
      name: 'Coach Alex Carter',
      email: 'trainer1@gym.com',
      password: 'password123',
      role: 'trainer',
      phone: '+1 (555) 012-3456',
      gender: 'Male',
      address: '123 Muscle Road, Fitness City',
    });

    const trainer2User = await User.create({
      name: 'Coach Sarah Jenkins',
      email: 'trainer2@gym.com',
      password: 'password123',
      role: 'trainer',
      phone: '+1 (555) 987-6543',
      gender: 'Female',
      address: '456 Wellness Street, Health Ville',
    });

    // Create Trainer details
    const trainer1 = await Trainer.create({
      user: trainer1User._id,
      specialties: ['Strength Training', 'CrossFit', 'Powerlifting'],
      bio: 'Former powerlifting champion with 8+ years coaching experience. Specialized in hypertrophy and strength gains.',
      experienceYears: 8,
      rating: 4.9,
      availability: ['Morning', 'Afternoon'],
    });

    const trainer2 = await Trainer.create({
      user: trainer2User._id,
      specialties: ['Yoga', 'Cardio', 'Nutritional Counseling'],
      bio: 'Certified yoga instructor and nutritionist. Helping members develop long-term sustainable habits.',
      experienceYears: 5,
      rating: 4.8,
      availability: ['Afternoon', 'Evening'],
    });
    console.log('Seeded Trainer accounts & details.');

    // 3. Create Members
    const member1 = await User.create({
      name: 'John Doe',
      email: 'member1@gym.com',
      password: 'password123',
      role: 'member',
      phone: '+1 (555) 111-2222',
      gender: 'Male',
      dob: new Date('1995-04-12'),
      address: '12 Flex Street, Workout Center',
      trainer: trainer1User._id,
      emergencyContact: {
        name: 'Mary Doe',
        phone: '+1 (555) 111-3333',
        relationship: 'Spouse',
      },
    });

    const member2 = await User.create({
      name: 'Jane Smith',
      email: 'member2@gym.com',
      password: 'password123',
      role: 'member',
      phone: '+1 (555) 222-3333',
      gender: 'Female',
      dob: new Date('1998-08-22'),
      address: '45 Slim Boulevard, Diet Town',
      trainer: trainer2User._id,
      emergencyContact: {
        name: 'George Smith',
        phone: '+1 (555) 222-4444',
        relationship: 'Father',
      },
    });

    const member3 = await User.create({
      name: 'Bob Johnson',
      email: 'member3@gym.com',
      password: 'password123',
      role: 'member',
      phone: '+1 (555) 444-5555',
      gender: 'Male',
      dob: new Date('1990-11-30'),
      address: '90 Inactive Circle, Rest City',
      trainer: null, // No assigned trainer
    });
    console.log('Seeded Member accounts.');

    // 4. Seed Memberships
    // Active membership for John Doe (Premium)
    const membership1 = await Membership.create({
      member: member1._id,
      type: 'Premium',
      startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
      endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days later
      price: 150,
      status: 'Active',
      renewalHistory: [{
        startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        price: 150,
        paidAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      }],
    });

    // Active membership for Jane Smith (VIP)
    const membership2 = await Membership.create({
      member: member2._id,
      type: 'VIP',
      startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      endDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000), // 25 days later
      price: 300,
      status: 'Active',
      renewalHistory: [{
        startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
        price: 300,
        paidAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      }],
    });

    // Expired membership for Bob Johnson (Basic)
    const membership3 = await Membership.create({
      member: member3._id,
      type: 'Basic',
      startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000), // 60 days ago
      endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      price: 50,
      status: 'Expired',
      renewalHistory: [{
        startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        price: 50,
        paidAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      }],
    });
    console.log('Seeded Memberships.');

    // 5. Seed Attendance Logs
    // John Doe's check-ins over last few days
    for (let i = 0; i < 5; i++) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      date.setHours(9, 0, 0, 0); // Check in 9 AM
      const checkOut = new Date(date);
      checkOut.setHours(10, 30, 0, 0); // Check out 10:30 AM
      
      await Attendance.create({
        member: member1._id,
        checkInTime: date,
        checkOutTime: checkOut,
        date: new Date(date.setHours(0,0,0,0)),
      });
    }

    // Jane Smith's check-ins
    for (let i = 0; i < 3; i++) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      date.setHours(17, 30, 0, 0); // Check in 5:30 PM
      const checkOut = new Date(date);
      checkOut.setHours(18, 45, 0, 0); // Check out 6:45 PM
      
      await Attendance.create({
        member: member2._id,
        checkInTime: date,
        checkOutTime: checkOut,
        date: new Date(date.setHours(0,0,0,0)),
      });
    }
    console.log('Seeded Attendance logs.');

    // 6. Seed Progress Logs (Weight trends for charts!)
    // John Doe losing weight
    await Progress.create({
      member: member1._id,
      weight: 88.5,
      height: 180,
      bmi: 27.3,
      bodyFat: 24.5,
      muscleMass: 61.2,
      trainerNotes: 'First fitness check. Goal is body recomp. Focus on strength gains and slight caloric deficit.',
      date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    });

    await Progress.create({
      member: member1._id,
      weight: 87.0,
      height: 180,
      bmi: 26.9,
      bodyFat: 23.2,
      muscleMass: 61.8,
      trainerNotes: 'Strength numbers improving. Squat technique looking solid. High consistency.',
      date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
    });

    await Progress.create({
      member: member1._id,
      weight: 85.2,
      height: 180,
      bmi: 26.3,
      bodyFat: 21.8,
      muscleMass: 62.5,
      trainerNotes: 'Excellent progress! Weight is down, muscle mass is up. Maintain current calorie split.',
      date: new Date(), // Today
    });

    // Jane Smith maintaining weight but reducing body fat
    await Progress.create({
      member: member2._id,
      weight: 62.0,
      height: 165,
      bmi: 22.8,
      bodyFat: 28.0,
      muscleMass: 40.5,
      trainerNotes: 'Start fitness plan. Focus on cardio conditioning and yoga flexibility.',
      date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days ago
    });

    await Progress.create({
      member: member2._id,
      weight: 61.5,
      height: 165,
      bmi: 22.6,
      bodyFat: 26.2,
      muscleMass: 41.2,
      trainerNotes: 'Body fat is down. Great consistency with classes. Nutrition looks clean.',
      date: new Date(), // Today
    });
    console.log('Seeded Progress tracking logs.');

    // 7. Seed Payments
    await Payment.create({
      member: member1._id,
      membership: membership1._id,
      amount: 150,
      paymentMethod: 'Chapa',
      status: 'Completed',
      transactionId: 'TXN-902348092-JDOE',
      date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    });

    await Payment.create({
      member: member2._id,
      membership: membership2._id,
      amount: 300,
      paymentMethod: 'Telebirr',
      status: 'Completed',
      transactionId: 'TXN-837498172-JSMITH',
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    });

    await Payment.create({
      member: member3._id,
      membership: membership3._id,
      amount: 50,
      paymentMethod: 'Cash',
      status: 'Completed',
      transactionId: 'TXN-019283091-BJOHNSON',
      date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    });

    // A pending payment request
    await Payment.create({
      member: member3._id,
      membership: membership3._id,
      amount: 50,
      paymentMethod: 'Bank Transfer',
      status: 'Pending',
      transactionId: 'TXN-PENDING-SUBMIT-BJOHN',
      date: new Date(),
    });
    console.log('Seeded Payments.');

    // 8. Seed Workout Plans
    await WorkoutPlan.create({
      member: member1._id,
      trainer: trainer1User._id,
      exercises: [
        { name: 'Squat (Barbell)', sets: 4, reps: '8-10', duration: 10, difficulty: 'Intermediate', notes: 'Keep knees out' },
        { name: 'Bench Press', sets: 4, reps: '8', duration: 10, difficulty: 'Intermediate', notes: 'Touch chest lightly' },
        { name: 'Pull-ups', sets: 3, reps: 'Max', duration: 8, difficulty: 'Intermediate', notes: 'Squeeze shoulder blades' },
        { name: 'Lying Leg Raises', sets: 3, reps: '15', duration: 6, difficulty: 'Beginner', notes: 'Lower back flat' },
      ],
      notes: 'Standard upper/lower split. Warm up with 5 mins fast walk on treadmill.',
    });

    await WorkoutPlan.create({
      member: member2._id,
      trainer: trainer2User._id,
      exercises: [
        { name: 'Bodyweight Squats', sets: 3, reps: '20', duration: 8, difficulty: 'Beginner', notes: 'Hands in front' },
        { name: 'Kettlebell Deadlift', sets: 3, reps: '15', duration: 10, difficulty: 'Beginner', notes: 'Engage glutes' },
        { name: 'Plank Hold', sets: 3, reps: '60 secs', duration: 5, difficulty: 'Intermediate', notes: 'No sagging hips' },
        { name: 'Downward Dog Stretch', sets: 2, reps: '3 mins', duration: 6, difficulty: 'Beginner', notes: 'Focus on breath' },
      ],
      notes: 'Mobility and conditioning focus. Stay hydrated!',
    });
    console.log('Seeded Workout plans.');

    // 9. Seed Diet Plans
    await DietPlan.create({
      member: member1._id,
      trainer: trainer1User._id,
      breakfast: '3 scrambled eggs, 2 slices of whole wheat toast, 1 black coffee.',
      lunch: '200g grilled chicken, 1 cup cooked brown rice, steamed broccoli.',
      dinner: '150g baked steak, roasted sweet potato, mixed side salad.',
      snacks: 'Whey protein shake, a handful of walnuts.',
      calories: 2400,
      protein: 180,
      carbs: 220,
      fat: 80,
    });

    await DietPlan.create({
      member: member2._id,
      trainer: trainer2User._id,
      breakfast: 'Oatmeal with sliced strawberries, chia seeds, and protein powder.',
      lunch: 'Quinoa bowl with chickpeas, avocado, cucumbers, cherry tomatoes, lemon-tahini dressing.',
      dinner: 'Baked Salmon fillet with steamed asparagus and green beans.',
      snacks: 'Apple slices with peanut butter, green tea.',
      calories: 1600,
      protein: 110,
      carbs: 160,
      fat: 55,
    });
    console.log('Seeded Diet plans.');

    // 10. Seed Equipment
    await Equipment.create({
      name: 'Commercial Treadmills',
      quantity: 8,
      purchaseDate: new Date('2024-01-10'),
      maintenanceDate: new Date('2026-08-01'),
      status: 'Active',
      notes: 'High usage; belts checked monthly.',
    });

    await Equipment.create({
      name: 'Olympic Squat Racks',
      quantity: 4,
      purchaseDate: new Date('2024-01-12'),
      status: 'Active',
      notes: 'Safety catches verified daily.',
    });

    await Equipment.create({
      name: 'Dumbbell Sets (2.5kg - 40kg)',
      quantity: 2,
      purchaseDate: new Date('2024-01-15'),
      status: 'Active',
      notes: 'Chrome sets with rubber grips.',
    });

    await Equipment.create({
      name: 'Stationary Spin Bikes',
      quantity: 6,
      purchaseDate: new Date('2024-02-05'),
      maintenanceDate: new Date('2026-05-15'),
      status: 'Under Maintenance',
      notes: 'Bike #3 chain tensioning needed.',
    });
    console.log('Seeded Equipment.');

    // 11. Seed Bookings
    await Booking.create({
      member: member1._id,
      trainer: trainer1User._id,
      sessionType: 'Personal Training',
      dateTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // In 2 days
      duration: 60,
      status: 'Scheduled',
      notes: 'Deadlift check and form corrections.',
    });

    await Booking.create({
      member: member2._id,
      trainer: trainer2User._id,
      sessionType: 'Fitness Assessment',
      dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      duration: 60,
      status: 'Scheduled',
      notes: 'Biweekly body fat calipers check and core review.',
    });

    await Booking.create({
      member: member1._id,
      trainer: trainer1User._id,
      sessionType: 'Personal Training',
      dateTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      duration: 60,
      status: 'Completed',
      notes: 'Focus on bench press arch.',
    });
    console.log('Seeded Bookings.');

    // Seed Notification logs
    await Notification.create({
      user: member1._id,
      title: 'Welcome to Smart Sports Gym!',
      message: 'Hi John, your member profile was created successfully. Let us build your fitness journey.',
      type: 'Success',
    });

    await Notification.create({
      user: member2._id,
      title: 'Active Subscription',
      message: 'Your VIP subscription has been confirmed and activated.',
      type: 'Success',
    });

    await Notification.create({
      user: member3._id,
      title: 'Membership Expired',
      message: 'Your Basic subscription has expired. Please renew to continue accessing the gym facilities.',
      type: 'Warning',
    });
    console.log('Seeded Initial Notifications.');

    console.log('Database Seeding Completed Successfully!');
    process.exit();
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
    process.exit(1);
  }
};

seedData();
