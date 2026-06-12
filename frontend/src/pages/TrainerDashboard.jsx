import React, { useState, useEffect } from 'react';
import StatsCard from '../components/StatsCard';
import { 
  Users, 
  Calendar, 
  Activity, 
  ClipboardList, 
  Utensils, 
  Plus, 
  Check, 
  X,
  Dumbbell
} from 'lucide-react';
import { trainerAPI, bookingAPI, workoutAPI, dietAPI, progressAPI } from '../services/api';

const TrainerDashboard = () => {
  const [members, setMembers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [selectedMember, setSelectedMember] = useState(null);
  const [modalType, setModalType] = useState(null); // 'workout', 'diet', 'progress'
  const [workoutForm, setWorkoutForm] = useState({
    exercises: [{ name: '', sets: 3, reps: '10', duration: 5, difficulty: 'Intermediate', notes: '' }],
    notes: '',
  });
  const [dietForm, setDietForm] = useState({
    breakfast: '', lunch: '', dinner: '', snacks: '', calories: 2000, protein: 150, carbs: 200, fat: 70
  });
  const [progressForm, setProgressForm] = useState({
    weight: '', height: '', bodyFat: '', muscleMass: '', trainerNotes: ''
  });

  const fetchTrainerData = async () => {
    try {
      setLoading(true);
      const [memRes, bookRes] = await Promise.all([
        trainerAPI.getAssignedMembers(),
        bookingAPI.getAll(),
      ]);
      setMembers(memRes.data.members || []);
      setBookings(bookRes.data.bookings || []);
    } catch (error) {
      console.error('Failed to load trainer metrics', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainerData();
  }, []);

  // Handle Booking status update
  const handleBookingStatus = async (id, status) => {
    try {
      const res = await bookingAPI.updateStatus(id, status);
      if (res.data.success) {
        setBookings(prev => prev.map(b => b._id === id ? { ...b, status } : b));
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating status');
    }
  };

  // Workout form exercises modifier
  const handleAddExerciseField = () => {
    setWorkoutForm({
      ...workoutForm,
      exercises: [...workoutForm.exercises, { name: '', sets: 3, reps: '10', duration: 5, difficulty: 'Intermediate', notes: '' }]
    });
  };

  const handleRemoveExerciseField = (index) => {
    const fields = [...workoutForm.exercises];
    fields.splice(index, 1);
    setWorkoutForm({ ...workoutForm, exercises: fields });
  };

  const handleExerciseChange = (index, field, value) => {
    const fields = [...workoutForm.exercises];
    fields[index][field] = value;
    setWorkoutForm({ ...workoutForm, exercises: fields });
  };

  // Submit Workout Plan
  const handleSubmitWorkout = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        memberId: selectedMember._id,
        exercises: workoutForm.exercises,
        notes: workoutForm.notes,
      };
      const res = await workoutAPI.create(payload);
      if (res.data.success) {
        alert(`Workout plan assigned to ${selectedMember.name}!`);
        closeModal();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating workout');
    }
  };

  // Submit Diet Plan
  const handleSubmitDiet = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        memberId: selectedMember._id,
        ...dietForm
      };
      const res = await dietAPI.create(payload);
      if (res.data.success) {
        alert(`Diet plan assigned to ${selectedMember.name}!`);
        closeModal();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating diet');
    }
  };

  // Submit Progress Log
  const handleSubmitProgress = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        memberId: selectedMember._id,
        weight: Number(progressForm.weight),
        height: Number(progressForm.height),
        bodyFat: progressForm.bodyFat ? Number(progressForm.bodyFat) : null,
        muscleMass: progressForm.muscleMass ? Number(progressForm.muscleMass) : null,
        trainerNotes: progressForm.trainerNotes,
      };
      const res = await progressAPI.add(payload);
      if (res.data.success) {
        alert(`Progress metrics logged for ${selectedMember.name}!`);
        closeModal();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Error saving progress');
    }
  };

  const closeModal = () => {
    setSelectedMember(null);
    setModalType(null);
    setWorkoutForm({
      exercises: [{ name: '', sets: 3, reps: '10', duration: 5, difficulty: 'Intermediate', notes: '' }],
      notes: '',
    });
    setDietForm({
      breakfast: '', lunch: '', dinner: '', snacks: '', calories: 2000, protein: 150, carbs: 200, fat: 70
    });
    setProgressForm({
      weight: '', height: '', bodyFat: '', muscleMass: '', trainerNotes: ''
    });
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-500 border-t-transparent"></div>
      </div>
    );
  }

  const upcomingSessions = bookings.filter(b => b.status === 'Scheduled').length;
  const completedSessions = bookings.filter(b => b.status === 'Completed').length;

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black md:text-3xl">Trainer Dashboard</h2>
        <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">
          Manage your assigned gym members and upcoming coaching sessions.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <StatsCard 
          title="Assigned Members" 
          value={members.length} 
          icon={Users} 
          description="Members assigned to you"
        />
        <StatsCard 
          title="Upcoming Sessions" 
          value={upcomingSessions} 
          icon={Calendar} 
          description="Bookings remaining"
        />
        <StatsCard 
          title="Completed Sessions" 
          value={completedSessions} 
          icon={Activity} 
          description="Sessions coached"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Members Directory */}
        <div className="glass-card rounded-3xl p-6 lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
            <Users className="h-4 w-4 text-brand-500" /> Assigned Member Records
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase text-slate-400 font-bold">
                  <th className="pb-3">Name</th>
                  <th className="pb-3">Gender</th>
                  <th className="pb-3">Contact</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-xs font-semibold">
                {members.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center py-6 text-slate-400">No members assigned to you yet</td>
                  </tr>
                ) : (
                  members.map((m) => (
                    <tr key={m._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                      <td className="py-3.5 pr-2 truncate font-bold text-slate-700 dark:text-slate-200">{m.name}</td>
                      <td className="py-3.5">{m.gender || 'N/A'}</td>
                      <td className="py-3.5 text-slate-400">{m.phone || m.email}</td>
                      <td className="py-3.5 text-right flex justify-end gap-1.5">
                        <button
                          onClick={() => { setSelectedMember(m); setModalType('workout'); }}
                          className="flex h-7 items-center gap-1 px-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-bold text-[10px]"
                        >
                          <ClipboardList className="h-3 w-3" /> Workout
                        </button>
                        <button
                          onClick={() => { setSelectedMember(m); setModalType('diet'); }}
                          className="flex h-7 items-center gap-1 px-2.5 rounded-lg bg-accent-500 hover:bg-accent-600 text-white font-bold text-[10px]"
                        >
                          <Utensils className="h-3 w-3" /> Diet
                        </button>
                        <button
                          onClick={() => { setSelectedMember(m); setModalType('progress'); }}
                          className="flex h-7 items-center gap-1 px-2.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-[10px]"
                        >
                          <Plus className="h-3 w-3" /> Progress
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bookings panel */}
        <div className="glass-card rounded-3xl p-6">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-brand-500" /> Training Schedule
          </h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
            {bookings.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400">No scheduled sessions</p>
            ) : (
              bookings.map((b) => (
                <div key={b._id} className="p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-xs relative">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-700 dark:text-slate-200">{b.member?.name}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${b.status === 'Scheduled' ? 'bg-brand-500/10 text-brand-600 dark:bg-brand-500/20 dark:text-brand-400' : b.status === 'Completed' ? 'bg-accent-500/10 text-accent-600' : 'bg-red-500/10 text-red-500'}`}>
                      {b.status}
                    </span>
                  </div>
                  <p className="text-slate-400 font-medium">{new Date(b.dateTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</p>
                  <p className="text-[10px] text-slate-400 mt-1 italic">Type: {b.sessionType} ({b.duration} min)</p>

                  {b.status === 'Scheduled' && (
                    <div className="flex items-center gap-1.5 mt-3 justify-end border-t border-slate-100 dark:border-slate-800/80 pt-2">
                      <button
                        onClick={() => handleBookingStatus(b._id, 'Completed')}
                        className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent-500/10 text-accent-600 hover:bg-accent-500 hover:text-white"
                        title="Mark Complete"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleBookingStatus(b._id, 'Cancelled')}
                        className="flex h-6 w-6 items-center justify-center rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white"
                        title="Cancel Session"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* --- MODAL DIALOGS --- */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-card rounded-3xl w-full max-w-xl p-6 shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <button onClick={closeModal} className="absolute top-4 right-4 text-slate-400 hover:text-slate-200">
              <X className="h-5 w-5" />
            </button>
            
            <h3 className="text-lg font-black mb-1 capitalize">Create {modalType} Plan</h3>
            <p className="text-xs text-slate-400 mb-6 font-semibold">Assigning to: {selectedMember.name}</p>

            {/* A: WORKOUT PLAN FORM */}
            {modalType === 'workout' && (
              <form onSubmit={handleSubmitWorkout} className="space-y-4">
                <div className="space-y-3.5 max-h-[40vh] overflow-y-auto pr-2">
                  {workoutForm.exercises.map((ex, index) => (
                    <div key={index} className="p-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/80 rounded-2xl space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400">Exercise #{index+1}</span>
                        {workoutForm.exercises.length > 1 && (
                          <button type="button" onClick={() => handleRemoveExerciseField(index)} className="text-red-500 text-[10px] font-bold hover:underline">
                            Remove
                          </button>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          required
                          placeholder="Exercise Name (e.g. Squat)"
                          value={ex.name}
                          onChange={(e) => handleExerciseChange(index, 'name', e.target.value)}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            required
                            placeholder="Sets"
                            value={ex.sets}
                            onChange={(e) => handleExerciseChange(index, 'sets', Number(e.target.value))}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                          />
                          <input
                            type="text"
                            required
                            placeholder="Reps"
                            value={ex.reps}
                            onChange={(e) => handleExerciseChange(index, 'reps', e.target.value)}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        <input
                          type="number"
                          placeholder="Mins"
                          value={ex.duration}
                          onChange={(e) => handleExerciseChange(index, 'duration', Number(e.target.value))}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                        />
                        <select
                          value={ex.difficulty}
                          onChange={(e) => handleExerciseChange(index, 'difficulty', e.target.value)}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Notes"
                          value={ex.notes}
                          onChange={(e) => handleExerciseChange(index, 'notes', e.target.value)}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleAddExerciseField}
                  className="w-full border border-dashed border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-850 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5"
                >
                  <Plus className="h-4 w-4" /> Add Exercise
                </button>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">General Workout Notes</label>
                  <textarea
                    rows="2"
                    value={workoutForm.notes}
                    onChange={(e) => setWorkoutForm({ ...workoutForm, notes: e.target.value })}
                    placeholder="E.g. Warm up with running, repeat 3x a week..."
                    className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3.5 text-xs focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand-500 hover:bg-brand-600 py-3 rounded-2xl font-bold text-white shadow-lg text-xs"
                >
                  Publish Workout Routine
                </button>
              </form>
            )}

            {/* B: DIET PLAN FORM */}
            {modalType === 'diet' && (
              <form onSubmit={handleSubmitDiet} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Breakfast</label>
                    <input
                      type="text"
                      required
                      value={dietForm.breakfast}
                      onChange={(e) => setDietForm({ ...dietForm, breakfast: e.target.value })}
                      placeholder="E.g. Oats with banana"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Lunch</label>
                    <input
                      type="text"
                      required
                      value={dietForm.lunch}
                      onChange={(e) => setDietForm({ ...dietForm, lunch: e.target.value })}
                      placeholder="E.g. Chicken breast and rice"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Dinner</label>
                    <input
                      type="text"
                      required
                      value={dietForm.dinner}
                      onChange={(e) => setDietForm({ ...dietForm, dinner: e.target.value })}
                      placeholder="E.g. Salmon and asparagus"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Snacks / Shakes</label>
                    <input
                      type="text"
                      value={dietForm.snacks}
                      onChange={(e) => setDietForm({ ...dietForm, snacks: e.target.value })}
                      placeholder="E.g. Nuts & whey protein"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3 border-t border-slate-100 dark:border-slate-800/80 pt-4">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-1 uppercase">Calories</label>
                    <input
                      type="number"
                      required
                      value={dietForm.calories}
                      onChange={(e) => setDietForm({ ...dietForm, calories: Number(e.target.value) })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-1 uppercase">Protein (g)</label>
                    <input
                      type="number"
                      required
                      value={dietForm.protein}
                      onChange={(e) => setDietForm({ ...dietForm, protein: Number(e.target.value) })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-1 uppercase">Carbs (g)</label>
                    <input
                      type="number"
                      required
                      value={dietForm.carbs}
                      onChange={(e) => setDietForm({ ...dietForm, carbs: Number(e.target.value) })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-2 text-xs focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 mb-1 uppercase">Fat (g)</label>
                    <input
                      type="number"
                      required
                      value={dietForm.fat}
                      onChange={(e) => setDietForm({ ...dietForm, fat: Number(e.target.value) })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-2 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-accent-500 hover:bg-accent-600 py-3 rounded-2xl font-bold text-white shadow-lg text-xs"
                >
                  Publish Nutrition Plan
                </button>
              </form>
            )}

            {/* C: PROGRESS LOG FORM */}
            {modalType === 'progress' && (
              <form onSubmit={handleSubmitProgress} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={progressForm.weight}
                      onChange={(e) => setProgressForm({ ...progressForm, weight: e.target.value })}
                      placeholder="E.g. 78.5"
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
                      placeholder="E.g. 178"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Body Fat % (Optional)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={progressForm.bodyFat}
                      onChange={(e) => setProgressForm({ ...progressForm, bodyFat: e.target.value })}
                      placeholder="E.g. 18.2"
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
                      placeholder="E.g. 56.4"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Trainer Performance Notes & Recommendations</label>
                  <textarea
                    rows="3"
                    required
                    value={progressForm.trainerNotes}
                    onChange={(e) => setProgressForm({ ...progressForm, trainerNotes: e.target.value })}
                    placeholder="Write detailed notes on fitness performance, goal setting: Weight Loss / Muscle Gain, or advice..."
                    className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3.5 text-xs focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-500 hover:bg-indigo-600 py-3 rounded-2xl font-bold text-white shadow-lg text-xs"
                >
                  Record Fitness Progress
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TrainerDashboard;
