import React, { useEffect, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  CreditCard,
  Crown,
  Gift,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { subscriptionAdminService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const emptyPlan = {
  name: '',
  code: '',
  amount: '99',
  durationDays: '30',
  description: '',
  features: 'सभी 16 AI भक्ति टूल्स अनलॉक\nAI गीता गुरु व AI पंडित जी\nVoice Naam Jaap व उच्चारण कोच\nAI स्टेटस स्टूडियो व बाल कहानी',
  isActive: true,
};

const SubscriptionsAdminPage = () => {
  const { toast } = useToast();
  const [tab, setTab] = useState('subscribers');
  const [statusFilter, setStatusFilter] = useState('all');
  const [subSearch, setSubSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [couponForm, setCouponForm] = useState({
    code: '',
    discountType: 'percent',
    discountValue: '20',
    maxDiscount: '0',
    minAmount: '0',
    usageLimit: '0',
    expiresAt: '',
    description: '',
  });
  const [stats, setStats] = useState({
    activeSubscriptions: 0,
    expiredSubscriptions: 0,
    cancelledSubscriptions: 0,
    totalRevenue: 0,
    payuRevenue: 0,
    razorpayRevenue: 0,
    payuSuccessCount: 0,
  });

  const [showPlanModal, setShowPlanModal] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planForm, setPlanForm] = useState(emptyPlan);

  const [grantForm, setGrantForm] = useState({ email: '', planId: '', durationDays: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadAll = async (status = statusFilter) => {
    setLoading(true);
    try {
      const [plansData, subsData, txnsData, couponsData] = await Promise.all([
        subscriptionAdminService.getPlans(),
        subscriptionAdminService.getSubscriptions(status),
        subscriptionAdminService.getPayUTransactions(),
        subscriptionAdminService.getCoupons(),
      ]);
      setPlans(plansData);
      setSubscriptions(subsData.subscriptions);
      setStats(subsData.stats);
      setTransactions(txnsData);
      setCoupons(couponsData);
      if (!grantForm.planId && plansData.length > 0) {
        setGrantForm((prev) => ({ ...prev, planId: plansData[0]._id }));
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load subscription data'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll(statusFilter);
  }, [statusFilter]);

  const openCreatePlan = () => {
    setEditingPlanId(null);
    setPlanForm(emptyPlan);
    setShowPlanModal(true);
  };

  const openEditPlan = (plan) => {
    setEditingPlanId(plan._id);
    setPlanForm({
      name: plan.name || '',
      code: plan.code || '',
      amount: String(plan.amount ?? ''),
      durationDays: String(plan.durationDays ?? 30),
      description: plan.description || '',
      features: (plan.features || []).join('\n'),
      isActive: Boolean(plan.isActive),
    });
    setShowPlanModal(true);
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...planForm,
        amount: Number(planForm.amount),
        durationDays: Number(planForm.durationDays),
      };
      if (editingPlanId) {
        await subscriptionAdminService.updatePlan(editingPlanId, payload);
        toast.success('Plan updated');
      } else {
        await subscriptionAdminService.createPlan(payload);
        toast.success('Plan created');
      }
      setShowPlanModal(false);
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save plan'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePlan = async (plan) => {
    try {
      await subscriptionAdminService.updatePlan(plan._id, { isActive: !plan.isActive });
      toast.success(`${plan.name} ${plan.isActive ? 'deactivated' : 'activated'}`);
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update plan'));
    }
  };

  const handleDeletePlan = async (plan) => {
    if (!window.confirm(`Delete plan "${plan.name}"?`)) return;
    try {
      const res = await subscriptionAdminService.deletePlan(plan._id);
      toast.success(res?.message || 'Plan removed');
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete plan'));
    }
  };

  const handleGrant = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await subscriptionAdminService.grantSubscription({
        email: grantForm.email.trim(),
        planId: grantForm.planId,
        durationDays: grantForm.durationDays ? Number(grantForm.durationDays) : undefined,
      });
      toast.success(res?.message || 'Subscription granted');
      setGrantForm((prev) => ({ ...prev, email: '', durationDays: '' }));
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to grant subscription'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelSub = async (sub) => {
    if (!window.confirm(`Cancel subscription for ${sub.userId?.email || 'this user'}?`)) return;
    try {
      await subscriptionAdminService.cancelSubscription(sub._id);
      toast.success('Subscription cancelled');
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to cancel subscription'));
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await subscriptionAdminService.createCoupon({
        ...couponForm,
        discountValue: Number(couponForm.discountValue),
        maxDiscount: Number(couponForm.maxDiscount || 0),
        minAmount: Number(couponForm.minAmount || 0),
        usageLimit: Number(couponForm.usageLimit || 0),
        expiresAt: couponForm.expiresAt || null,
      });
      toast.success(`Coupon ${couponForm.code.toUpperCase()} created`);
      setCouponForm({
        code: '',
        discountType: 'percent',
        discountValue: '20',
        maxDiscount: '0',
        minAmount: '0',
        usageLimit: '0',
        expiresAt: '',
        description: '',
      });
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create coupon'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleCoupon = async (coupon) => {
    try {
      await subscriptionAdminService.updateCoupon(coupon._id, { isActive: !coupon.isActive });
      toast.success(`${coupon.code} ${coupon.isActive ? 'paused' : 'activated'}`);
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update coupon'));
    }
  };

  const handleDeleteCoupon = async (coupon) => {
    if (!window.confirm(`Delete coupon "${coupon.code}"?`)) return;
    try {
      await subscriptionAdminService.deleteCoupon(coupon._id);
      toast.success('Coupon deleted');
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete coupon'));
    }
  };

  const handleVerifyTxn = async (txn) => {
    setSubmitting(true);
    try {
      const res = await subscriptionAdminService.verifyPayUTransaction(txn._id);
      toast.success(res?.message || `Status: ${res?.status}`);
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to verify transaction with PayU'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSyncPending = async () => {
    setSubmitting(true);
    try {
      const res = await subscriptionAdminService.syncPendingPayU();
      toast.success(res?.message || 'Pending transactions synced');
      await loadAll();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to sync pending transactions'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <Crown className="h-6 w-6 text-[#E9A832]" />
            Subscriptions &amp; Plans
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            Manage AI Premium plans, active subscribers, manual access grants &amp; PayU transactions.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={openCreatePlan}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67A1E] px-4 py-2 text-sm font-semibold text-[#1A0B26] hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            New Plan
          </button>
          <button
            type="button"
            onClick={() => loadAll()}
            className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-3.5 py-2 text-sm text-[#FEDB7A] hover:bg-white/10"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Active Subscribers', value: stats.activeSubscriptions, tone: 'text-emerald-300' },
          { label: 'Total Revenue', value: `₹${stats.totalRevenue}`, tone: 'text-[#FEDB7A]' },
          { label: 'PayU Revenue', value: `₹${stats.payuRevenue}`, tone: 'text-amber-300' },
          { label: 'PayU Paid Orders', value: stats.payuSuccessCount, tone: 'text-sky-300' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-[#E9A832]/20 bg-[#231033]/85 p-4"
          >
            <p className="text-xs uppercase tracking-wider text-[#C8B6D8]/70">{kpi.label}</p>
            <p className={`mt-1.5 text-2xl font-bold ${kpi.tone}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'subscribers', label: `Subscribers (${subscriptions.length})` },
          { key: 'plans', label: `Plans (${plans.length})` },
          { key: 'coupons', label: `Coupons (${coupons.length})` },
          { key: 'transactions', label: `PayU Transactions (${transactions.length})` },
          { key: 'grant', label: 'Manual Grant' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              tab === t.key
                ? 'border border-[#E9A832]/50 bg-[#E9A832]/20 text-[#FEDB7A]'
                : 'border border-white/10 bg-white/5 text-[#C8B6D8] hover:bg-white/10'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Subscribers Tab */}
      {tab === 'subscribers' && (
        <div className="rounded-2xl border border-[#E9A832]/20 bg-[#231033]/80 p-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {['all', 'active', 'expired', 'cancelled'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold uppercase ${
                    statusFilter === s
                      ? 'bg-[#E9A832] text-[#1A0B26]'
                      : 'bg-white/5 text-[#C8B6D8] hover:bg-white/10'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={subSearch}
              onChange={(e) => setSubSearch(e.target.value)}
              placeholder="Search name, email, phone or plan..."
              className="w-full sm:w-64 rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-1.5 text-xs text-white placeholder-[#C8B6D8]/50"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase text-[#C8B6D8]/70">
                  <th className="py-2.5 pr-3">Subscriber</th>
                  <th className="py-2.5 pr-3">Plan &amp; Paid</th>
                  <th className="py-2.5 pr-3">Gateway / Payment ID</th>
                  <th className="py-2.5 pr-3">Validity</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {(() => {
                  const q = subSearch.trim().toLowerCase();
                  const filtered = q
                    ? subscriptions.filter((sub) => {
                        const hay = [
                          sub.userId?.name,
                          sub.userId?.email,
                          sub.planId?.name,
                          sub.payuTransactionId?.phone,
                          sub.payuTransactionId?.payuPaymentId,
                          sub.payuTransactionId?.transactionId,
                          sub.paymentId?.razorpayPaymentId,
                        ]
                          .filter(Boolean)
                          .join(' ')
                          .toLowerCase();
                        return hay.includes(q);
                      })
                    : subscriptions;

                  if (filtered.length === 0) {
                    return (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-[#C8B6D8]/70">
                          No subscriptions found.
                        </td>
                      </tr>
                    );
                  }

                  return filtered.map((sub) => {
                    const paidAmt =
                      sub.payuTransactionId?.amount ??
                      sub.paymentId?.amount ??
                      (sub.gateway === 'manual' ? 0 : sub.planId?.amount);
                    const daysLeft =
                      sub.status === 'active'
                        ? Math.max(
                            0,
                            Math.ceil((new Date(sub.endDate) - Date.now()) / (1000 * 60 * 60 * 24))
                          )
                        : 0;
                    return (
                      <tr key={sub._id} className="hover:bg-white/[0.03]">
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-white">{sub.userId?.name || 'User'}</p>
                          <p className="text-xs text-[#C8B6D8]/75">{sub.userId?.email || '—'}</p>
                          {sub.payuTransactionId?.phone && (
                            <p className="text-[11px] text-amber-200/80">
                              📞 {sub.payuTransactionId.phone}
                            </p>
                          )}
                        </td>
                        <td className="py-3 pr-3">
                          <p className="font-semibold text-[#FEDB7A]">
                            {sub.planId?.name || '—'}
                          </p>
                          <p className="text-xs text-white/85">
                            {sub.gateway === 'manual'
                              ? 'Free / Manual Grant'
                              : `Paid: ₹${paidAmt ?? '—'}`}
                            {sub.payuTransactionId?.couponCode && (
                              <span className="ml-1.5 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                {sub.payuTransactionId.couponCode} (-₹{sub.payuTransactionId.discountAmount || 0})
                              </span>
                            )}
                          </p>
                        </td>
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-1.5">
                            <span className="uppercase text-[11px] font-bold text-sky-300">
                              {sub.gateway || 'razorpay'}
                            </span>
                            {sub.payuTransactionId?.environment && (
                              <span className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] uppercase text-amber-200">
                                {sub.payuTransactionId.environment}
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-[10.5px] text-[#C8B6D8]/80">
                            {sub.payuTransactionId?.payuPaymentId ||
                              sub.payuTransactionId?.transactionId ||
                              sub.paymentId?.razorpayPaymentId ||
                              '—'}
                          </p>
                          {sub.payuTransactionId?.paymentMode && (
                            <p className="text-[10px] text-emerald-300/90">
                              Mode: {sub.payuTransactionId.paymentMode}
                            </p>
                          )}
                        </td>
                        <td className="py-3 pr-3 text-xs text-[#C8B6D8]">
                          <p>Start: {formatDate(sub.startDate)}</p>
                          <p>Expiry: {formatDate(sub.endDate)}</p>
                          {sub.status === 'active' && (
                            <p className="text-[10.5px] font-semibold text-emerald-300">
                              {daysLeft} days left
                            </p>
                          )}
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                              sub.status === 'active'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : sub.status === 'cancelled'
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : 'bg-white/10 text-[#C8B6D8]'
                            }`}
                          >
                            {sub.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          {sub.status === 'active' && (
                            <button
                              type="button"
                              onClick={() => handleCancelSub(sub)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/15 px-2.5 py-1 text-xs text-rose-200 hover:bg-rose-500/25"
                            >
                              <Ban className="h-3 w-3" /> Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  });
                })()}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Plans Tab */}
      {tab === 'plans' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-[#E9A832]/30 p-8 text-center text-[#C8B6D8]">
              No plans created yet. Click <strong>New Plan</strong> to create your Monthly / Yearly AI Premium plans.
            </div>
          ) : (
            plans.map((plan) => (
              <div
                key={plan._id}
                className="flex flex-col justify-between rounded-2xl border border-[#E9A832]/25 bg-[#231033]/90 p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded bg-[#E9A832]/20 px-2 py-0.5 text-[10px] font-bold uppercase text-[#FEDB7A]">
                        {plan.code}
                      </span>
                      <h3 className="mt-2 text-lg font-bold text-white">{plan.name}</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTogglePlan(plan)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        plan.isActive
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {plan.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                  <p className="mt-2 text-3xl font-extrabold text-[#FEDB7A]">
                    ₹{plan.amount}
                    <span className="ml-1 text-xs font-normal text-[#C8B6D8]">
                      / {plan.durationDays} days
                    </span>
                  </p>
                  {plan.description && (
                    <p className="mt-2 text-xs text-[#C8B6D8]/80">{plan.description}</p>
                  )}
                  <ul className="mt-3 space-y-1.5 text-xs text-[#E5DBF0]">
                    {(plan.features || []).map((f, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-4 flex gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => openEditPlan(plan)}
                    className="flex-1 rounded-xl border border-[#E9A832]/30 bg-white/5 py-1.5 text-xs font-semibold text-[#FEDB7A] hover:bg-white/10"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeletePlan(plan)}
                    className="rounded-xl border border-rose-400/25 bg-rose-500/15 px-3 py-1.5 text-xs text-rose-200 hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Coupons Tab */}
      {tab === 'coupons' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <form
            onSubmit={handleCreateCoupon}
            className="space-y-3 rounded-2xl border border-[#E9A832]/25 bg-[#231033]/90 p-5"
          >
            <h2 className="text-base font-bold text-[#FEDB7A]">Create Promo Coupon</h2>
            <input
              required
              value={couponForm.code}
              onChange={(e) =>
                setCouponForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))
              }
              placeholder="SHIVRATRI20"
              className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white uppercase"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={couponForm.discountType}
                onChange={(e) =>
                  setCouponForm((p) => ({ ...p, discountType: e.target.value }))
                }
                className="rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              >
                <option value="percent">% Percent</option>
                <option value="flat">₹ Flat</option>
              </select>
              <input
                type="number"
                min="1"
                required
                value={couponForm.discountValue}
                onChange={(e) =>
                  setCouponForm((p) => ({ ...p, discountValue: e.target.value }))
                }
                placeholder="20"
                className="rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                value={couponForm.minAmount}
                onChange={(e) =>
                  setCouponForm((p) => ({ ...p, minAmount: e.target.value }))
                }
                placeholder="Min ₹ (0 = any)"
                className="rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                min="0"
                value={couponForm.usageLimit}
                onChange={(e) =>
                  setCouponForm((p) => ({ ...p, usageLimit: e.target.value }))
                }
                placeholder="Max uses (0 = unlim)"
                className="rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              />
            </div>
            <input
              type="date"
              value={couponForm.expiresAt}
              onChange={(e) =>
                setCouponForm((p) => ({ ...p, expiresAt: e.target.value }))
              }
              className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67A1E] py-2 text-sm font-bold text-[#1A0B26]"
            >
              {submitting ? 'Saving...' : 'Create Coupon'}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-2">
            {coupons.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#E9A832]/30 p-8 text-center text-[#C8B6D8]">
                No coupons created yet. Add codes like <strong>SHIVRATRI20</strong> or <strong>WELCOME50</strong>.
              </div>
            ) : (
              coupons.map((c) => (
                <div
                  key={c._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E9A832]/20 bg-[#231033]/85 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#E9A832]/20 px-2.5 py-0.5 font-mono text-sm font-bold text-[#FEDB7A]">
                        {c.code}
                      </span>
                      <span className="text-sm font-semibold text-white">
                        {c.discountType === 'flat'
                          ? `₹${c.discountValue} OFF`
                          : `${c.discountValue}% OFF`}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#C8B6D8]/80">
                      Used: {c.usedCount || 0}
                      {c.usageLimit > 0 ? ` / ${c.usageLimit}` : ' / ∞'}
                      {c.minAmount > 0 ? ` • Min ₹${c.minAmount}` : ''}
                      {c.expiresAt ? ` • Exp: ${formatDate(c.expiresAt)}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCoupon(c)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        c.isActive
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-rose-500/20 text-rose-300'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCoupon(c)}
                      className="rounded-lg border border-rose-400/25 bg-rose-500/15 p-1.5 text-rose-200 hover:bg-rose-500/25"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* PayU Transactions Tab */}
      {tab === 'transactions' && (
        <div className="space-y-3 rounded-2xl border border-[#E9A832]/20 bg-[#231033]/80 p-4 overflow-x-auto">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#C8B6D8]">
              Agar koi Paytm/UPI payment <strong>pending</strong> atka ho, to <strong>Sync All Pending</strong> dabayein — seedha PayU server se verify hokar PRO unlock ho jayega!
            </p>
            <button
              type="button"
              disabled={submitting}
              onClick={handleSyncPending}
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67A1E] px-3.5 py-1.5 text-xs font-bold text-[#1A0B26] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${submitting ? 'animate-spin' : ''}`} />
              Sync All Pending
            </button>
          </div>
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase text-[#C8B6D8]/70">
                <th className="py-2.5 pr-3">Txn ID / PayU ID</th>
                <th className="py-2.5 pr-3">User</th>
                <th className="py-2.5 pr-3">Plan / Product</th>
                <th className="py-2.5 pr-3">Amount</th>
                <th className="py-2.5 pr-3">Env</th>
                <th className="py-2.5 pr-3">Mode</th>
                <th className="py-2.5 pr-3">Status</th>
                <th className="py-2.5 pr-3">Date</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-[#C8B6D8]/70">
                    No PayU transactions yet.
                  </td>
                </tr>
              ) : (
                transactions.map((txn) => (
                  <tr key={txn._id} className="hover:bg-white/[0.03]">
                    <td className="py-2.5 pr-3">
                      <p className="font-mono text-xs text-[#FEDB7A]">{txn.transactionId}</p>
                      {txn.payuPaymentId && (
                        <p className="font-mono text-[10px] text-emerald-300">
                          PayU: {txn.payuPaymentId}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 pr-3">
                      <p className="text-white text-xs font-semibold">{txn.name}</p>
                      <p className="text-[11px] text-[#C8B6D8]/70">{txn.email}</p>
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-[#C8B6D8]">
                      {txn.planId?.name || txn.productInfo}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-white">₹{txn.amount}</td>
                    <td className="py-2.5 pr-3 uppercase text-[10px] font-bold text-amber-300">
                      {txn.environment}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-[#C8B6D8]">
                      {txn.paymentMode || '—'}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          txn.status === 'success'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : txn.status === 'failed'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {txn.status}
                      </span>
                      {txn.failureReason && (
                        <p className="mt-0.5 max-w-[160px] truncate text-[10px] text-rose-300" title={txn.failureReason}>
                          {txn.failureReason}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-xs text-[#C8B6D8]">{formatDate(txn.createdAt)}</td>
                    <td className="py-2.5 text-right">
                      {txn.status !== 'success' && (
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleVerifyTxn(txn)}
                          className="rounded-lg border border-[#E9A832]/40 bg-[#E9A832]/15 px-2.5 py-1 text-[11px] font-semibold text-[#FEDB7A] hover:bg-[#E9A832]/25 disabled:opacity-50"
                        >
                          Verify
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Manual Grant Tab */}
      {tab === 'grant' && (
        <form
          onSubmit={handleGrant}
          className="max-w-lg space-y-4 rounded-2xl border border-[#E9A832]/25 bg-[#231033]/90 p-5"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-[#FEDB7A]">
            <Gift className="h-5 w-5" /> Grant Free / Manual Subscription
          </h2>
          <div>
            <label className="mb-1 block text-xs text-[#C8B6D8]">User Email</label>
            <input
              type="email"
              required
              value={grantForm.email}
              onChange={(e) => setGrantForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="devotee@example.com"
              className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#C8B6D8]">Select Plan</label>
            <select
              required
              value={grantForm.planId}
              onChange={(e) => setGrantForm((p) => ({ ...p, planId: e.target.value }))}
              className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
            >
              <option value="">Choose plan...</option>
              {plans.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} — ₹{p.amount} ({p.durationDays} days)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#C8B6D8]">
              Custom Days (optional)
            </label>
            <input
              type="number"
              min="1"
              value={grantForm.durationDays}
              onChange={(e) => setGrantForm((p) => ({ ...p, durationDays: e.target.value }))}
              placeholder="Leave empty to use plan duration"
              className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67A1E] px-5 py-2.5 text-sm font-bold text-[#1A0B26] disabled:opacity-60"
          >
            <CreditCard className="h-4 w-4" />
            {submitting ? 'Granting...' : 'Activate Subscription'}
          </button>
        </form>
      )}

      {/* Plan Modal */}
      {showPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSavePlan}
            className="w-full max-w-lg space-y-3 rounded-2xl border border-[#E9A832]/35 bg-[#231033] p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#FEDB7A]">
                {editingPlanId ? 'Edit Plan' : 'Create Subscription Plan'}
              </h2>
              <button
                type="button"
                onClick={() => setShowPlanModal(false)}
                className="rounded-lg p-1 text-[#C8B6D8] hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[#C8B6D8]">Plan Name</label>
                <input
                  required
                  value={planForm.name}
                  onChange={(e) => setPlanForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Monthly AI Premium"
                  className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#C8B6D8]">Code</label>
                <input
                  required
                  disabled={Boolean(editingPlanId)}
                  value={planForm.code}
                  onChange={(e) =>
                    setPlanForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))
                  }
                  placeholder="MONTHLY"
                  className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white disabled:opacity-60"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-[#C8B6D8]">Amount (₹)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={planForm.amount}
                  onChange={(e) => setPlanForm((p) => ({ ...p, amount: e.target.value }))}
                  className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#C8B6D8]">Duration (Days)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={planForm.durationDays}
                  onChange={(e) =>
                    setPlanForm((p) => ({ ...p, durationDays: e.target.value }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C8B6D8]">Description</label>
              <input
                value={planForm.description}
                onChange={(e) => setPlanForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="Unlock all AI Bhakti tools"
                className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#C8B6D8]">
                Features (one per line)
              </label>
              <textarea
                rows={4}
                value={planForm.features}
                onChange={(e) => setPlanForm((p) => ({ ...p, features: e.target.value }))}
                className="w-full rounded-xl border border-white/15 bg-[#1A0B26] px-3 py-2 text-sm text-white"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-white">
              <input
                type="checkbox"
                checked={planForm.isActive}
                onChange={(e) => setPlanForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
              Plan is active (visible in Flutter app)
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPlanModal(false)}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm text-[#C8B6D8]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67A1E] px-5 py-2 text-sm font-bold text-[#1A0B26]"
              >
                {submitting ? 'Saving...' : 'Save Plan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default SubscriptionsAdminPage;
