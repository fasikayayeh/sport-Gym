import React, { useState, useEffect } from 'react';
import { bookingAPI } from '../services/api';
import { Calendar, Clock, Check, X, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Bookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = user.role === 'member' ? await bookingAPI.getMy() : await bookingAPI.getAll();
      setBookings(res.data.bookings || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const handleStatusChange = async (id, status) => {
    try {
      const res = await bookingAPI.updateStatus(id, status);
      if (res.data.success) {
        alert(`Booking status changed to: ${status}`);
        fetchBookings();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Update failed');
    }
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
        <h2 className="text-2xl font-black md:text-3xl">Session Schedule</h2>
        <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">
          {user.role === 'member' ? 'Your upcoming personal training bookings.' : 'Schedule overview of gym personal training appointments.'}
        </p>
      </div>

      {/* Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bookings.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center text-slate-400 text-xs col-span-full">
            No session bookings scheduled.
          </div>
        ) : (
          bookings.map((b) => (
            <div key={b._id} className="glass-card rounded-3xl p-6 flex flex-col justify-between min-h-[180px]">
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {b.sessionType}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${b.status === 'Scheduled' ? 'bg-brand-500/10 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400' : b.status === 'Completed' ? 'bg-accent-500/10 text-accent-600' : 'bg-red-500/10 text-red-500'}`}>
                    {b.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  {user.role !== 'member' && (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                      <User className="h-4 w-4 text-slate-400" />
                      <span>Member: {b.member?.name}</span>
                    </div>
                  )}
                  {user.role === 'member' && (
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                      <User className="h-4 w-4 text-slate-400" />
                      <span>Trainer: {b.trainer?.name || 'Assigned Coach'}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>{new Date(b.dateTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })} ({b.duration} min)</span>
                  </div>
                </div>

                {b.notes && (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 italic leading-relaxed">
                    Note: "{b.notes}"
                  </p>
                )}
              </div>

              {b.status === 'Scheduled' && user.role !== 'member' && (
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 justify-end">
                  <button
                    onClick={() => handleStatusChange(b._id, 'Completed')}
                    className="flex h-7 items-center gap-1 px-3 rounded-lg bg-accent-500/10 text-accent-600 hover:bg-accent-500 hover:text-white text-[10px] font-bold"
                  >
                    <Check className="h-3.5 w-3.5" /> Complete
                  </button>
                  <button
                    onClick={() => handleStatusChange(b._id, 'Cancelled')}
                    className="flex h-7 items-center gap-1 px-3 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-505 hover:text-white text-[10px] font-bold"
                  >
                    <X className="h-3.5 w-3.5" /> Cancel
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Bookings;
