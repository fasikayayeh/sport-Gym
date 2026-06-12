import React, { useState, useEffect } from 'react';
import { paymentAPI } from '../services/api';
import { CreditCard, DollarSign, Check, X, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Payments = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      if (user.role === 'admin') {
        const res = await paymentAPI.getAll();
        setPayments(res.data.payments || []);
      } else {
        const res = await paymentAPI.getMy();
        setPayments(res.data.payments || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [user]);

  const handleVerify = async (id, status) => {
    try {
      const res = await paymentAPI.verify(id, status);
      if (res.data.success) {
        alert(`Payment verification status updated to: ${status}`);
        fetchPayments();
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Verification failed');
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
        <h2 className="text-2xl font-black md:text-3xl">Billing Ledger</h2>
        <p className="text-slate-400 dark:text-slate-500 text-sm font-medium">
          {user.role === 'admin' ? 'Verify receipt references and manage transactions.' : 'Your historical receipts.'}
        </p>
      </div>

      {/* Directory Table */}
      <div className="glass-card rounded-3xl p-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] uppercase text-slate-400 font-bold">
                <th className="pb-3">Member</th>
                <th className="pb-3">Txn ID / Ref</th>
                <th className="pb-3">Method</th>
                <th className="pb-3">Amount</th>
                <th className="pb-3">Date</th>
                <th className="pb-3">Status</th>
                {user.role === 'admin' && <th className="pb-3 text-right">Verification Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-xs font-semibold">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={user.role === 'admin' ? 7 : 6} className="text-center py-8 text-slate-400">
                    No payment logs recorded yet.
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="py-3.5 pr-2 font-bold text-slate-700 dark:text-slate-200">{p.member?.name || 'Guest'}</td>
                    <td className="py-3.5 text-slate-400 select-all font-mono">{p.transactionId}</td>
                    <td className="py-3.5">{p.paymentMethod}</td>
                    <td className="py-3.5 font-bold">${p.amount}</td>
                    <td className="py-3.5 text-slate-400">{new Date(p.date || p.createdAt).toLocaleString()}</td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.status === 'Completed' ? 'bg-accent-500/10 text-accent-600 dark:bg-accent-500/20 dark:text-accent-400' : p.status === 'Pending' ? 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400' : 'bg-red-500/10 text-red-500'}`}>
                        {p.status}
                      </span>
                    </td>
                    {user.role === 'admin' && (
                      <td className="py-3.5 text-right flex justify-end gap-1.5">
                        {p.status === 'Pending' ? (
                          <>
                            <button
                              onClick={() => handleVerify(p._id, 'Completed')}
                              className="flex h-7 items-center gap-1 px-2.5 rounded-lg bg-accent-500 hover:bg-accent-600 text-white font-bold text-[10px]"
                            >
                              <Check className="h-3.5 w-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => handleVerify(p._id, 'Failed')}
                              className="flex h-7 items-center gap-1 px-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white font-bold text-[10px]"
                            >
                              <X className="h-3.5 w-3.5" /> Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic font-normal flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5 text-slate-300" /> Settled
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Payments;
