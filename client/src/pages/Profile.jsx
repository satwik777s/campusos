import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Trophy,
  BadgeCheck,
  Shield,
  Mail,
  Hash,
  Calendar,
  BookOpen,
  ThumbsUp,
  Megaphone,
  PackageSearch,
  ExternalLink,
  MapPin,
  Clock,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { removeToken } from '../api/authApi';
import { fetchMyProfile } from '../api/profileApi';
import Navbar from '../components/Navbar';

const ROLE_DISPLAY = {
  cr: {
    label: 'Verified CR',
    style: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    verified: true,
  },
  admin: {
    label: 'Admin',
    style: 'border-indigo-500/30 bg-indigo-500/15 text-indigo-300',
    verified: true,
  },
  student: {
    label: 'Student',
    style: 'border-slate-700 bg-slate-800/80 text-slate-300',
    verified: false,
  },
};

const RESOURCE_TYPE_STYLES = {
  Notes: 'border-indigo-500/30 bg-indigo-500/15 text-indigo-300',
  PPT: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  PYQ: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  'Lab Record': 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  'Cheat Sheet': 'border-violet-500/30 bg-violet-500/15 text-violet-300',
};

const NOTICE_CATEGORY_STYLES = {
  'Scam Alert': 'border-rose-500/30 bg-rose-500/15 text-rose-300',
  Placement: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  Exam: 'border-indigo-500/30 bg-indigo-500/15 text-indigo-300',
  Event: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  General: 'border-slate-600/40 bg-slate-700/40 text-slate-300',
};

const LOST_TYPE_STYLES = {
  Lost: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
  Found: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
};

const LOST_STATUS_STYLES = {
  Open: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  Resolved: 'border-slate-600/50 bg-slate-700/40 text-slate-300',
};

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const getSafeExternalUrl = (url) => {
  if (!url) return '#';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const formatDate = (dateValue) =>
  new Date(dateValue).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

/**
 * Student Profile page displaying personal info, campus rank, stats, and activity tabs.
 */
function Profile() {
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState(null);
  const [activeTab, setActiveTab] = useState('resources');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await fetchMyProfile();
        setProfileData(data);
      } catch (err) {
        if (err.response?.status === 401) {
          removeToken();
          navigate('/login', { replace: true });
          return;
        }
        setError(
          err.response?.data?.message || 'Unable to load your profile.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate]);

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
          Loading your CampusOS profile...
        </div>
      </main>
    );
  }

  const user = profileData?.user;
  const rank = profileData?.rank;
  const stats = profileData?.stats || {};
  const resources = profileData?.resources || [];
  const notices = profileData?.notices || [];
  const lostFound = profileData?.lostFound || [];

  const roleMeta = ROLE_DISPLAY[user?.role] || ROLE_DISPLAY.student;

  const statCards = [
    {
      label: 'Resources Shared',
      value: stats.resourcesCount ?? 0,
      Icon: BookOpen,
      accent: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30',
    },
    {
      label: 'Upvotes Received',
      value: stats.totalUpvotesReceived ?? 0,
      Icon: ThumbsUp,
      accent: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
    },
    {
      label: 'Notices Posted',
      value: stats.noticesCount ?? 0,
      Icon: Megaphone,
      accent: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
    },
    {
      label: 'Lost & Found Posts',
      value: stats.lostFoundCount ?? 0,
      subtext: `${stats.resolvedCount ?? 0} resolved`,
      Icon: PackageSearch,
      accent: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
    },
  ];

  const tabs = [
    { id: 'resources', label: 'My Resources', count: resources.length },
    { id: 'notices', label: 'My Notices', count: notices.length },
    { id: 'lostFound', label: 'My Lost & Found', count: lostFound.length },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar karmaPoints={user?.karmaPoints} />

      <main className="mx-auto max-w-5xl px-6 py-10 space-y-8">
        {error ? (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-4 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400" />
            <span>{error}</span>
          </div>
        ) : (
          user && (
            <>
              {/* Profile Header Card */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-7 shadow-xl">
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-start gap-5">
                    {/* Initials Avatar */}
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-indigo-500/40 bg-gradient-to-br from-indigo-500/30 to-slate-900 text-xl font-extrabold text-indigo-200">
                      {getInitials(user.name)}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl font-bold tracking-tight text-white">
                          {user.name}
                        </h1>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${roleMeta.style}`}
                        >
                          {roleMeta.verified ? (
                            <BadgeCheck className="h-3.5 w-3.5" />
                          ) : (
                            <Shield className="h-3 w-3" />
                          )}
                          {roleMeta.label}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
                        <span className="inline-flex items-center gap-1.5 font-mono text-slate-300">
                          <Hash className="h-3.5 w-3.5 text-slate-500" />
                          {user.rollNumber}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-slate-500" />
                          {user.email}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-slate-500" />
                          Member since {formatDate(user.createdAt)}
                        </span>
                      </div>

                      <div className="mt-3">
                        <span className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/15 px-3 py-0.5 text-xs font-semibold text-indigo-300">
                          {user.branch} &bull; {user.year}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Live Karma & Campus Rank */}
                  <div className="flex flex-wrap gap-3 md:flex-col md:items-end">
                    <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5">
                      <Sparkles className="h-4 w-4 text-amber-400" />
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-amber-300/80">
                          Aura Points
                        </p>
                        <p className="text-xl font-extrabold text-white">
                          {user.karmaPoints}
                        </p>
                      </div>
                    </div>

                    <Link
                      to="/leaderboard"
                      className="flex items-center gap-2.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 transition hover:bg-indigo-500/20"
                    >
                      <Trophy className="h-4 w-4 text-indigo-300" />
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-indigo-300/80">
                          Campus Rank
                        </p>
                        <p className="text-base font-bold text-white">
                          #{rank}
                        </p>
                      </div>
                    </Link>
                  </div>
                </div>
              </section>

              {/* Stats Row */}
              <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {statCards.map((card) => {
                  const Icon = card.Icon;
                  return (
                    <div
                      key={card.label}
                      className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-400">
                          {card.label}
                        </span>
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border ${card.accent}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      <p className="mt-3 text-3xl font-extrabold text-white">
                        {card.value}
                      </p>
                      {card.subtext && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          {card.subtext}
                        </p>
                      )}
                    </div>
                  );
                })}
              </section>

              {/* Activity Tabs */}
              <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
                <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                          isActive
                            ? 'bg-indigo-600 text-white'
                            : 'border border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700 hover:text-white'
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] ${
                            isActive
                              ? 'bg-indigo-500/40 text-white'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab Panels */}
                <div className="mt-5">
                  {activeTab === 'resources' &&
                    (resources.length === 0 ? (
                      <EmptyActivity
                        icon={BookOpen}
                        message="You haven't shared any study materials yet."
                        ctaLabel="Share your first note"
                        to="/resources"
                      />
                    ) : (
                      <div className="space-y-3">
                        {resources.map((item) => {
                          const typeBadge =
                            RESOURCE_TYPE_STYLES[item.resourceType] ||
                            RESOURCE_TYPE_STYLES.Notes;
                          return (
                            <div
                              key={item._id}
                              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                            >
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${typeBadge}`}
                                  >
                                    {item.resourceType}
                                  </span>
                                  <span className="text-xs font-medium text-indigo-400">
                                    {item.subject}
                                  </span>
                                </div>
                                <h3 className="text-sm font-semibold text-white">
                                  {item.title}
                                </h3>
                                <div className="flex items-center gap-4 text-xs text-slate-400">
                                  <span className="inline-flex items-center gap-1">
                                    <ThumbsUp className="h-3 w-3 text-indigo-400" />
                                    {item.upvotes?.length || 0} upvotes
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-slate-500">
                                    <Clock className="h-3 w-3" />
                                    {formatDate(item.createdAt)}
                                  </span>
                                </div>
                              </div>

                              <a
                                href={getSafeExternalUrl(item.link)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
                              >
                                Open Material
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </div>
                          );
                        })}
                      </div>
                    ))}

                  {activeTab === 'notices' &&
                    (notices.length === 0 ? (
                      <EmptyActivity
                        icon={Megaphone}
                        message="You haven't posted any official notices yet."
                        ctaLabel="Go to Campus Notices"
                        to="/notices"
                      />
                    ) : (
                      <div className="space-y-3">
                        {notices.map((notice) => {
                          const catBadge =
                            NOTICE_CATEGORY_STYLES[notice.category] ||
                            NOTICE_CATEGORY_STYLES.General;
                          return (
                            <div
                              key={notice._id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                            >
                              <div className="space-y-1.5">
                                <span
                                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${catBadge}`}
                                >
                                  {notice.category}
                                </span>
                                <h3 className="text-sm font-semibold text-white">
                                  {notice.title}
                                </h3>
                              </div>

                              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                <Clock className="h-3 w-3" />
                                {formatDate(notice.createdAt)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ))}

                  {activeTab === 'lostFound' &&
                    (lostFound.length === 0 ? (
                      <EmptyActivity
                        icon={PackageSearch}
                        message="You haven't reported any lost or found items yet."
                        ctaLabel="Visit Lost & Found Board"
                        to="/lost-found"
                      />
                    ) : (
                      <div className="space-y-3">
                        {lostFound.map((item) => {
                          const typeBadge =
                            LOST_TYPE_STYLES[item.type] ||
                            LOST_TYPE_STYLES.Lost;
                          const statusBadge =
                            LOST_STATUS_STYLES[item.status] ||
                            LOST_STATUS_STYLES.Open;
                          return (
                            <div
                              key={item._id}
                              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/70 p-4"
                            >
                              <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${typeBadge}`}
                                  >
                                    {item.type}
                                  </span>
                                  <span
                                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusBadge}`}
                                  >
                                    {item.status}
                                  </span>
                                </div>
                                <h3 className="text-sm font-semibold text-white">
                                  {item.title}
                                </h3>
                                <p className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                                  <MapPin className="h-3 w-3 text-indigo-400" />
                                  {item.location}
                                </p>
                              </div>

                              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                <Clock className="h-3 w-3" />
                                {formatDate(item.createdAt)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                </div>
              </section>
            </>
          )
        )}
      </main>
    </div>
  );
}

function EmptyActivity({ icon: Icon, message, ctaLabel, to }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-800 bg-slate-950/40 p-8 text-center">
      <Icon className="mx-auto h-7 w-7 text-slate-600" />
      <p className="mt-3 text-sm text-slate-300">{message}</p>
      <Link
        to={to}
        className="mt-4 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}

export default Profile;
