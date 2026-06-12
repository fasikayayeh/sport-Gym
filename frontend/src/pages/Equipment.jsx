import React, { useState, useEffect } from 'react';
import { equipmentAPI } from '../services/api';
import { Wrench, Plus, Edit, Trash2, X, AlertTriangle } from 'lucide-react';

const Equipment = () => {
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);

  // Forms states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({ name: '', quantity: 1, purchaseDate: '', maintenanceDate: '', status: 'Active', notes: '' });

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const res = await equipmentAPI.getAll();
      setEquipment(res.data.equipment || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, []);

  const handleEditClick = (item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      quantity: item.quantity,
      purchaseDate: item.purchaseDate ? new Date(item.purchaseDate).toISOString().split('T')[0] : '',
      maintenanceDate: item.maintenanceDate ? new Date(item.maintenanceDate).toISOString().split('T')[0] : '',
      status: item.status,
      notes: item.notes || '',
    });
  };

  const handleOpenAddForm = () => {
    setShowAddForm(true);
    setFormData({ name: '', quantity: 1, purchaseDate: '', maintenanceDate: '', status: 'Active', notes: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        const res = await equipmentAPI.update(editingItem._id, formData);
        if (res.data.success) {
          alert('Equipment updated!');
          setEditingItem(null);
        }
      } else {
        const res = await equipmentAPI.create(formData);
        if (res.data.success) {
          alert('Equipment registered successfully!');
          setShowAddForm(false);
        }
      }
      fetchEquipment();
    } catch (error) {
      alert('Failed to save equipment');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this equipment entry from inventory?')) return;
    try {
      const res = await equipmentAPI.delete(id);
      if (res.data.success) {
        setEquipment(prev => prev.filter(e => e._id !== id));
      }
    } catch (error) {
      alert('Delete failed');
    }
  };

  const closeModal = () => {
    setEditingItem(null);
    setShowAddForm(false);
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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black md:text-3xl">Gym Inventory</h2>
          <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">
            Monitor equipment quantities, safety logs, and maintenance alerts.
          </p>
        </div>
        <button
          onClick={handleOpenAddForm}
          className="flex h-10 items-center gap-1.5 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs"
        >
          <Plus className="h-4 w-4" /> Add Equipment
        </button>
      </div>

      {/* Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {equipment.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center text-slate-400 text-xs col-span-full">
            No equipment registered in the inventory.
          </div>
        ) : (
          equipment.map((e) => (
            <div key={e._id} className="glass-card rounded-3xl p-6 flex flex-col justify-between min-h-[200px]">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Qty: {e.quantity} units
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${e.status === 'Active' ? 'bg-accent-500/10 text-accent-600 dark:bg-accent-500/20 dark:text-accent-400' : 'bg-red-500/10 text-red-500'}`}>
                    {e.status}
                  </span>
                </div>

                <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm mb-2">{e.name}</h3>
                
                {e.notes && (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 italic leading-relaxed mb-4">
                    Note: "{e.notes}"
                  </p>
                )}

                <div className="space-y-1 text-[10px] font-semibold text-slate-400">
                  <p>Purchased: {new Date(e.purchaseDate).toLocaleDateString()}</p>
                  {e.maintenanceDate && <p>Next Audit: {new Date(e.maintenanceDate).toLocaleDateString()}</p>}
                </div>
              </div>

              <div className="flex items-center gap-2 mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/80 justify-end">
                <button
                  onClick={() => handleEditClick(e)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(e._id)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* --- ADD / EDIT DIALOG --- */}
      {(showAddForm || editingItem) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="glass-card rounded-3xl w-full max-w-sm p-6 shadow-2xl relative">
            <button onClick={closeModal} className="absolute top-4 right-4 text-slate-400 hover:text-slate-200">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-base font-black mb-6">{editingItem ? 'Update Equipment Details' : 'Register Gym Equipment'}</h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Equipment Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="E.g. Squat Rack"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Quantity</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Under Maintenance">Under Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Purchase Date</label>
                  <input
                    type="date"
                    required
                    value={formData.purchaseDate}
                    onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Next Audit Date</label>
                  <input
                    type="date"
                    value={formData.maintenanceDate}
                    onChange={(e) => setFormData({ ...formData, maintenanceDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2.5 px-3 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Notes / Specs</label>
                <textarea
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Check belt lubrication, safety locking checks..."
                  className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-2 px-3 text-xs focus:outline-none"
                />
              </div>

              <button type="submit" className="w-full bg-brand-500 hover:bg-brand-600 text-white font-bold py-3 rounded-2xl text-xs">
                {editingItem ? 'Save Updates' : 'Register Hardware'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Equipment;
