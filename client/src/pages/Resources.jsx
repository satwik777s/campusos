import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  BookOpen,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { fetchCurrentUser, removeToken } from '../api/authApi';
import {
  deleteResource,
  fetchResources,
  toggleResourceUpvote,
} from '../api/resourceApi';
import Navbar from '../components/Navbar';
import ResourceCard from '../components/ResourceCard';
import ShareResourceModal from '../components/ShareResourceModal';

const TYPE_FILTERS = [
  'All',
  'Notes',
  'PPT',
  'PYQ',
  'Lab Record',
  'Cheat Sheet',
];

/**
 * Notes & Study Materials Hub featuring type filters, search, upvotes, and Karma rewards.
 */
function Resources() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [resources, setResources] = useState([]);
  const [activeType, setActiveType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [upvotingId, setUpvotingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profile, resourceList] = await Promise.all([
          fetchCurrentUser(),
          fetchResources(),
        ]);
        setUser(profile);
        setResources(resourceList);
      } catch (err) {
        if (err.response?.status === 401) {
          removeToken();
          navigate('/login', { replace: true });
          return;
        }
        setError(
          err.response?.data?.message || 'Unable to load study resources.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  const handleKarmaUpdated = (updatedKarma) => {
    if (typeof updatedKarma === 'number') {
      setUser((prev) => (prev ? { ...prev, karmaPoints: updatedKarma } : prev));
    }
  };

  const handleResourceCreated = (newResource, updatedKarma) => {
    setResources((prev) => [newResource, ...prev]);
    handleKarmaUpdated(updatedKarma);
  };

  const handleToggleUpvote = async (resourceId) => {
    setUpvotingId(resourceId);
    try {
      const data = await toggleResourceUpvote(resourceId);
      setResources((prev) =>
        prev.map((item) => (item._id === resourceId ? data.resource : item))
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update upvote.');
    } finally {
      setUpvotingId(null);
    }
  };

  const handleDelete = async (resourceId) => {
    setDeletingId(resourceId);
    try {
      await deleteResource(resourceId);
      setResources((prev) => prev.filter((item) => item._id !== resourceId));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete resource.');
    } finally {
      setDeletingId(null);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredResources = resources.filter((resource) => {
    const matchesType =
      activeType === 'All' || resource.resourceType === activeType;
    const matchesSearch =
      !normalizedQuery ||
      resource.title?.toLowerCase().includes(normalizedQuery) ||
      resource.subject?.toLowerCase().includes(normalizedQuery);
    return matchesType && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar karmaPoints={user?.karmaPoints} />

      <main className="mx-auto max-w-5xl px-6 py-10">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
              Study Hub
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Notes &amp; Study Materials
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Share class notes, PPTs, PYQs, and cheat sheets to earn Aura.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            <PlusCircle className="h-4 w-4" />
            Share Resource (+5 Aura)
          </button>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {TYPE_FILTERS.map((type) => {
              const isActive = activeType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setActiveType(type)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subject or title..."
              className="w-full rounded-lg border border-slate-800 bg-slate-900/80 pl-9 pr-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="mt-12 flex items-center justify-center gap-3 text-sm text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
            Loading study resources...
          </div>
        ) : error ? (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-4 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400" />
            <span>{error}</span>
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-300">
              No study materials match your filters.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try another search term or be the first to share a resource!
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredResources.map((resource) => (
              <ResourceCard
                key={resource._id}
                resource={resource}
                currentUser={user}
                onToggleUpvote={handleToggleUpvote}
                onDelete={handleDelete}
                upvotingId={upvotingId}
                deletingId={deletingId}
                onKarmaUpdated={handleKarmaUpdated}
              />
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <ShareResourceModal
          user={user}
          onClose={() => setShowModal(false)}
          onResourceCreated={handleResourceCreated}
        />
      )}
    </div>
  );
}

export default Resources;
