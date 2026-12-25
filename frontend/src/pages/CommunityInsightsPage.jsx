import React, { useEffect, useState } from 'react';
import { Flame, Globe, RefreshCw, Sparkles, Sun } from 'lucide-react';
import { insightsService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const CITIES = ['दिल्ली', 'मुंबई', 'जयपुर', 'लखनऊ', 'वाराणसी', 'इंदौर'];

const CommunityInsightsPage = () => {
  const { toast } = useToast();
  const [globalJaap, setGlobalJaap] = useState(null);
  const [choghadiya, setChoghadiya] = useState(null);
  const [muhurats, setMuhurats] = useState([]);
  const [city, setCity] = useState('दिल्ली');
  const [loading, setLoading] = useState(true);

  const [kundliName, setKundliName] = useState('भक्त');
  const [kundliDob, setKundliDob] = useState('1998-05-14');
  const [kundliResult, setKundliResult] = useState(null);

  const loadAll = async (selectedCity = city) => {
    setLoading(true);
    try {
      const [gj, ch, mh] = await Promise.all([
        insightsService.getGlobalJaap(),
        insightsService.getChoghadiya(selectedCity),
        insightsService.getMuhurats(),
      ]);
      setGlobalJaap(gj);
      setChoghadiya(ch);
      setMuhurats(mh);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load live insights'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll(city);
  }, [city]);

  const handleCalculateKundli = async (e) => {
    e.preventDefault();
    try {
      const res = await insightsService.calculateKundli({
        name: kundliName.trim() || 'भक्त',
        dob: kundliDob,
      });
      setKundliResult(res?.kundli || null);
      toast.success('Kundli calculated via backend API!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Kundli calculation failed'));
    }
  };

  const progressPct = globalJaap
    ? Math.min(100, Math.round((globalJaap.totalCount / globalJaap.targetCount) * 100))
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <Globe className="h-6 w-6 text-[#E9A832]" />
            Global Jaap, Panchang &amp; Kundli
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            Monitor the community Ram Naam counter, Choghadiya slots, Muhurats, and test Kundli API.
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadAll(city)}
          className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-4 py-2 text-sm text-[#FEDB7A]"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-[#C8B6D8]">Loading live insights...</p>
      ) : (
        <>
          {globalJaap ? (
            <div className="rounded-2xl border border-[#E9A832]/30 bg-gradient-to-br from-[#3E1858] to-[#1F0C2E] p-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F6A23B]">
                <Flame className="h-4 w-4" /> सामूहिक राम नाम महा-संकल्प
              </div>
              <p className="mt-2 text-3xl font-extrabold text-[#FEDB7A]">
                {Number(globalJaap.totalCount).toLocaleString('en-IN')}{' '}
                <span className="text-base font-medium text-[#C8B6D8]">
                  / {Number(globalJaap.targetCount).toLocaleString('en-IN')}
                </span>
              </p>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#E9A832] to-[#F67C2B]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-[#C8B6D8]">
                {progressPct}% complete • {Number(globalJaap.contributorsCount).toLocaleString('en-IN')} devotees contributing
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/60 p-5 text-sm text-[#C8B6D8]">
              Global Jaap counter is unavailable until the updated backend is deployed on Hostinger.
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#230E34] p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#FEDB7A]">
                  <Sun className="h-4 w-4 text-[#E9A832]" /> Choghadiya ({choghadiya?.city || city})
                </h2>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#1B0B28] px-2.5 py-1 text-xs text-white"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                {(choghadiya?.slots || []).length === 0 ? (
                  <p className="rounded-xl bg-white/5 px-3.5 py-4 text-center text-xs text-[#C8B6D8]">
                    Choghadiya slots unavailable (check backend deployment).
                  </p>
                ) : (
                  (choghadiya?.slots || []).map((s, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm ${
                        s.isActive
                          ? 'border border-[#E9A832] bg-[#E9A832]/15 text-[#FEDB7A]'
                          : 'bg-white/5 text-white/85'
                      }`}
                    >
                      <span>{s.name}</span>
                      <span className="text-xs text-[#C8B6D8]">{s.slot}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-white/10 bg-[#230E34] p-5">
                <h2 className="mb-3 text-base font-bold text-[#FEDB7A]">Upcoming Shubh Muhurats</h2>
                <div className="space-y-2.5">
                  {muhurats.length === 0 ? (
                    <p className="rounded-xl bg-white/5 px-4 py-4 text-center text-xs text-[#C8B6D8]">
                      Shubh Muhurats unavailable (check backend deployment).
                    </p>
                  ) : (
                    muhurats.map((m, idx) => (
                      <div key={idx} className="rounded-xl bg-white/5 px-4 py-3">
                        <p className="font-semibold text-white">{m.category}</p>
                        <p className="mt-0.5 text-xs text-[#E9A832]">
                          {(m.dates || []).join(' • ')}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <form onSubmit={handleCalculateKundli} className="space-y-3 rounded-2xl border border-[#E9A832]/25 bg-[#230E34] p-5">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#FEDB7A]">
                  <Sparkles className="h-4 w-4 text-[#E9A832]" /> Kundli API Tester
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={kundliName}
                    onChange={(e) => setKundliName(e.target.value)}
                    placeholder="Name"
                    className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-white"
                  />
                  <input
                    type="date"
                    value={kundliDob}
                    onChange={(e) => setKundliDob(e.target.value)}
                    className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-4 py-2 text-xs font-semibold text-[#1A0B26]"
                >
                  Calculate Rashi (POST /panchang/kundli)
                </button>
                {kundliResult && (
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-xs text-white">
                    <p className="font-bold text-[#FEDB7A]">{kundliResult.rashi}</p>
                    <p className="mt-1">ग्रह: {kundliResult.planet} • रंग: {kundliResult.color} • अंक: {kundliResult.number} • दिन: {kundliResult.day}</p>
                    <p className="mt-1 text-emerald-200">{kundliResult.mantra}</p>
                  </div>
                )}
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CommunityInsightsPage;
