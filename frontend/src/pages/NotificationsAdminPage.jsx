import React, { useEffect, useState } from 'react';
import { BellRing, CheckCircle2, Clock, RefreshCw, Send, Trash2, AlertCircle } from 'lucide-react';
import { notificationService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const TEMPLATES = [
  {
    label: 'सुबह श्लोक व चौघड़िया',
    title: '🙏 शुभ प्रभात • आज का गीता श्लोक व चौघड़िया',
    body: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। आज के शुभ चौघड़िया व पंचांग देखने के लिए ऐप खोलें।',
    topic: 'morning_shloka',
    category: 'shloka',
  },
  {
    label: 'संध्या आरती समय',
    title: '🪔 संध्या आरती का पावन समय',
    body: 'दीपक प्रज्वलित करें और लाइव आरती, चालीसा व 108 राम नाम जाप करें।',
    topic: 'evening_aarti',
    category: 'aarti',
  },
  {
    label: 'एकादशी / प्रदोष अलर्ट',
    title: '🚩 कल पावन एकादशी व्रत है',
    body: 'व्रत कथा, पूजा विधि और आवश्यक सामग्री की सूची अभी देखें।',
    topic: 'festival_alerts',
    category: 'ekadashi',
  },
  {
    label: 'त्यौहार शुभकामना',
    title: '🌺 पावन पर्व की हार्दिक शुभकामनाएँ',
    body: 'Divine Bhakti परिवार की ओर से आपको व आपके परिवार को मंगलमय शुभकामनाएँ! नए पोस्टर व स्टेटस शेयर करें।',
    topic: 'all_devotees',
    category: 'festival',
  },
];

const INITIAL_FORM = {
  title: '',
  body: '',
  topic: 'all_devotees',
  category: 'general',
};

const NotificationsAdminPage = () => {
  const { toast } = useToast();
  const [history, setHistory] = useState([]);
  const [firebaseConfigured, setFirebaseConfigured] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const res = await notificationService.getAll();
      setHistory(res.notifications);
      setFirebaseConfigured(res.firebaseConfigured);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load notification history'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      toast.error('Title and message body are required');
      return;
    }
    setSending(true);
    try {
      const res = await notificationService.send({
        title: form.title.trim(),
        body: form.body.trim(),
        topic: form.topic,
        category: form.category,
      });
      toast.success(res?.message || 'Push notification processed!');
      setForm(INITIAL_FORM);
      await loadHistory();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not send notification'));
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.remove(id);
      setHistory((prev) => prev.filter((n) => n._id !== id));
      toast.success('Notification record deleted');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <BellRing className="h-6 w-6 text-[#E9A832]" />
            Daily Push Notifications (FCM)
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            Broadcast morning shlokas, evening aarti reminders, Ekadashi &amp; festival alerts to all devotees.
          </p>
        </div>
        <button
          type="button"
          onClick={loadHistory}
          className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-4 py-2 text-sm text-[#FEDB7A] hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* Firebase Status Banner */}
      <div
        className={`flex items-start gap-3 rounded-2xl border p-4 text-xs ${
          firebaseConfigured
            ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200'
            : 'border-amber-400/35 bg-amber-500/10 text-amber-100'
        }`}
      >
        {firebaseConfigured ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
        ) : (
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
        )}
        <div>
          {firebaseConfigured ? (
            <p className="font-semibold">Firebase Admin FCM is LIVE — broadcasts deliver directly to devotees’ phones!</p>
          ) : (
            <p>
              <strong className="font-semibold">Firebase Admin credentials not set yet:</strong> Broadcasts save in history cleanly. To deliver real push notifications, add <code className="rounded bg-black/30 px-1.5 py-0.5">FIREBASE_SERVICE_ACCOUNT_JSON</code> in Hostinger Environment Variables / local <code className="rounded bg-black/30 px-1.5 py-0.5">.env</code>.
            </p>
          )}
        </div>
      </div>

      {/* Quick Templates */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#C8B6D8]/75">
          1-Click Quick Templates
        </p>
        <div className="flex flex-wrap gap-2">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() =>
                setForm({
                  title: tpl.title,
                  body: tpl.body,
                  topic: tpl.topic,
                  category: tpl.category,
                })
              }
              className="rounded-xl border border-[#E9A832]/30 bg-[#230E34] px-3.5 py-2 text-xs font-semibold text-[#FEDB7A] hover:border-[#E9A832] hover:bg-[#311646]"
            >
              {tpl.label}
            </button>
          ))}
        </div>
      </div>

      {/* Broadcast Form */}
      <form
        onSubmit={handleSend}
        className="grid gap-4 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-5 md:grid-cols-2"
      >
        <input
          type="text"
          placeholder="Notification Title (e.g. 🙏 शुभ प्रभात • आज का श्लोक)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none md:col-span-2"
        />
        <select
          value={form.topic}
          onChange={(e) => setForm({ ...form, topic: e.target.value })}
          className="rounded-xl border border-white/10 bg-[#1B0B28] px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        >
          <option value="all_devotees">All Devotees (all_devotees)</option>
          <option value="morning_shloka">Morning Shloka &amp; Choghadiya</option>
          <option value="evening_aarti">Evening Aarti Alerts</option>
          <option value="festival_alerts">Ekadashi / Pradosh / Festival Alerts</option>
        </select>
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="rounded-xl border border-white/10 bg-[#1B0B28] px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        >
          <option value="general">General</option>
          <option value="shloka">Shloka &amp; Choghadiya</option>
          <option value="aarti">Sandhya Aarti</option>
          <option value="ekadashi">Ekadashi / Pradosh</option>
          <option value="festival">Festival Alert</option>
        </select>
        <textarea
          rows={3}
          placeholder="Notification message body..."
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none md:col-span-2"
        />
        <div className="flex justify-end md:col-span-2">
          <button
            type="submit"
            disabled={sending}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-5 py-2.5 text-sm font-semibold text-[#1A0B26] disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {sending ? 'Sending...' : 'Send Push Broadcast'}
          </button>
        </div>
      </form>

      {/* Sent History */}
      {loading ? (
        <p className="text-sm text-[#C8B6D8]">Loading broadcast history...</p>
      ) : history.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#230E34]/60 p-8 text-center text-sm text-[#C8B6D8]">
          No push notifications sent yet. Use a quick template or compose one above!
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        item.status === 'sent'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : item.status === 'failed'
                            ? 'bg-rose-500/20 text-rose-300'
                            : 'bg-amber-500/20 text-amber-200'
                      }`}
                    >
                      {item.status === 'saved_no_firebase' ? 'Saved (No FCM Key)' : item.status}
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] text-[#FEDB7A]">
                      {item.topic}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-[#C8B6D8]/70">
                      <Clock className="h-3 w-3" />
                      {new Date(item.createdAt).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-semibold text-white">{item.title}</h3>
                  <p className="mt-1 text-xs text-white/80">{item.body}</p>
                  {item.error && (
                    <p className="mt-1 text-[11px] text-rose-300">Error: {item.error}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsAdminPage;
