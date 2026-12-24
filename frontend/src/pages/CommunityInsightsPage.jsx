import React, { useEffect, useState } from 'react';
import { Flame, Globe, RefreshCw, Sun } from 'lucide-react';
import { insightsService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const CommunityInsightsPage = () => {
  const { toast } = useToast();
  const [globalJaap, setGlobalJaap] = useState(null);
  const [choghadiya, setChoghadiya] = useState(null);
  const [muhurats, setMuhurats] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [gj, ch, mh] = await Promise.all([
        insightsService.getGlobalJaap(),
        insightsService.getChoghadiya(),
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
    loadAll();
  }, []);

  const progressPct = globalJaap
    ? Math.min(100, Math.round((globalJaap.totalCount / globalJaap.targetCount) * 100))
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <Globe className="h-6 w-6 text-[#E9A832]" />
            Global Jaap &amp; Panchang Live
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            Monitor the community Ram Naam counter, Choghadiya slots, and Muhurats.
          </p>
        </div>
        <button
          type="button"
          onClick={loadAll}
          className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-4 py-2 text-sm text-[#FEDB7A]"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-[#C8B6D8]">Loading live insights...</p>
      ) : (
        <>
          {globalJaap && (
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
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-[#230E34] p-5">
              <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-[#FEDB7A]">
                <Sun className="h-4 w-4 text-[#E9A832]" /> Today&apos;s Choghadiya ({choghadiya?.city})
              </h2>
              <div className="space-y-2">
                {(choghadiya?.slots || []).map((s, idx) => (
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
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#230E34] p-5">
              <h2 className="mb-3 text-base font-bold text-[#FEDB7A]">Upcoming Shubh Muhurats</h2>
              <div className="space-y-2.5">
                {muhurats.map((m, idx) => (
                  <div key={idx} className="rounded-xl bg-white/5 px-4 py-3">
                    <p className="font-semibold text-white">{m.category}</p>
                    <p className="mt-0.5 text-xs text-[#E9A832]">
                      {(m.dates || []).join(' • ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CommunityInsightsPage;
