import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { trainerAPI } from '../services/api';
import { UserCheck, Star, Clock, Award, Edit, X } from 'lucide-react';

const Trainers = () => {
  const { user } = useAuth();
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit states (Admin)
  const [editingTrainer, setEditingTrainer] = useState(null);
  const [editForm, setEditForm] = useState({ specialties: '', bio: '', experienceYears: 1, availability: ['Morning'] });

  const fetchTrainers = async () => {
    try {
      setLoading(true);
      const res = await trainerAPI.getAll();
      setTrainers(res.data.trainers || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  const handleEditClick = (t) => {
    setEditingTrainer(t);
    setEditForm({
      specialties: t.specialties.join(', '),
      bio: t.bio || '',
      experienceYears: t.experienceYears || 1,
      availability: t.availability || ['Morning'],
    });
  };

  const handleUpdateTrainer = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...editForm,
        specialties: editForm.specialties.split(',').map(s => s.trim()).filter(Boolean),
      };
      
      const res = await trainerAPI.updateByAdmin(editingTrainer._id, payload);
      if (res.data.success) {
        alert('Trainer profile updated!');
        setEditingTrainer(null);
        fetchTrainers();
      }
    } catch (error) {
      alert('Failed to update trainer profile');
    }
  };

  const handleCheckboxChange = (time) => {
    const current = [...editForm.availability];
    const index = current.indexOf(time);
    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(time);
    }
    setEditForm({ ...editForm, availability: current });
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
        <h2 className="text-2xl font-black md:text-3xl">Coaching Staff</h2>
        <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">
          Professional personal trainers registered in the system.
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {trainers.map((t) => (
          <div key={t._id} className="glass-card rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between min-h-[350px]">
            {/* Top Info */}
            <div>
              <div className="flex items-center gap-3.5 mb-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-500 font-black">
                  T
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-800 dark:text-slate-200">{t.name || t.user?.name}</h3>
                  <div className="flex items-center gap-1 text-[11px] text-amber-500 font-bold mt-0.5">
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    <span>{t.rating || '4.5'}</span>
                    <span className="text-slate-400 font-normal">({t.experienceYears || 1} yrs exp)</span>
                  </div>
                </div>
              </div>

              {/* Bio */}
              <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed italic mb-4">
                "{t.bio || 'Professional gym coach focused on member success.'}"
              </p>

              {/* Specialties */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {t.specialties.map((s, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/60 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom Schedule */}
            <div className="border-t border-slate-100 dark:border-slate-800/80 pt-4 flex items-center justify-between mt-auto">
              <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>Shift: {t.availability.join(', ')}</span>
              </div>
              
              {user.role === 'admin' && (
                <button
                  onClick={() => handleEditClick(t)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                >
                  <Edit className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* --- EDIT MODAL (Admin only) --- */}
      {editingTrainer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl w-full max-w-md p-6 shadow-2xl relative">
            <button onClick={() => setEditingTrainer(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-200">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-black mb-1">Edit Trainer Profile</h3>
            <p className="text-xs text-slate-400 mb-6 font-semibold">Updating: {editingTrainer.name || editingTrainer.user?.name}</p>

            <form onSubmit={handleUpdateTrainer} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Specialties (comma separated)</label>
                <input
                  type="text"
                  required
                  value={editForm.specialties}
                  onChange={(e) => setEditForm({ ...editForm, specialties: e.target.value })}
                  placeholder="E.g. Yoga, Strength, Cardio"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3.5 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Coach Biography</label>
                <textarea
                  rows="3"
                  required
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  placeholder="Tell us about the coach..."
                  className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Years of Experience</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={editForm.experienceYears}
                    onChange={(e) => setEditForm({ ...editForm, experienceYears: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase">Availability Shift</label>
                  <div className="flex flex-col gap-1.5 text-xs font-semibold">
                    {['Morning', 'Afternoon', 'Evening'].map((shift) => (
                      <label key={shift} className="flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={editForm.availability.includes(shift)}
                          onChange={() => handleCheckboxChange(shift)}
                        />
                        <span>{shift}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3 rounded-2xl text-xs">
                Save Trainer Profile
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Trainers;
