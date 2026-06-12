import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { memberAPI, trainerAPI } from '../services/api';
import { Users, UserCheck, Trash2, Eye, Download, X } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const Members = () => {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Lifetime history inspection sheet
  const [inspectedHistory, setInspectedHistory] = useState(null);
  const [inspectedMemberName, setInspectedMemberName] = useState('');

  const fetchMembers = async () => {
    try {
      setLoading(true);
      if (user.role === 'admin') {
        const [mRes, tRes] = await Promise.all([
          memberAPI.getAll(),
          trainerAPI.getAll()
        ]);
        setMembers(mRes.data.members || []);
        setTrainers(tRes.data.trainers || []);
      } else {
        const res = await trainerAPI.getAssignedMembers();
        setMembers(res.data.members || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [user]);

  // Update trainer assignment (Admin)
  const handleAssignTrainer = async (memberId, trainerId) => {
    try {
      const res = await memberAPI.update(memberId, { trainer: trainerId || null });
      if (res.data.success) {
        alert('Trainer assignment updated successfully!');
        fetchMembers();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error assigning trainer');
    }
  };

  // Inspect lifetime history
  const handleInspectHistory = async (member) => {
    try {
      setInspectedMemberName(member.name);
      const res = await memberAPI.getHistory(member._id);
      if (res.data.success) {
        setInspectedHistory(res.data.lifetimeHistory);
      }
    } catch (error) {
      alert('Error fetching member history');
    }
  };

  // Delete Member (Admin)
  const handleDeleteMember = async (id) => {
    if (!window.confirm('Are you sure you want to delete this member?')) return;
    try {
      const res = await memberAPI.delete(id);
      if (res.data.success) {
        setMembers(prev => prev.filter(m => m._id !== id));
      }
    } catch (error) {
      alert('Failed to delete member');
    }
  };

  // Export PDF for inspected member
  const handleExportPDF = (historyData) => {
    if (!historyData) return;
    const doc = new jsPDF();
    
    doc.setFillColor(14, 165, 233);
    doc.rect(0, 0, 210, 35, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text('Smart Sports Gym - Member Lifetime Ledger', 15, 22);

    doc.setTextColor(50, 50, 50);
    doc.setFontSize(11);
    doc.text(`Name: ${historyData.profile.name}`, 15, 48);
    doc.text(`Email: ${historyData.profile.email}`, 15, 54);
    doc.text(`Phone: ${historyData.profile.phone || 'N/A'}`, 15, 60);

    // Memberships Table
    doc.setFontSize(13);
    doc.text('Membership Packages History', 15, 78);
    const membershipRows = historyData.memberships.map(m => [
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

    // Attendance Table
    const attendanceStartY = doc.previousAutoTable.finalY + 12;
    doc.text('Attendance Logs (Recent)', 15, attendanceStartY);
    const attendanceRows = historyData.attendance.slice(0, 10).map(a => [
      new Date(a.checkInTime).toLocaleDateString(),
      new Date(a.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      a.checkOutTime ? new Date(a.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Checked In'
    ]);
    doc.autoTable({
      startY: attendanceStartY + 4,
      head: [['Date', 'Check In', 'Check Out']],
      body: attendanceRows,
    });

    // Payments Table
    const paymentsStartY = doc.previousAutoTable.finalY + 12;
    doc.text('Billing & Payments', 15, paymentsStartY);
    const paymentRows = historyData.payments.map(p => [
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

    doc.save(`${historyData.profile.name.replace(/\s+/g, '_')}_history.pdf`);
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black md:text-3xl">Gym Members</h2>
        <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">
          {user.role === 'admin' ? 'Manage, assign trainers, or inspect records.' : 'Directory of members assigned to you.'}
        </p>
      </div>

      {/* Directory Card */}
      <div className="glass-card rounded-3xl p-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase text-slate-400 font-bold">
                <th className="pb-3">Member Name</th>
                <th className="pb-3">Email</th>
                <th className="pb-3">Membership</th>
                {user.role === 'admin' && <th className="pb-3">Assign Trainer</th>}
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-xs font-semibold">
              {members.length === 0 ? (
                <tr>
                  <td colSpan={user.role === 'admin' ? 5 : 4} className="text-center py-8 text-slate-400">
                    No members found.
                  </td>
                </tr>
              ) : (
                members.map((m) => (
                  <tr key={m._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="py-3.5 pr-2 font-bold text-slate-700 dark:text-slate-200">{m.name}</td>
                    <td className="py-3.5 text-slate-400">{m.email}</td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${m.membershipStatus === 'Active' ? 'bg-accent-500/10 text-accent-600 dark:bg-accent-500/20 dark:text-accent-400' : 'bg-red-500/10 text-red-500'}`}>
                        {m.membershipStatus} ({m.membershipType || 'None'})
                      </span>
                    </td>
                    {user.role === 'admin' && (
                      <td className="py-3.5">
                        <select
                          value={m.trainer?._id || m.trainer || ''}
                          onChange={(e) => handleAssignTrainer(m._id, e.target.value)}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-1.5 px-3 text-[11px] focus:outline-none"
                        >
                          <option value="">Unassigned</option>
                          {trainers.map(t => (
                            <option key={t._id} value={t._id || t.user?._id}>{t.name || t.user?.name}</option>
                          ))}
                        </select>
                      </td>
                    )}
                    <td className="py-3.5 text-right flex justify-end gap-1.5">
                      <button
                        onClick={() => handleInspectHistory(m)}
                        className="flex h-7 items-center gap-1 px-3 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-bold text-[10px]"
                      >
                        <Eye className="h-3.5 w-3.5" /> History
                      </button>
                      {user.role === 'admin' && (
                        <button
                          onClick={() => handleDeleteMember(m._id)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- INSPECTION SHEET MODAL --- */}
      {inspectedHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-card rounded-3xl w-full max-w-2xl p-6 shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <button onClick={() => setInspectedHistory(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-200">
              <X className="h-5 w-5" />
            </button>
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-black">{inspectedMemberName}'s Gym Record</h3>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Lifetime ledger aggregation</span>
              </div>
              <button
                onClick={() => handleExportPDF(inspectedHistory)}
                className="flex h-9 items-center gap-1.5 px-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs"
              >
                <Download className="h-4 w-4" /> Export PDF
              </button>
            </div>

            {/* Profile Detail list */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950/40 p-4 rounded-2xl mb-6 text-xs font-semibold">
              <div>
                <p className="text-slate-400 text-[10px] uppercase">Email</p>
                <p className="mt-0.5">{inspectedHistory.profile.email}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase">Phone</p>
                <p className="mt-0.5">{inspectedHistory.profile.phone || 'N/A'}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase">Joined On</p>
                <p className="mt-0.5">{new Date(inspectedHistory.profile.createdAt).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-slate-400 text-[10px] uppercase">Gender</p>
                <p className="mt-0.5">{inspectedHistory.profile.gender || 'N/A'}</p>
              </div>
            </div>

            {/* Lists Accordion */}
            <div className="space-y-6">
              {/* Check ins */}
              <div>
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">Check-in Logs</h4>
                <div className="max-h-36 overflow-y-auto border border-slate-100 dark:border-slate-800 rounded-xl p-3 space-y-1.5 text-xs font-medium">
                  {inspectedHistory.attendance.length === 0 ? (
                    <p className="text-slate-400 italic">No logs recorded</p>
                  ) : (
                    inspectedHistory.attendance.map((log, idx) => (
                      <div key={idx} className="flex justify-between py-1 border-b border-slate-50 dark:border-slate-800/40">
                        <span>Check-In: {new Date(log.checkInTime).toLocaleString()}</span>
                        <span className="text-slate-400">Check-Out: {log.checkOutTime ? new Date(log.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pending'}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Progress assessment notes */}
              <div>
                <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-2">Trainer Progress Assessments</h4>
                <div className="max-h-36 overflow-y-auto border border-slate-100 dark:border-slate-800 rounded-xl p-3 space-y-2 text-xs">
                  {inspectedHistory.progressLogs.length === 0 ? (
                    <p className="text-slate-400 italic">No assessment entries</p>
                  ) : (
                    inspectedHistory.progressLogs.map((log, idx) => (
                      <div key={idx} className="p-2.5 bg-slate-50 dark:bg-slate-950/20 rounded-lg">
                        <div className="flex justify-between font-bold mb-1">
                          <span>Weight: {log.weight} kg (BMI: {log.bmi})</span>
                          <span className="text-slate-400 font-normal">{new Date(log.date).toLocaleDateString()}</span>
                        </div>
                        {log.trainerNotes && <p className="text-slate-400 italic">{log.trainerNotes}</p>}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Members;
