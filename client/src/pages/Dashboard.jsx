import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Trophy,
  Medal,
  BookOpen,
  Megaphone,
  PackageSearch,
  BadgeCheck,
  Plus,
  ArrowRight,
  Clock,
  ThumbsUp,
  ExternalLink,
  MapPin,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { removeToken } from '../api/authApi';
import { fetchMyProfile } from '../api/profileApi';
import { fetchNotices } from '../api/noticeApi';
import { fetchResources, toggleResourceUpvote } from '../api/resourceApi';
import { fetchLostItems } from '../api/lostFoundApi';
import { fetchLeaderboard } from '../api/leaderboardApi';
import { isCRorAdmin } from '../utils/roleUtils';
import Navbar from '../components/Navbar';
import PostNoticeModal from '../components/PostNoticeModal';
import ShareResourceModal from '../components/ShareResourceModal';

const NOTICE_CATEGORY_STYLES = {
  'Scam Alert': 'border-rose-500/30 bg-rose-500/15 text-rose-300',
  Placement: 'border-verified-emerald/30 bg-verified-emerald/15 text-emerald-300',
  Exam: 'border-electric-indigo/30 bg-electric-indigo/15 text-indigo-300',
  Event: 'border-gold-amber/30 bg-gold-amber/15 text-amber-300',
  General: 'border-slate-600/40 bg-slate-700/40 text-slate-300',
};

const RESOURCE_TYPE_STYLES = {
  Notes: 'border-electric-indigo/30 bg-electric-indigo/15 text-indigo-300',
  PPT: 'border-gold-amber/30 bg-gold-amber/15 text-amber-300',
  PYQ: 'border-verified-emerald/30 bg-verified-emerald/15 text-emerald-300',
  'Lab Record': 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  'Cheat Sheet': 'border-violet-500/30 bg-violet-500/15 text-violet-300',
};

const LOST_TYPE_STYLES = {
  Lost: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
  Found: 'border-verified-emerald/30 bg-verified-emerald/15 text-emerald-300',
};

const PODIUM_MEDALS = {
  0: { Icon: Trophy, color: 'text-gold-amber', ring: 'border-gold-amber/40 bg-gold-amber/10' },
  1: { Icon: Medal, color: 'text-slate-300', ring: 'border-slate-400/30 bg-slate-400/10' },
  2: { Icon: Medal, color: 'text-orange-400', ring: 'border-orange-500/30 bg-orange-500/10' },
};

const getSafeExternalUrl = (url) => {
  if (!url) return '#';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const formatShortDate = (dateValue) =>
  new Date(dateValue).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

/**
 * Stitch-styled CampusOS Dashboard uniting live user stats, notices, study materials,
 * top-3 Karma podium preview, and recent Lost & Found posts.
 */
function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [rank, setRank] = useState(null);
  const [stats, setStats] = useState({
    noticesCount: 0,
    resourcesCount: 0,
  });
  const [recentNotices, setRecentNotices] = useState([]);
  const [latestResources, setLatestResources] = useState([]);
  const [topLeaders, setTopLeaders] = useState([]);
  const [recentLostFound, setRecentLostFound] = useState([]);
  const [upvotingId, setUpvotingId] = useState(null);
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [profileData, notices, resources, leaderboardData, lostItems] =
          await Promise.all([
            fetchMyProfile(),
            fetchNotices(),
            fetchResources(),
            fetchLeaderboard(),
            fetchLostItems(),
          ]);

        setUser(profileData.user);
        setRank(profileData.rank);
        setStats(profileData.stats || { noticesCount: 0, resourcesCount: 0 });
        setRecentNotices((notices || []).slice(0, 4));
        setLatestResources((resources || []).slice(0, 4));
        setTopLeaders((leaderboardData?.leaderboard || []).slice(0, 3));
        setRecentLostFound((lostItems || []).slice(0, 4));
      } catch (err) {
        if (err.response?.status === 401) {
          removeToken();
          navigate('/login', { replace: true });
          return;
        }
        setError(
          err.response?.data?.message || 'Unable to load your CampusOS dashboard.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  const currentUserId = user?._id || user?.id;
  const canPostNotice = isCRorAdmin(user);

  const handleToggleUpvote = async (resourceId) => {
    setUpvotingId(resourceId);
    try {
      const data = await toggleResourceUpvote(resourceId);
      setLatestResources((prev) =>
        prev.map((item) => (item._id === resourceId ? data.resource : item))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update upvote.');
    } finally {
      setUpvotingId(null);
    }
  };

  const handleNoticeCreated = (newNotice, updatedKarma) => {
    setRecentNotices((prev) => [newNotice, ...prev].slice(0, 4));
    setStats((prev) => ({
      ...prev,
      noticesCount: (prev.noticesCount || 0) + 1,
    }));
    if (typeof updatedKarma === 'number') {
      setUser((prev) => (prev ? { ...prev, karmaPoints: updatedKarma } : prev));
    }
  };

  const handleResourceCreated = (newResource, updatedKarma) => {
    setLatestResources((prev) => [newResource, ...prev].slice(0, 4));
    setStats((prev) => ({
      ...prev,
      resourcesCount: (prev.resourcesCount || 0) + 1,
    }));
    if (typeof updatedKarma === 'number') {
      setUser((prev) => (prev ? { ...prev, karmaPoints: updatedKarma } : prev));
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-obsidian text-slate-100 flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-electric-indigo" />
          Loading your CampusOS dashboard...
        </div>
      </main>
    );
  }

  const quickStats = [
    {
      label: 'Total Aura',
      value: user?.karmaPoints ?? 0,
      Icon: Sparkles,
      accent: 'border-gold-amber/30 bg-gold-amber/10 text-gold-amber',
    },
    {
      label: 'Campus Rank',
      value: rank ? `#${rank}` : '—',
      Icon: Trophy,
      accent: 'border-electric-indigo/30 bg-electric-indigo/15 text-electric-indigo',
    },
    {
      label: 'Resources Shared',
      value: stats.resourcesCount ?? 0,
      Icon: BookOpen,
      accent: 'border-verified-emerald/30 bg-verified-emerald/15 text-verified-emerald',
    },
    {
      label: 'Notices Posted',
      value: stats.noticesCount ?? 0,
      Icon: Megaphone,
      accent: 'border-sky-500/30 bg-sky-500/15 text-sky-400',
    },
  ];

  return (
    <div className="min-h-screen bg-obsidian text-slate-100">
      <Navbar karmaPoints={user?.karmaPoints} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        {error ? (
          <div className="flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400" />
            <span>{error}</span>
          </div>
        ) : (
          user && (
            <>
              {/* Welcome Hero Banner */}
              <section className="relative overflow-hidden rounded-2xl border border-border-subtle bg-surface-card/90 p-6 sm:p-8 shadow-2xl backdrop-blur">
                <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-electric-indigo/10 blur-3xl" />

                <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-electric-indigo">
                      Campus Command Center
                    </p>
                    <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                      Welcome back, {user.name}
                    </h1>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {canPostNotice && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-verified-emerald/30 bg-verified-emerald/10 px-3 py-1 text-xs font-semibold text-verified-emerald">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          {user.role === 'admin' ? 'Admin' : 'Verified CR'}
                        </span>
                      )}

                      <span className="inline-flex items-center rounded-full border border-electric-indigo/30 bg-electric-indigo/15 px-3 py-1 text-xs font-semibold text-indigo-300">
                        {user.branch} &bull; {user.year}
                      </span>

                      <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-amber/30 bg-gold-amber/10 px-3 py-1 text-xs font-semibold text-amber-300">
                        <Trophy className="h-3.5 w-3.5 text-gold-amber" />
                        Campus Rank #{rank}
                      </span>
                    </div>
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="flex flex-wrap items-center gap-3">
                    {canPostNotice && (
                      <button
                        type="button"
                        onClick={() => setShowNoticeModal(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated px-4 py-2.5 text-xs font-semibold text-slate-100 transition hover:border-electric-indigo/50 hover:text-white"
                      >
                        <Plus className="h-4 w-4 text-electric-indigo" />
                        Post Notice
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowResourceModal(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-electric-indigo px-4 py-2.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] transition hover:bg-indigo-500"
                    >
                      <Plus className="h-4 w-4" />
                      Share Note
                    </button>
                  </div>
                </div>
              </section>

              {/* 4-Column Quick Stats Row */}
              <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {quickStats.map((stat) => {
                  const Icon = stat.Icon;
                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-border-subtle bg-surface-card/90 p-5 shadow-lg backdrop-blur"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-400">
                          {stat.label}
                        </span>
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-xl border ${stat.accent}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      <p className="mt-3 text-3xl font-extrabold tracking-tight text-white">
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
              </section>

              {/* Main 2-Column Grid */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Left Column (8 cols): Notices + Study Materials */}
                <div className="space-y-6 lg:col-span-8">
                  {/* Recent Official Notices */}
                  <section className="rounded-2xl border border-border-subtle bg-surface-card/90 p-6 shadow-xl backdrop-blur">
                    <div className="flex items-center justify-between border-b border-border-subtle pb-4">
                      <div className="flex items-center gap-2.5">
                        <Megaphone className="h-4 w-4 text-electric-indigo" />
                        <h2 className="text-base font-semibold text-white">
                          Recent Official Notices
                        </h2>
                      </div>
                      <Link
                        to="/notices"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                      >
                        View all
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {recentNotices.length === 0 ? (
                      <p className="py-8 text-center text-xs text-slate-400">
                        No official notices posted yet.
                      </p>
                    ) : (
                      <div className="mt-4 divide-y divide-border-subtle">
                        {recentNotices.map((notice) => {
                          const catStyle =
                            NOTICE_CATEGORY_STYLES[notice.category] ||
                            NOTICE_CATEGORY_STYLES.General;
                          const author = notice.postedBy;
                          return (
                            <div
                              key={notice._id}
                              className="py-3.5 first:pt-1 last:pb-1"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${catStyle}`}
                                  >
                                    {notice.category}
                                  </span>
                                  {notice.isVerified && (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-verified-emerald">
                                      <BadgeCheck className="h-3.5 w-3.5" />
                                      {author?.role === 'admin'
                                        ? 'Admin'
                                        : 'Verified CR'}
                                    </span>
                                  )}
                                </div>
                                <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                                  <Clock className="h-3 w-3" />
                                  {formatShortDate(notice.createdAt)}
                                </span>
                              </div>

                              <h3 className="mt-2 text-sm font-semibold text-white">
                                {notice.title}
                              </h3>
                              <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                                {notice.content}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>

                  {/* Latest Study Materials */}
                  <section className="rounded-2xl border border-border-subtle bg-surface-card/90 p-6 shadow-xl backdrop-blur">
                    <div className="flex items-center justify-between border-b border-border-subtle pb-4">
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="h-4 w-4 text-verified-emerald" />
                        <h2 className="text-base font-semibold text-white">
                          Latest Study Materials
                        </h2>
                      </div>
                      <Link
                        to="/resources"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                      >
                        View all
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {latestResources.length === 0 ? (
                      <p className="py-8 text-center text-xs text-slate-400">
                        No study materials shared yet. Share the first note to
                        earn +5 Aura!
                      </p>
                    ) : (
                      <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {latestResources.map((resource) => {
                          const typeStyle =
                            RESOURCE_TYPE_STYLES[resource.resourceType] ||
                            RESOURCE_TYPE_STYLES.Notes;
                          const upvotes = resource.upvotes || [];
                          const isUpvoted = Boolean(
                            currentUserId &&
                              upvotes.some(
                                (id) => (id?._id || id) === currentUserId
                              )
                          );

                          return (
                            <article
                              key={resource._id}
                              className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface-elevated/60 p-4 transition hover:border-slate-700"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  <span
                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${typeStyle}`}
                                  >
                                    {resource.resourceType}
                                  </span>
                                  <span className="text-[11px] font-medium text-indigo-400 truncate">
                                    {resource.subject}
                                  </span>
                                </div>

                                <h3 className="mt-2.5 text-sm font-semibold text-white line-clamp-2">
                                  {resource.title}
                                </h3>
                                <p className="mt-1 text-[11px] text-slate-400">
                                  By {resource.uploadedBy?.name || 'Student'}
                                </p>
                              </div>

                              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToggleUpvote(resource._id)
                                  }
                                  disabled={upvotingId === resource._id}
                                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
                                    isUpvoted
                                      ? 'border-electric-indigo/50 bg-electric-indigo/20 text-indigo-300'
                                      : 'border-border-subtle bg-surface-card text-slate-300 hover:border-slate-600 hover:text-white'
                                  }`}
                                >
                                  <ThumbsUp className="h-3.5 w-3.5" />
                                  {upvotes.length}
                                </button>

                                <a
                                  href={getSafeExternalUrl(resource.link)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300"
                                >
                                  Open
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </div>

                {/* Right Column (4 cols): Mini Leaderboard + Recent Lost & Found */}
                <div className="space-y-6 lg:col-span-4">
                  {/* Mini Karma Leaderboard */}
                  <section className="rounded-2xl border border-border-subtle bg-surface-card/90 p-6 shadow-xl backdrop-blur">
                    <div className="flex items-center justify-between border-b border-border-subtle pb-4">
                      <div className="flex items-center gap-2">
                        <Trophy className="h-4 w-4 text-gold-amber" />
                        <h2 className="text-base font-semibold text-white">
                          Mini Aura Leaderboard
                        </h2>
                      </div>
                    </div>

                    {topLeaders.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-400">
                        No leaderboard data yet.
                      </p>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {topLeaders.map((student, index) => {
                          const medal = PODIUM_MEDALS[index] || PODIUM_MEDALS[2];
                          const MedalIcon = medal.Icon;
                          const isSelf =
                            currentUserId && student._id === currentUserId;

                          return (
                            <div
                              key={student._id}
                              className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
                                isSelf
                                  ? 'border-electric-indigo/50 bg-electric-indigo/10'
                                  : 'border-border-subtle bg-surface-elevated/50'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div
                                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${medal.ring}`}
                                >
                                  <MedalIcon
                                    className={`h-4 w-4 ${medal.color}`}
                                  />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-semibold text-white">
                                    {student.name}
                                    {isSelf && (
                                      <span className="ml-1.5 text-[10px] text-indigo-300">
                                        (You)
                                      </span>
                                    )}
                                  </p>
                                  <p className="truncate text-[11px] text-slate-400">
                                    {student.branch} &bull; {student.year}
                                  </p>
                                </div>
                              </div>

                              <span className="shrink-0 text-xs font-bold text-amber-300">
                                {student.karmaPoints} pts
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <Link
                      to="/leaderboard"
                      className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-border-subtle bg-surface-elevated/70 py-2 text-xs font-semibold text-indigo-300 transition hover:border-electric-indigo/40 hover:text-white"
                    >
                      View full leaderboard
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </section>

                  {/* Recent Lost & Found */}
                  <section className="rounded-2xl border border-border-subtle bg-surface-card/90 p-6 shadow-xl backdrop-blur">
                    <div className="flex items-center justify-between border-b border-border-subtle pb-4">
                      <div className="flex items-center gap-2">
                        <PackageSearch className="h-4 w-4 text-sky-400" />
                        <h2 className="text-base font-semibold text-white">
                          Recent Lost &amp; Found
                        </h2>
                      </div>
                      <Link
                        to="/lost-found"
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                      >
                        View all
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {recentLostFound.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-400">
                        No Lost &amp; Found reports yet.
                      </p>
                    ) : (
                      <div className="mt-4 space-y-3">
                        {recentLostFound.map((item) => {
                          const typeStyle =
                            LOST_TYPE_STYLES[item.type] ||
                            LOST_TYPE_STYLES.Lost;
                          return (
                            <div
                              key={item._id}
                              className="rounded-xl border border-border-subtle bg-surface-elevated/50 p-3.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${typeStyle}`}
                                >
                                  {item.type}
                                </span>
                                <span className="text-[10px] font-medium text-slate-400">
                                  {item.status}
                                </span>
                              </div>
                              <h3 className="mt-2 text-xs font-semibold text-white">
                                {item.title}
                              </h3>
                              <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-400">
                                <MapPin className="h-3 w-3 text-indigo-400" />
                                {item.location}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                </div>
              </div>
            </>
          )
        )}
      </main>

      {canPostNotice && showNoticeModal && (
        <PostNoticeModal
          onClose={() => setShowNoticeModal(false)}
          onNoticeCreated={handleNoticeCreated}
        />
      )}

      {showResourceModal && (
        <ShareResourceModal
          user={user}
          onClose={() => setShowResourceModal(false)}
          onResourceCreated={handleResourceCreated}
        />
      )}
    </div>
  );
}

export default Dashboard;
