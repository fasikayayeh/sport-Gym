import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  memberAPI, 
  workoutAPI, 
  dietAPI, 
  progressAPI, 
  paymentAPI, 
  bookingAPI, 
  trainerAPI, 
  membershipAPI,
  aiAPI 
} from '../services/api';
import StatsCard from '../components/StatsCard';
import { 
  QrCode, 
  ClipboardList, 
  Utensils, 
  TrendingUp, 
  Calendar, 
  CreditCard, 
  FileText, 
  Activity, 
  User, 
  Heart, 
  Plus, 
  BrainCircuit,
  Download,
  AlertCircle
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const MemberDashboard = () => {
  const { user } = useAuth();
  
  // Tabs: 'overview', 'workouts', 'ai-coach', 'progress', 'bookings-payments', 'lifetime-history'
  const [activeTab, setActiveTab] = useState('overview');
  const [history, setHistory] = useState(null);
  const [trainers, setTrainers] = useState([]);
  const [myMemberships, setMyMemberships] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form States
  const [bookingForm, setBookingForm] = useState({ trainerId: '', sessionType: 'Personal Training', dateTime: '', notes: '' });
  const [paymentForm, setPaymentForm] = useState({ membershipId: '', amount: '', paymentMethod: 'Telebirr', transactionId: '' });
  const [progressForm, setProgressForm] = useState({ weight: '', height: '', bodyFat: '', muscleMass: '', trainerNotes: '' });
  const [membershipForm, setMembershipForm] = useState({ type: 'Standard', durationMonths: 1 });

  // AI State
  const [aiWorkout, setAiWorkout] = useState(null);
  const [aiDiet, setAiDiet] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  const loadMemberData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const [histRes, trainerRes, memShipRes] = await Promise.all([
        memberAPI.getHistory(user._id),
        trainerAPI.getAll(),
        membershipAPI.getMy(),
      ]);
      setHistory(histRes.data.lifetimeHistory);
      setTrainers(trainerRes.data.trainers || []);
      setMyMemberships(memShipRes.data.memberships || []);
    } catch (error) {
      console.error('Error loading member dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMemberData();
  }, [user]);

  // Generate AI Suggestions
  const handleGenerateAISuggestions = async () => {
    try {
      setLoadingAI(true);
      const [workoutRes, dietRes] = await Promise.all([
        aiAPI.getWorkout(user._id),
        aiAPI.getDiet(user._id),
      ]);
      setAiWorkout(workoutRes.data.recommendation);
      setAiDiet(dietRes.data.recommendation);
    } catch (error) {
      alert('AI service is currently processing. Make sure you have logged progress.');
    } finally {
      setLoadingAI(false);
    }
  };

  // Schedule Booking
  const handleScheduleBooking = async (e) => {
    e.preventDefault();
    if (!bookingForm.trainerId) {
      alert('Please select a trainer first');
      return;
    }
    try {
      const res = await bookingAPI.create(bookingForm);
      if (res.data.success) {
        alert('Session booked successfully!');
        setBookingForm({ trainerId: '', sessionType: 'Personal Training', dateTime: '', notes: '' });
        loadMemberData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to book');
    }
  };

  // Submit Payment
  const handleSubmitPayment = async (e) => {
    e.preventDefault();
    if (!paymentForm.membershipId) {
      alert('Please select a membership package to pay for');
      return;
    }
    try {
      const res = await paymentAPI.submit(paymentForm);
      if (res.data.success) {
        alert('Payment submitted for approval!');
        setPaymentForm({ membershipId: '', amount: '', paymentMethod: 'Telebirr', transactionId: '' });
        loadMemberData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Payment submission failed');
    }
  };

  // Request/Buy Membership Package
  const handlePurchaseMembership = async (e) => {
    e.preventDefault();
    const prices = { Basic: 40, Standard: 70, Premium: 120, VIP: 250 };
    const price = prices[membershipForm.type] * membershipForm.durationMonths;
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + Number(membershipForm.durationMonths));

    try {
      const res = await membershipAPI.create({
        type: membershipForm.type,
        startDate: new Date(),
        endDate,
        price,
      });

      if (res.data.success) {
        alert('Membership package registered! Please submit payment below to activate.');
        loadMemberData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error subscribing');
    }
  };

  // Add Progress Metric
  const handleAddProgress = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        weight: Number(progressForm.weight),
        height: Number(progressForm.height),
        bodyFat: progressForm.bodyFat ? Number(progressForm.bodyFat) : null,
        muscleMass: progressForm.muscleMass ? Number(progressForm.muscleMass) : null,
        trainerNotes: 'Logged by member',
      };
      const res = await progressAPI.add(payload);
      if (res.data.success) {
        alert('Progress recorded successfully!');
        setProgressForm({ weight: '', height: '', bodyFat: '', muscleMass: '', trainerNotes: '' });
        loadMemberData();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Progress record failed');
    }
  };

  // Export PDF Report
  const handleExportPDF = () => {
    if (!history) return;
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(14, 165, 233); // Brand color
    doc.rect(0, 0, 210, 35, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Smart Sports Gym - Member Lifetime Ledger', 15, 22);

    // Profile Details
    doc.setTextColor(50, 50, 50);
    doc.setFontSize(11);
    doc.text(`Name: ${history.profile.name}`, 15, 48);
    doc.text(`Email: ${history.profile.email}`, 15, 54);
    doc.text(`Phone: ${history.profile.phone || 'N/A'}`, 15, 60);
    doc.text(`Registered: ${new Date(history.profile.createdAt).toLocaleDateString()}`, 15, 66);

    // 1. Memberships Table
    doc.setFontSize(13);
    doc.text('Membership Packages History', 15, 78);
    const membershipRows = history.memberships.map(m => [
      m.type,
      new Date(m.startDate).toLocaleDateString(),
      new Date(m.endDate).toLocaleDateString(),
      `$${m.price}`,
      m.status
    ]);
    doc.autoTable({
      startY: 82,
      head: [['Package', 'Start Date', 'End Date', 'Price', 'Status']],
      body: membershipRows,
    });

    // 2. Attendance Table
    const attendanceStartY = doc.previousAutoTable.finalY + 12;
    doc.text('Attendance Logs (Recent)', 15, attendanceStartY);
    const attendanceRows = history.attendance.slice(0, 10).map(a => [
      new Date(a.checkInTime).toLocaleDateString(),
      new Date(a.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      a.checkOutTime ? new Date(a.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Checked In'
    ]);
    doc.autoTable({
      startY: attendanceStartY + 4,
      head: [['Date', 'Check In', 'Check Out']],
      body: attendanceRows,
    });

    // 3. Payments Table
    const paymentsStartY = doc.previousAutoTable.finalY + 12;
    doc.text('Billing & Payments', 15, paymentsStartY);
    const paymentRows = history.payments.map(p => [
      p.transactionId,
      new Date(p.date).toLocaleDateString(),
      p.paymentMethod,
      `$${p.amount}`,
      p.status
    ]);
    doc.autoTable({
      startY: paymentsStartY + 4,
      head: [['Txn ID', 'Date', 'Method', 'Amount', 'Status']],
      body: paymentRows,
    });

    doc.save(`${history.profile.name.replace(/\s+/g, '_')}_gym_lifetime_history.pdf`);
  };

  if (loading || !history) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  // Active membership check
  const activeMembership = history.memberships.find(m => m.status === 'Active');
  
  // Stats
  const lastCheckIn = history.attendance[0] ? new Date(history.attendance[0].checkInTime).toLocaleDateString() : 'Never';
  const totalCheckIns = history.attendance.length;
  const currentWeight = history.progressLogs[history.progressLogs.length - 1] ? `${history.progressLogs[history.progressLogs.length - 1].weight} kg` : 'N/A';
  const latestWorkout = history.workouts[0];
  const latestDiet = history.diets[0];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black md:text-3xl">Welcome back, {user.name}!</h2>
          <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">
            Gym Pass: <span className="font-bold text-brand-500">{user._id}</span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${activeMembership ? 'bg-accent-500/10 text-accent-600 dark:bg-accent-500/20 dark:text-accent-400' : 'bg-red-500/10 text-red-500'}`}>
            {activeMembership ? `Active: ${activeMembership.type} Plan` : 'No Active Membership'}
          </span>
          <button
            onClick={handleExportPDF}
            className="flex h-10 items-center gap-1.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs"
          >
            <Download className="h-4 w-4" /> Export Report
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex overflow-x-auto gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-px">
        {[
          { id: 'overview', name: 'Overview & pass', icon: User },
          { id: 'workouts', name: 'My Workouts & Diets', icon: ClipboardList },
          { id: 'ai-coach', name: 'AI Coach (Beta)', icon: BrainCircuit },
          { id: 'progress', name: 'Fitness Progress Logs', icon: TrendingUp },
          { id: 'bookings-payments', name: 'Billing & Sessions', icon: CreditCard },
          { id: 'lifetime-history', name: 'Lifetime Digital history', icon: FileText },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 font-bold text-xs shrink-0 transition-all ${activeTab === tab.id ? 'border-brand-500 text-brand-600 dark:text-brand-400' : 'border-transparent text-slate-400 hover:text-slate-600 hover:border-slate-300'}`}
            >
              <Icon className="h-4 w-4" />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* --- TAB CONTENT RENDER --- */}

      {/* 1. OVERVIEW & PASS */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Quick stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <StatsCard title="Total Check-ins" value={totalCheckIns} icon={Activity} />
              <StatsCard title="Last Check-in" value={lastCheckIn} icon={Calendar} />
              <StatsCard title="Current Weight" value={currentWeight} icon={TrendingUp} />
            </div>

            {/* Notifications Alert banner */}
            {!activeMembership && (
              <div className="flex gap-3 items-start p-4 bg-amber-500/10 border border-amber-500/25 rounded-2xl text-amber-600 dark:text-amber-400 text-xs">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <div>
                  <p className="font-bold">Subscription Expired or Unpaid</p>
                  <p className="mt-0.5 leading-relaxed font-medium">To scan check-in at the terminal, you must activate a membership package. Select "Billing & Sessions" to sign up.</p>
                </div>
              </div>
            )}

            {/* Assigned Trainer Profile */}
            <div className="glass-card rounded-3xl p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">Assigned Personal Trainer</h3>
              {history.profile.trainer ? (
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-500 font-black">
                    C
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200">{history.profile.trainer.name}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{history.profile.trainer.phone || history.profile.trainer.email}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">No trainer currently assigned. Assign one via bookings.</p>
              )}
            </div>
          </div>

          {/* QR Gym Pass */}
          <div className="glass-card rounded-3xl p-6 flex flex-col items-center justify-center text-center">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6">Digital Gym Pass</h3>
            <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-inner">
              <QRCodeSVG value={user._id} size={150} />
            </div>
            <p className="text-xs font-bold text-slate-500 mt-4 uppercase tracking-widest">{user.name}</p>
            <span className="text-[10px] text-slate-400 mt-1">Scan at the gym entrance scanner to record check-in/out.</span>
          </div>
        </div>
      )}

      {/* 2. WORKOUTS & DIETS */}
      {activeTab === 'workouts' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Workouts */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
              <ClipboardList className="h-4 w-4 text-brand-500" /> Active Workout Plan
            </h3>
            {latestWorkout ? (
              <div className="space-y-4">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-800/80 font-bold text-slate-400">
                        <th className="pb-2">Exercise</th>
                        <th className="pb-2">Sets</th>
                        <th className="pb-2">Reps</th>
                        <th className="pb-2">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 font-semibold">
                      {latestWorkout.exercises.map((ex, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 font-bold">{ex.name}</td>
                          <td className="py-2.5">{ex.sets}</td>
                          <td className="py-2.5">{ex.reps}</td>
                          <td className="py-2.5">{ex.duration} mins</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {latestWorkout.notes && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl text-xs text-slate-500 italic">
                    Note: {latestWorkout.notes}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-400">No workout plans assigned yet. Check out the AI Coach for recommendations!</p>
            )}
          </div>

          {/* Diets */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
              <Utensils className="h-4 w-4 text-brand-500" /> Diet & Nutrition Plan
            </h3>
            {latestDiet ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Breakfast</span>
                    <p className="text-xs mt-1 font-semibold">{latestDiet.breakfast}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Lunch</span>
                    <p className="text-xs mt-1 font-semibold">{latestDiet.lunch}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Dinner</span>
                    <p className="text-xs mt-1 font-semibold">{latestDiet.dinner}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-2xl">
                    <span className="text-[10px] font-bold text-slate-400 block uppercase">Snacks</span>
                    <p className="text-xs mt-1 font-semibold">{latestDiet.snacks || 'None'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3 border-t border-slate-100 dark:border-slate-800/80 pt-4 text-center">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block">Calories</span>
                    <span className="text-sm font-black text-brand-500">{latestDiet.calories} kcal</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block">Protein</span>
                    <span className="text-sm font-black text-indigo-500">{latestDiet.protein}g</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block">Carbs</span>
                    <span className="text-sm font-black text-amber-500">{latestDiet.carbs}g</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold block">Fats</span>
                    <span className="text-sm font-black text-red-500">{latestDiet.fat}g</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">No diet plans assigned yet. Check out the AI Coach for recommendations!</p>
            )}
          </div>
        </div>
      )}

      {/* 3. AI COACH RECOMMENDATIONS */}
      {activeTab === 'ai-coach' && (
        <div className="space-y-6">
          <div className="glass-card rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-black flex items-center gap-2">
                <BrainCircuit className="h-5 w-5 text-brand-500" /> AI Recommended Fitness & Nutrition Coach
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-medium">
                Generates optimal calories, macros, diets, and exercise templates tailored to your weight trends.
              </p>
            </div>
            <button
              onClick={handleGenerateAISuggestions}
              disabled={loadingAI}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-indigo-600 hover:from-brand-600 hover:to-indigo-700 text-white font-bold text-xs shadow-lg shadow-brand-500/20 active:scale-[0.98] transition-all duration-200"
            >
              {loadingAI ? 'Calculating suggestions...' : 'Generate AI Coaching Logs'}
            </button>
          </div>

          {(aiWorkout && aiDiet) ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              {/* Workout */}
              <div className="glass-card rounded-3xl p-6">
                <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">AI Recommended Workout Routine ({aiWorkout.difficulty})</h4>
                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-slate-800/80 font-bold text-slate-400">
                          <th className="pb-2">Exercise</th>
                          <th className="pb-2">Sets</th>
                          <th className="pb-2">Reps/Time</th>
                          <th className="pb-2">Difficulty</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 font-semibold">
                        {aiWorkout.exercises.map((ex, idx) => (
                          <tr key={idx}>
                            <td className="py-2 font-bold">{ex.name}</td>
                            <td className="py-2">{ex.sets}</td>
                            <td className="py-2">{ex.reps}</td>
                            <td className="py-2">{ex.difficulty}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="p-3.5 bg-brand-500/5 dark:bg-brand-500/10 border-l-2 border-brand-500 rounded-r-xl text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-bold text-brand-600 dark:text-brand-400 block mb-1">Coach Note:</span>
                    {aiWorkout.notes}
                  </div>
                </div>
              </div>

              {/* Diet */}
              <div className="glass-card rounded-3xl p-6">
                <h4 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">AI Recommended Diet plan</h4>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Breakfast</span>
                      <p className="text-xs mt-1 font-semibold">{aiDiet.breakfast}</p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Lunch</span>
                      <p className="text-xs mt-1 font-semibold">{aiDiet.lunch}</p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Dinner</span>
                      <p className="text-xs mt-1 font-semibold">{aiDiet.dinner}</p>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase">Snacks</span>
                      <p className="text-xs mt-1 font-semibold">{aiDiet.snacks}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-3 border-t border-slate-100 dark:border-slate-800/80 pt-4 text-center">
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold block">Target Calories</span>
                      <span className="text-sm font-black text-brand-500">{aiDiet.targetCalories} kcal</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold block">Protein</span>
                      <span className="text-sm font-black text-indigo-500">{aiDiet.protein}g</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold block">Carbs</span>
                      <span className="text-sm font-black text-amber-500">{aiDiet.carbs}g</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold block">Fats</span>
                      <span className="text-sm font-black text-red-500">{aiDiet.fat}g</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-3xl p-12 text-center text-slate-400 text-xs">
              Click "Generate AI Coaching Logs" above to compute suggestions based on your body characteristics.
            </div>
          )}
        </div>
      )}

      {/* 4. FITNESS PROGRESS LOGS */}
      {activeTab === 'progress' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-brand-500" /> Log Progress Metric
            </h3>
            <form onSubmit={handleAddProgress} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={progressForm.weight}
                  onChange={(e) => setProgressForm({ ...progressForm, weight: e.target.value })}
                  placeholder="E.g. 82.5"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Height (cm)</label>
                <input
                  type="number"
                  required
                  value={progressForm.height}
                  onChange={(e) => setProgressForm({ ...progressForm, height: e.target.value })}
                  placeholder="E.g. 180"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Body Fat % (Optional)</label>
                <input
                  type="number"
                  step="0.1"
                  value={progressForm.bodyFat}
                  onChange={(e) => setProgressForm({ ...progressForm, bodyFat: e.target.value })}
                  placeholder="E.g. 20.5"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Muscle Mass kg (Optional)</label>
                <input
                  type="number"
                  step="0.1"
                  value={progressForm.muscleMass}
                  onChange={(e) => setProgressForm({ ...progressForm, muscleMass: e.target.value })}
                  placeholder="E.g. 62.0"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-brand-500 hover:bg-brand-600 py-3 rounded-2xl font-bold text-white shadow-lg text-xs"
              >
                Log Metrics
              </button>
            </form>
          </div>

          {/* Chart */}
          <div className="glass-card rounded-3xl p-6 lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-brand-500" /> Weight Tracking Curve
            </h3>
            <div className="h-72 w-full">
              {history.progressLogs.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={history.progressLogs.map(l => ({
                    date: new Date(l.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
                    weight: l.weight,
                    bmi: l.bmi
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgb(15, 23, 42)', borderRadius: '16px', border: 'none', color: '#fff' }} />
                    <Legend />
                    <Line type="monotone" dataKey="weight" name="Weight (kg)" stroke="#0ea5e9" strokeWidth={3} />
                    <Line type="monotone" dataKey="bmi" name="BMI" stroke="#22c55e" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-400">
                  Log your first metrics to render trend charts
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5. BILLING & BOOKINGS */}
      {activeTab === 'bookings-payments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Subscriptions & Billing */}
          <div className="space-y-6">
            <div className="glass-card rounded-3xl p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                <CreditCard className="h-4 w-4 text-brand-500" /> Subscription Package Registration
              </h3>
              <form onSubmit={handlePurchaseMembership} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Plan Type</label>
                    <select
                      value={membershipForm.type}
                      onChange={(e) => setMembershipForm({ ...membershipForm, type: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                    >
                      <option value="Basic">Basic ($40/mo)</option>
                      <option value="Standard">Standard ($70/mo)</option>
                      <option value="Premium">Premium ($120/mo)</option>
                      <option value="VIP">VIP ($250/mo)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Duration (Months)</label>
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={membershipForm.durationMonths}
                      onChange={(e) => setMembershipForm({ ...membershipForm, durationMonths: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                    />
                  </div>
                </div>
                <button type="submit" className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 rounded-2xl text-xs">
                  Register Selected Subscription
                </button>
              </form>
            </div>

            {/* Payment verification submit */}
            <div className="glass-card rounded-3xl p-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                <CreditCard className="h-4 w-4 text-brand-500" /> Submit Payment Verification Receipt
              </h3>
              <form onSubmit={handleSubmitPayment} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Choose Registered Package</label>
                    <select
                      required
                      value={paymentForm.membershipId}
                      onChange={(e) => setPaymentForm({ ...paymentForm, membershipId: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                    >
                      <option value="">Select Package...</option>
                      {myMemberships.map(m => (
                        <option key={m._id} value={m._id}>
                          {m.type} Plan (${m.price}) [{m.status}]
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Amount Paid ($)</label>
                    <input
                      type="number"
                      required
                      value={paymentForm.amount}
                      onChange={(e) => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })}
                      placeholder="E.g. 120"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Payment Method</label>
                    <select
                      value={paymentForm.paymentMethod}
                      onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                    >
                      <option value="Telebirr">Telebirr</option>
                      <option value="Chapa">Chapa</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Cash">Cash</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Transaction reference ID</label>
                    <input
                      type="text"
                      required
                      value={paymentForm.transactionId}
                      onChange={(e) => setPaymentForm({ ...paymentForm, transactionId: e.target.value })}
                      placeholder="E.g. TXN-10827"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <button type="submit" className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3 rounded-2xl text-xs">
                  Submit Receipt reference
                </button>
              </form>
            </div>
          </div>

          {/* Bookings Scheduler */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-brand-500" /> Book a Training Session
            </h3>
            <form onSubmit={handleScheduleBooking} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Select Coach</label>
                <select
                  required
                  value={bookingForm.trainerId}
                  onChange={(e) => setBookingForm({ ...bookingForm, trainerId: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                >
                  <option value="">Choose Coach...</option>
                  {trainers.map(t => (
                    <option key={t._id} value={t._id}>
                      {t.name} ({t.specialties.join(', ')})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Session Type</label>
                  <select
                    value={bookingForm.sessionType}
                    onChange={(e) => setBookingForm({ ...bookingForm, sessionType: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                  >
                    <option value="Personal Training">Personal Training</option>
                    <option value="Gym Session">Gym Session</option>
                    <option value="Fitness Assessment">Fitness Assessment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={bookingForm.dateTime}
                    onChange={(e) => setBookingForm({ ...bookingForm, dateTime: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Booking Notes</label>
                <textarea
                  rows="3"
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                  placeholder="Let your coach know your focus points (strength, stretching, weights)..."
                  className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                />
              </div>

              <button type="submit" className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3 rounded-2xl text-xs">
                Schedule Training Session
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6. LIFETIME HISTORY SYSTEM */}
      {activeTab === 'lifetime-history' && (
        <div className="space-y-6">
          {/* Timeline Wrapper */}
          <div className="glass-card rounded-3xl p-6">
            <h3 className="text-base font-black mb-6">Complete Digital Fitness Ledger</h3>

            <div className="space-y-8 relative before:absolute before:inset-y-0 before:left-3.5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800/80">
              
              {/* Event 1: Registration */}
              <div className="flex gap-4 relative">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-500 text-white shrink-0 z-10 shadow-md">
                  <User className="h-3.5 w-3.5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Account Registered</h4>
                  <p className="text-slate-400 text-[10px] mt-0.5">{new Date(history.profile.createdAt).toLocaleString()}</p>
                  <div className="mt-2 text-xs bg-slate-50 dark:bg-slate-950/30 p-3 rounded-xl border border-slate-100 dark:border-slate-900 font-medium">
                    Joined Smart Sports Gym. Full Name: {history.profile.name}, Contact: {history.profile.phone || 'N/A'}. Emergency contact linked: {history.profile.emergencyContact?.name || 'None'}.
                  </div>
                </div>
              </div>

              {/* Event 2: Membership history list */}
              {history.memberships.map((m, idx) => (
                <div key={m._id} className="flex gap-4 relative">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-500 text-white shrink-0 z-10 shadow-md">
                    <CreditCard className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{m.type} Subscription Created</h4>
                    <p className="text-slate-400 text-[10px] mt-0.5">{new Date(m.startDate).toLocaleDateString()} - {new Date(m.endDate).toLocaleDateString()}</p>
                    <div className="mt-2 text-xs bg-slate-50 dark:bg-slate-950/30 p-3 rounded-xl border border-slate-100 dark:border-slate-900 font-semibold">
                      Package price: ${m.price}. Subscription Status: <span className={m.status === 'Active' ? 'text-accent-500' : 'text-slate-400'}>{m.status}</span>.
                    </div>
                  </div>
                </div>
              ))}

              {/* Event 3: Progress tracking logs */}
              {history.progressLogs.map((log, idx) => (
                <div key={log._id} className="flex gap-4 relative">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-white shrink-0 z-10 shadow-md">
                    <TrendingUp className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Fitness Progress Entry</h4>
                    <p className="text-slate-400 text-[10px] mt-0.5">{new Date(log.date).toLocaleDateString()}</p>
                    <div className="mt-2 text-xs bg-slate-50 dark:bg-slate-950/30 p-3 rounded-xl border border-slate-100 dark:border-slate-900 font-semibold">
                      Weight: {log.weight} kg, Height: {log.height} cm, BMI: {log.bmi}. Body Fat: {log.bodyFat || 'N/A'}%, Muscle Mass: {log.muscleMass || 'N/A'} kg.
                      {log.trainerNotes && <p className="mt-2 text-slate-400 italic">Coach Review: {log.trainerNotes}</p>}
                    </div>
                  </div>
                </div>
              ))}

              {/* Event 4: Payments logs */}
              {history.payments.map((p, idx) => (
                <div key={p._id} className="flex gap-4 relative">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-500 text-white shrink-0 z-10 shadow-md">
                    <CreditCard className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Payment Transaction logged</h4>
                    <p className="text-slate-400 text-[10px] mt-0.5">{new Date(p.date).toLocaleString()}</p>
                    <div className="mt-2 text-xs bg-slate-50 dark:bg-slate-950/30 p-3 rounded-xl border border-slate-100 dark:border-slate-900 font-semibold">
                      Txn: {p.transactionId}. Amount: ${p.amount} via {p.paymentMethod}. Verification Status: {p.status}.
                    </div>
                  </div>
                </div>
              ))}

              {/* Event 5: Bookings */}
              {history.bookings.map((b, idx) => (
                <div key={b._id} className="flex gap-4 relative">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-purple-500 text-white shrink-0 z-10 shadow-md">
                    <Calendar className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">Session Booking Scheduled</h4>
                    <p className="text-slate-400 text-[10px] mt-0.5">{new Date(b.dateTime).toLocaleString()}</p>
                    <div className="mt-2 text-xs bg-slate-50 dark:bg-slate-950/30 p-3 rounded-xl border border-slate-100 dark:border-slate-900 font-semibold">
                      Session type: {b.sessionType} with {b.trainer?.name || 'Coach'}. Duration: {b.duration} mins. Booking status: {b.status}.
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberDashboard;
