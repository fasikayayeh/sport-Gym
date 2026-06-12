import React, { useState, useEffect } from 'react';
import { membershipAPI } from '../services/api';
import { CreditCard, Calendar, Clock, Edit, X } from 'lucide-react';

const Memberships = () => {
  const [memberships, setMemberships] = useState([]);
  const [loading, setLoading] = useState(true);

  // Edit State (Admin)
  const [editingMembership, setEditingMembership] = useState(null);
  const [editForm, setEditForm] = useState({ type: 'Standard', price: 70, status: 'Active', endDate: '' });

  const fetchMemberships = async () => {
    try {
      setLoading(true);
      const res = await membershipAPI.getAll();
      setMemberships(res.data.memberships || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemberships();
  }, []);

  const handleEditClick = (m) => {
    setEditingMembership(m);
    setEditForm({
      type: m.type,
      price: m.price,
      status: m.status,
      endDate: m.endDate ? new Date(m.endDate).toISOString().split('T')[0] : '',
    });
  };

  const handleUpdateMembership = async (e) => {
    e.preventDefault();
    try {
      const res = await membershipAPI.update(editingMembership._id, editForm);
      if (res.data.success) {
        alert('Membership details updated!');
        setEditingMembership(null);
        fetchMemberships();
      }
    } catch (error) {
      alert('Failed to update membership');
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
        <h2 className="text-2xl font-black md:text-3xl">Membership Subscriptions</h2>
        <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">
          Manage member subscription history, package types, and active dates.
        </p>
      </div>

      {/* Directory Table */}
      <div className="glass-card rounded-3xl p-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase text-slate-400 font-bold">
                <th className="pb-3">Member</th>
                <th className="pb-3">Package</th>
                <th className="pb-3">Duration</th>
                <th className="pb-3">Price Paid</th>
                <th className="pb-3">Status</th>
                <th className="pb-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-xs font-semibold">
              {memberships.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-8 text-slate-400">
                    No membership logs found.
                  </td>
                </tr>
              ) : (
                memberships.map((m) => (
                  <tr key={m._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="py-3.5 pr-2 font-bold text-slate-700 dark:text-slate-200">{m.member?.name}</td>
                    <td className="py-3.5">{m.type} Plan</td>
                    <td className="py-3.5 text-slate-400">
                      {new Date(m.startDate).toLocaleDateString()} - {new Date(m.endDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5">${m.price}</td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${m.status === 'Active' ? 'bg-accent-500/10 text-accent-600 dark:bg-accent-500/20 dark:text-accent-400' : m.status === 'Pending' ? 'bg-amber-500/10 text-amber-555' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => handleEditClick(m)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- EDIT MODAL --- */}
      {editingMembership && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl w-full max-w-sm p-6 shadow-2xl relative">
            <button onClick={() => setEditingMembership(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-200">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-black mb-1">Edit Subscription details</h3>
            <p className="text-xs text-slate-400 mb-6 font-semibold">Member: {editingMembership.member?.name}</p>

            <form onSubmit={handleUpdateMembership} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Plan Type</label>
                <select
                  value={editForm.type}
                  onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                >
                  <option value="Basic">Basic</option>
                  <option value="Standard">Standard</option>
                  <option value="Premium">Premium</option>
                  <option value="VIP">VIP</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Price ($)</label>
                <input
                  type="number"
                  required
                  value={editForm.price}
                  onChange={(e) => setEditForm({ ...editForm, price: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Subscription Status</label>
                <select
                  value={editForm.status}
                  onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                >
                  <option value="Active">Active</option>
                  <option value="Pending">Pending</option>
                  <option value="Expired">Expired</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Expiration Date</label>
                <input
                  type="date"
                  required
                  value={editForm.endDate}
                  onChange={(e) => setEditForm({ ...editForm, endDate: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                />
              </div>

              <button type="submit" className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3 rounded-2xl text-xs">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Memberships;
