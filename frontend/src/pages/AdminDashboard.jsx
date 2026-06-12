import React, { useState, useEffect } from 'react';
import StatsCard from '../components/StatsCard';
import { 
  Users, 
  DollarSign, 
  Calendar, 
  Activity, 
  Wrench, 
  TrendingUp, 
  Clock, 
  CreditCard 
} from 'lucide-react';
import { 
  memberAPI, 
  paymentAPI, 
  attendanceAPI, 
  equipmentAPI 
} from '../services/api';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalMembers: 0,
    activeMembers: 0,
    totalRevenue: 0,
    attendanceToday: 0,
    equipmentAlerts: 0,
  });
  const [payments, setPayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [memRes, payRes, attRes, eqRes, revRes] = await Promise.all([
          memberAPI.getAll(),
          paymentAPI.getAll(),
          attendanceAPI.getAll(),
          equipmentAPI.getAll(),
          paymentAPI.getRevenueReport()
        ]);

        const memList = memRes.data.members || [];
        const payList = payRes.data.payments || [];
        const attList = attRes.data.attendance || [];
        const eqList = eqRes.data.equipment || [];
        const totalRevenueVal = revRes.data.totalRevenue || 0;

        // Calculate metrics
        const activeMembersCount = memList.filter(m => m.membershipStatus === 'Active').length;
        
        // Count attendance today
        const startOfToday = new Date();
        startOfToday.setHours(0,0,0,0);
        const todayAttendance = attList.filter(a => new Date(a.checkInTime) >= startOfToday).length;

        // Count equipment under maintenance
        const maintenanceCount = eqList.filter(e => e.status === 'Under Maintenance').length;

        setStats({
          totalMembers: memList.length,
          activeMembers: activeMembersCount,
          totalRevenue: totalRevenueVal,
          attendanceToday: todayAttendance,
          equipmentAlerts: maintenanceCount,
        });

        setPayments(payList.slice(0, 5)); // recent 5
        setMembers(memList);
        setAttendance(attList);
        setEquipment(eqList);
      } catch (error) {
        console.error('Error loading admin dashboard metrics', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  // Chart data calculations
  // 1. Revenue trends (sum by date)
  const revenueChartData = payments
    .filter(p => p.status === 'Completed')
    .slice(0, 10)
    .reverse()
    .map(p => ({
      date: new Date(p.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
      amount: p.amount
    }));

  // 2. Attendance count by day (last 5 days)
  const attendanceByDay = {};
  attendance.forEach(log => {
    const day = new Date(log.checkInTime).toLocaleDateString([], { month: 'short', day: 'numeric' });
    attendanceByDay[day] = (attendanceByDay[day] || 0) + 1;
  });
  
  const attendanceChartData = Object.keys(attendanceByDay).slice(0, 5).reverse().map(day => ({
    day,
    count: attendanceByDay[day]
  }));

  // 3. Memberships distribution
  const membershipDistribution = { Basic: 0, Standard: 0, Premium: 0, VIP: 0 };
  members.forEach(m => {
    if (m.membershipType && m.membershipStatus === 'Active') {
      membershipDistribution[m.membershipType] = (membershipDistribution[m.membershipType] || 0) + 1;
    }
  });

  const pieData = Object.keys(membershipDistribution).map(key => ({
    name: key,
    value: membershipDistribution[key]
  })).filter(item => item.value > 0);

  const COLORS = ['#38bdf8', '#0ea5e9', '#22c55e', '#a855f7'];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black md:text-3xl">Admin Dashboard</h2>
        <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">
          Analytics overview of your gym operations.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <StatsCard 
          title="Total Members" 
          value={stats.totalMembers} 
          icon={Users} 
          description="Total registered members"
        />
        <StatsCard 
          title="Active Members" 
          value={stats.activeMembers} 
          icon={Activity} 
          description="Paid subscriptions"
          trend={`${stats.totalMembers ? Math.round((stats.activeMembers / stats.totalMembers) * 100) : 0}% active`}
        />
        <StatsCard 
          title="Total Revenue" 
          value={`$${stats.totalRevenue}`} 
          icon={DollarSign} 
          description="Lifetime earnings"
          trend="+$500 this week"
        />
        <StatsCard 
          title="Attendance Today" 
          value={stats.attendanceToday} 
          icon={Calendar} 
          description="Check-ins today"
        />
        <StatsCard 
          title="Equipment Alerts" 
          value={stats.equipmentAlerts} 
          icon={Wrench} 
          description="Under maintenance"
          trendType={stats.equipmentAlerts > 0 ? 'down' : 'up'}
          trend={stats.equipmentAlerts > 0 ? 'Action required' : 'All good'}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue line chart */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-brand-500" /> Revenue Stream
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueChartData.length > 0 ? revenueChartData : [{ date: 'Today', amount: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgb(15, 23, 42)', borderRadius: '16px', border: 'none', color: '#fff' }}
                  labelClassName="text-slate-400 font-bold"
                />
                <Line 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#0ea5e9" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#0ea5e9', strokeWidth: 0 }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Membership pie chart */}
        <div className="glass-card rounded-3xl p-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
            Membership Division
          </h3>
          <div className="h-60 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgb(15, 23, 42)', borderRadius: '12px', border: 'none', color: '#fff' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconSize={10} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-slate-400">No active memberships logs</p>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Daily Attendance Chart & Recent Payments table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance chart */}
        <div className="glass-card rounded-3xl p-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-brand-500" /> Attendance Trends (Weekly)
          </h3>
          <div className="h-64 w-full">
            {attendanceChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.1} />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgb(15, 23, 42)', borderRadius: '16px', border: 'none', color: '#fff' }}
                  />
                  <Bar dataKey="count" fill="#22c55e" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                No attendance logs recorded
              </div>
            )}
          </div>
        </div>

        {/* Recent Payments Table */}
        <div className="glass-card rounded-3xl p-6 overflow-hidden">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
            <CreditCard className="h-4 w-4 text-brand-500" /> Recent Payments
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase text-slate-400 font-bold">
                  <th className="pb-3">Member</th>
                  <th className="pb-3">Method</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-xs font-semibold">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-6 text-slate-400">No payment records yet</td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                      <td className="py-3.5 pr-2 truncate max-w-[120px]">{p.member?.name || 'Guest'}</td>
                      <td className="py-3.5">{p.paymentMethod}</td>
                      <td className="py-3.5">${p.amount}</td>
                      <td className="py-3.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'Completed' ? 'bg-accent-500/10 text-accent-600 dark:bg-accent-500/20 dark:text-accent-400' : p.status === 'Pending' ? 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400' : 'bg-red-500/10 text-red-500'}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
