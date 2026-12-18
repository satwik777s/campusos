import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  ShieldAlert,
  Megaphone,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { fetchCurrentUser, removeToken } from '../api/authApi';
import { deleteNotice, fetchNotices } from '../api/noticeApi';
import { isCRorAdmin } from '../utils/roleUtils';
import Navbar from '../components/Navbar';
import NoticeCard from '../components/NoticeCard';
import PostNoticeModal from '../components/PostNoticeModal';

const FILTER_TABS = [
  'All',
  'Placement',
  'Exam',
  'Scam Alert',
  'Event',
  'General',
];

/**
 * Verified Campus Alerts & Notices feed with category filters and role-gated posting.
 */
function Notices() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [notices, setNotices] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profile, noticeList] = await Promise.all([
          fetchCurrentUser(),
          fetchNotices(),
        ]);
        setUser(profile);
        setNotices(noticeList);
      } catch (err) {
        if (err.response?.status === 401) {
          removeToken();
          navigate('/login', { replace: true });
          return;
        }
        setError(
          err.response?.data?.message || 'Unable to load campus notices.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  const canPost = isCRorAdmin(user);

  const handleKarmaUpdated = (updatedKarma) => {
    if (typeof updatedKarma === 'number') {
      setUser((prev) => (prev ? { ...prev, karmaPoints: updatedKarma } : prev));
    }
  };

  const handleNoticeCreated = (newNotice, updatedKarma) => {
    setNotices((prev) => [newNotice, ...prev]);
    handleKarmaUpdated(updatedKarma);
  };

  const handleDelete = async (noticeId) => {
    setDeletingId(noticeId);
    try {
      await deleteNotice(noticeId);
      setNotices((prev) => prev.filter((item) => item._id !== noticeId));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete notice.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredNotices =
    activeCategory === 'All'
      ? notices
      : notices.filter((notice) => notice.category === activeCategory);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar karmaPoints={user?.karmaPoints} />

      <main className="mx-auto max-w-5xl px-6 py-10">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
              Verified Feed
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Campus Alerts &amp; Notices
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Authentic updates from verified Class Representatives and Admins.
            </p>
          </div>

          {canPost && (
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              <PlusCircle className="h-4 w-4" />
              Post Official Notice
            </button>
          )}
        </div>

        {/* Info note for normal student accounts */}
        {user && !canPost && (
          <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-xs text-slate-300">
            <ShieldAlert className="h-4 w-4 shrink-0 text-indigo-400" />
            <span>
              Official alerts are read-only for students. Only verified CRs or
              Admins/Faculty can publish notices to keep campus updates
              authentic.
            </span>
          </div>
        )}

        {/* Category Filter Tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {FILTER_TABS.map((tab) => {
            const isActive = activeCategory === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveCategory(tab)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Notices List */}
        {loading ? (
          <div className="mt-12 flex items-center justify-center gap-3 text-sm text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
            Loading verified notices...
          </div>
        ) : error ? (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-4 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400" />
            <span>{error}</span>
          </div>
        ) : filteredNotices.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center">
            <Megaphone className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-300">
              No notices found in this category.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Check back later or switch category tabs above.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {filteredNotices.map((notice) => (
              <NoticeCard
                key={notice._id}
                notice={notice}
                currentUser={user}
                onDelete={handleDelete}
                deletingId={deletingId}
                onKarmaUpdated={handleKarmaUpdated}
              />
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <PostNoticeModal
          onClose={() => setShowModal(false)}
          onNoticeCreated={handleNoticeCreated}
        />
      )}
    </div>
  );
}

export default Notices;
