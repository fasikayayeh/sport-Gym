import React, { useState, useEffect } from 'react';
import { memberAPI, attendanceAPI } from '../services/api';
import { QrCode, ShieldCheck, ShieldAlert, Users, ArrowUpDown } from 'lucide-react';
import confetti from 'canvas-confetti';

const Attendance = () => {
  const [members, setMembers] = useState([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [liveLogs, setLiveLogs] = useState([]);
  const [scanResult, setScanResult] = useState(null); // { success: true/false, message: '', type: 'CheckIn'/'CheckOut' }
  const [loading, setLoading] = useState(false);

  const loadInitialData = async () => {
    try {
      const [mRes, aRes] = await Promise.all([
        memberAPI.getAll(),
        attendanceAPI.getAll()
      ]);
      setMembers(mRes.data.members || []);
      
      // Load recent 10 logs
      setLiveLogs((aRes.data.attendance || []).slice(0, 10));
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleSimulateScan = async () => {
    if (!selectedMemberId) {
      alert('Please select a member to simulate scanning their QR Gym Pass');
      return;
    }

    try {
      setLoading(true);
      setScanResult(null);
      
      const res = await attendanceAPI.scan(selectedMemberId);
      const data = res.data;

      if (data.success) {
        const isCheckIn = data.log.checkOutTime ? false : true;
        setScanResult({
          success: true,
          message: isCheckIn 
            ? `Access Granted! Welcome, ${data.log.member?.name || 'Member'}. Check-In recorded.` 
            : `Access Granted! Goodbye, ${data.log.member?.name || 'Member'}. Check-Out recorded.`,
          type: isCheckIn ? 'CheckIn' : 'CheckOut',
          member: data.log.member?.name
        });

        // Trigger confetti on successful scan
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#22c55e', '#38bdf8']
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#22c55e', '#38bdf8']
        });

        // Refresh recent logs
        loadInitialData();
      }
    } catch (error) {
      setScanResult({
        success: false,
        message: error.response?.data?.message || 'Access Denied. Invalid or inactive credentials.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black md:text-3xl">QR Check-In Terminal</h2>
        <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">
          Simulate member check-ins and check-outs by scanning their digital gym passes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Simulator Terminal Panel */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-2 flex flex-col justify-between min-h-[450px]">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6">Simulation Kiosk</h3>
            
            {/* Dropdown list of members */}
            <div className="space-y-4 max-w-md">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase">Select Member Gym Pass</label>
                <div className="flex gap-3">
                  <select
                    value={selectedMemberId}
                    onChange={(e) => setSelectedMemberId(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none font-semibold"
                  >
                    <option value="">Choose a member...</option>
                    {members.map((m) => (
                      <option key={m._id} value={m._id}>
                        {m.name} ({m.membershipStatus} - {m.membershipType || 'None'})
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={handleSimulateScan}
                    disabled={loading}
                    className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-lg shadow-brand-500/20 transition-all duration-200 active:scale-[0.98]"
                  >
                    {loading ? 'Processing...' : 'Simulate Scan'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Flash screen status result */}
          <div className="my-8 flex-1 flex items-center justify-center">
            {scanResult ? (
              <div className={`w-full max-w-lg p-6 rounded-3xl border-2 flex items-start gap-4 animate-in zoom-in-95 duration-200 ${
                scanResult.success 
                  ? 'bg-accent-500/10 border-accent-500/30 text-accent-800 dark:text-accent-400' 
                  : 'bg-red-500/10 border-red-500/30 text-red-800 dark:text-red-400'
              }`}>
                {scanResult.success ? (
                  <ShieldCheck className="h-10 w-10 shrink-0 text-accent-500" />
                ) : (
                  <ShieldAlert className="h-10 w-10 shrink-0 text-red-500" />
                )}
                <div>
                  <h4 className="text-base font-extrabold uppercase tracking-wide">
                    {scanResult.success ? 'Access Approved' : 'Access Denied'}
                  </h4>
                  <p className="text-xs font-semibold mt-1 leading-relaxed">
                    {scanResult.message}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center text-slate-400 text-center space-y-3">
                <div className="h-16 w-16 rounded-full border border-dashed border-slate-300 dark:border-slate-800 flex items-center justify-center animate-pulse">
                  <QrCode className="h-8 w-8 text-slate-400" />
                </div>
                <p className="text-xs font-medium">Ready for QR Code scan...</p>
              </div>
            )}
          </div>

          <div className="text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-800/80 pt-4 flex items-center gap-1.5 uppercase font-bold tracking-wider">
            <ArrowUpDown className="h-3.5 w-3.5" />
            <span>Kiosk Status: Online</span>
          </div>
        </div>

        {/* Live Logs Panel */}
        <div className="glass-card rounded-3xl p-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-6 flex items-center gap-1.5">
            <Users className="h-4 w-4 text-brand-500" /> Live Terminal Logs
          </h3>
          <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
            {liveLogs.length === 0 ? (
              <p className="text-center py-12 text-xs text-slate-400">No scans recorded today</p>
            ) : (
              liveLogs.map((log) => (
                <div key={log._id} className="p-3 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs flex justify-between items-center">
                  <div>
                    <p className="font-extrabold text-slate-800 dark:text-slate-200">{log.member?.name || 'Gym Member'}</p>
                    <span className="text-[9px] text-slate-400">
                      In: {new Date(log.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {log.checkOutTime && ` | Out: ${new Date(log.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${log.checkOutTime ? 'bg-slate-100 dark:bg-slate-800 text-slate-400' : 'bg-accent-500/10 text-accent-600'}`}>
                    {log.checkOutTime ? 'Out' : 'In'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Attendance;
