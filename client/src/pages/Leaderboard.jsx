import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trophy,
  Medal,
  Sparkles,
  BadgeCheck,
  HelpCircle,
  Loader2,
  AlertCircle,
  Award,
} from 'lucide-react';
import { fetchCurrentUser, removeToken } from '../api/authApi';
import { fetchLeaderboard } from '../api/leaderboardApi';
import Navbar from '../components/Navbar';

const BRANCH_OPTIONS = ['All', 'CSE', 'ECE', 'EEE', 'MECH', 'CIVIL'];
const YEAR_OPTIONS = [
  'All',
  '1-1',
  '1-2',
  '2-1',
  '2-2',
  '3-1',
  '3-2',
  '4-1',
  '4-2',
];

const KARMA_RULES = [
  { label: 'Register', points: '+10' },
  { label: 'Post Notice', points: '+5' },
  { label: 'Share Resource', points: '+5' },
  { label: 'Upvote Received', points: '+2' },
  { label: 'Report Found Item', points: '+3' },
  { label: 'Item Resolved', points: '+5' },
];

const PODIUM_CONFIG = {
  1: {
    label: '#1 Gold',
    border: 'border-amber-400/50 bg-gradient-to-b from-amber-500/20 via-slate-900/80 to-slate-900 shadow-amber-500/10',
    badge: 'border-amber-400/40 bg-amber-500/20 text-amber-300',
    iconColor: 'text-amber-400',
    orderClass: 'order-1 md:order-2 md:-translate-y-2',
    Icon: Trophy,
  },
  2: {
    label: '#2 Silver',
    border: 'border-slate-400/40 bg-gradient-to-b from-slate-400/15 via-slate-900/80 to-slate-900',
    badge: 'border-slate-400/40 bg-slate-400/15 text-slate-200',
    iconColor: 'text-slate-300',
    orderClass: 'order-2 md:order-1',
    Icon: Medal,
  },
  3: {
    label: '#3 Bronze',
    border: 'border-orange-500/40 bg-gradient-to-b from-orange-500/15 via-slate-900/80 to-slate-900',
    badge: 'border-orange-500/40 bg-orange-500/15 text-orange-300',
    iconColor: 'text-orange-400',
    orderClass: 'order-3',
    Icon: Medal,
  },
};

const ROLE_BADGES = {
  cr: 'Verified CR',
  admin: 'Admin',
};

function RoleBadge({ role }) {
  const label = ROLE_BADGES[role];
  if (!label) return null;

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
      <BadgeCheck className="h-3 w-3 text-emerald-400" />
      {label}
    </span>
  );
}

/**
 * CampusOS Karma Leaderboard displaying Top 3 podium, full top-50 rankings,
 * branch/year filters, and the logged-in student's live rank.
 */
function Leaderboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [entries, setEntries] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [myKarma, setMyKarma] = useState(null);
  const [branch, setBranch] = useState('All');
  const [year, setYear] = useState('All');
  const [showKarmaGuide, setShowKarmaGuide] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    const loadLeaderboard = async () => {
      setLoading(true);
      setError('');

      try {
        const params = {};
        if (branch !== 'All') params.branch = branch;
        if (year !== 'All') params.year = year;

        const [profile, data] = await Promise.all([
          user ? Promise.resolve(user) : fetchCurrentUser(),
          fetchLeaderboard(params),
        ]);

        if (ignore) return;
        if (!user) setUser(profile);
        setEntries(data.leaderboard || []);
        setMyRank(data.myRank);
        setMyKarma(data.myKarma);
      } catch (err) {
        if (ignore) return;
        if (err.response?.status === 401) {
          removeToken();
          navigate('/login', { replace: true });
          return;
        }
        setError(
          err.response?.data?.message || 'Unable to load Aura leaderboard.'
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadLeaderboard();
    return () => {
      ignore = true;
    };
  }, [branch, year, navigate]);

  const topThree = entries.slice(0, 3);
  const restOfBoard = entries.slice(3);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar karmaPoints={myKarma ?? user?.karmaPoints} />

      <main className="mx-auto max-w-5xl px-6 py-10 space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
              Community Rankings
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Aura Leaderboard
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Top contributing students across notices, notes, and lost &amp;
              found.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowKarmaGuide((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-3.5 py-2 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
          >
            <HelpCircle className="h-4 w-4 text-amber-400" />
            How to earn Aura?
          </button>
        </div>

        {/* Your Current Rank Summary Banner */}
        <section className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-500/15 via-slate-900/80 to-amber-500/10 p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  Your Current Rank
                </p>
                <p className="mt-0.5 text-2xl font-extrabold text-white">
                  {myRank ? `#${myRank}` : 'Unranked in this filter'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-slate-950/70 px-5 py-3">
              <Sparkles className="h-5 w-5 text-amber-400" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Total Aura
                </p>
                <p className="text-xl font-bold text-amber-300">
                  {myKarma ?? user?.karmaPoints ?? 0} pts
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How to earn Karma Info Card */}
        {showKarmaGuide && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              How to earn Aura
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {KARMA_RULES.map((rule) => (
                <div
                  key={rule.label}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2.5"
                >
                  <p className="text-[11px] text-slate-400">{rule.label}</p>
                  <p className="mt-0.5 text-sm font-bold text-emerald-400">
                    {rule.points}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Branch & Year Filters */}
        <section className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400 mr-1">
              Branch:
            </span>
            {BRANCH_OPTIONS.map((option) => {
              const isActive = branch === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setBranch(option)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="year-filter"
              className="text-xs font-medium text-slate-400"
            >
              Year:
            </label>
            <select
              id="year-filter"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="rounded-lg border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              {YEAR_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Leaderboard Content */}
        {loading ? (
          <div className="py-12 flex items-center justify-center gap-3 text-sm text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
            Loading rankings...
          </div>
        ) : error ? (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-4 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400" />
            <span>{error}</span>
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center">
            <Trophy className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-300">
              No students match the selected Branch &amp; Year filter.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Top 3 Podium Cards */}
            <section className="grid gap-4 md:grid-cols-3 md:items-end pt-2">
              {topThree.map((student, index) => {
                const rank = index + 1;
                const style = PODIUM_CONFIG[rank];
                const RankIcon = style.Icon;
                const isSelf = user?.id && student._id === user.id;

                return (
                  <article
                    key={student._id}
                    className={`rounded-2xl border p-6 shadow-xl transition ${style.border} ${style.orderClass} ${
                      isSelf ? 'ring-2 ring-indigo-500/60' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${style.badge}`}
                      >
                        <RankIcon className={`h-3.5 w-3.5 ${style.iconColor}`} />
                        {style.label}
                      </span>

                      {isSelf && (
                        <span className="rounded-full border border-indigo-400/40 bg-indigo-500/20 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-200">
                          You
                        </span>
                      )}
                    </div>

                    <h2 className="mt-4 text-lg font-bold text-white truncate">
                      {student.name}
                    </h2>
                    <p className="text-xs font-mono text-slate-400">
                      {student.rollNumber}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
                        {student.branch} &bull; {student.year}
                      </span>
                      <RoleBadge role={student.role} />
                    </div>

                    <div className="mt-5 flex items-baseline gap-1.5 border-t border-slate-800/80 pt-4">
                      <Sparkles className="h-4 w-4 text-amber-400 self-center" />
                      <span className="text-3xl font-extrabold text-white">
                        {student.karmaPoints}
                      </span>
                      <span className="text-xs text-slate-400">Aura</span>
                    </div>
                  </article>
                );
              })}
            </section>

            {/* Rank #4 Onwards */}
            {restOfBoard.length > 0 && (
              <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-800 bg-slate-900/90 text-[11px] uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="px-5 py-3.5">Rank</th>
                        <th className="px-5 py-3.5">Student</th>
                        <th className="px-5 py-3.5">Roll No.</th>
                        <th className="px-5 py-3.5">Branch / Year</th>
                        <th className="px-5 py-3.5 text-right">Aura</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {restOfBoard.map((student, index) => {
                        const rank = index + 4;
                        const isSelf = user?.id && student._id === user.id;

                        return (
                          <tr
                            key={student._id}
                            className={`transition ${
                              isSelf
                                ? 'bg-indigo-500/15 ring-1 ring-inset ring-indigo-500/50'
                                : 'hover:bg-slate-800/40'
                            }`}
                          >
                            <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-300">
                              #{rank}
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-white">
                                  {student.name}
                                </span>
                                {isSelf && (
                                  <span className="rounded-full border border-indigo-400/40 bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase text-indigo-200">
                                    You
                                  </span>
                                )}
                                <RoleBadge role={student.role} />
                              </div>
                            </td>
                            <td className="px-5 py-3.5 font-mono text-xs text-slate-400">
                              {student.rollNumber}
                            </td>
                            <td className="px-5 py-3.5 text-xs text-slate-300">
                              {student.branch} &bull; {student.year}
                            </td>
                            <td className="px-5 py-3.5 text-right font-bold text-amber-300">
                              {student.karmaPoints}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default Leaderboard;
