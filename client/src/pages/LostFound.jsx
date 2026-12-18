import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  PackageSearch,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { fetchCurrentUser, removeToken } from '../api/authApi';
import {
  deleteLostItem,
  fetchLostItems,
  toggleResolveLostItem,
} from '../api/lostFoundApi';
import Navbar from '../components/Navbar';
import LostItemCard from '../components/LostItemCard';
import ReportItemModal from '../components/ReportItemModal';

const FILTER_CHIPS = ['All', 'Lost', 'Found', 'Resolved'];

/**
 * Lost & Found Board with status tracking, filtering, and Karma rewards.
 */
function LostFound() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [activeFilter, setActiveFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [resolvingId, setResolvingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profile, itemList] = await Promise.all([
          fetchCurrentUser(),
          fetchLostItems(),
        ]);
        setUser(profile);
        setItems(itemList);
      } catch (err) {
        if (err.response?.status === 401) {
          removeToken();
          navigate('/login', { replace: true });
          return;
        }
        setError(
          err.response?.data?.message || 'Unable to load Lost & Found items.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  const handleItemCreated = (newItem, updatedKarma) => {
    setItems((prev) => [newItem, ...prev]);
    if (typeof updatedKarma === 'number') {
      setUser((prev) => (prev ? { ...prev, karmaPoints: updatedKarma } : prev));
    }
  };

  const handleToggleResolve = async (itemId) => {
    setResolvingId(itemId);
    try {
      const data = await toggleResolveLostItem(itemId);
      setItems((prev) =>
        prev.map((item) => (item._id === itemId ? data.item : item))
      );
      if (typeof data.karmaPoints === 'number') {
        setUser((prev) =>
          prev ? { ...prev, karmaPoints: data.karmaPoints } : prev
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update item status.');
    } finally {
      setResolvingId(null);
    }
  };

  const handleDelete = async (itemId) => {
    setDeletingId(itemId);
    try {
      await deleteLostItem(itemId);
      setItems((prev) => prev.filter((item) => item._id !== itemId));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete item.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredItems = items.filter((item) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Resolved') return item.status === 'Resolved';
    return item.type === activeFilter;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar karmaPoints={user?.karmaPoints} />

      <main className="mx-auto max-w-5xl px-6 py-10">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
              Campus Recovery
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Lost &amp; Found Board
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Report misplaced belongings or return found items to earn Aura.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            <PlusCircle className="h-4 w-4" />
            Report Item
          </button>
        </div>

        {/* Filter Chips */}
        <div className="mt-6 flex flex-wrap gap-2">
          {FILTER_CHIPS.map((chip) => {
            const isActive = activeFilter === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => setActiveFilter(chip)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="mt-12 flex items-center justify-center gap-3 text-sm text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
            Loading Lost &amp; Found board...
          </div>
        ) : error ? (
          <div className="mt-6 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-4 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400" />
            <span>{error}</span>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center">
            <PackageSearch className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-300">
              No items found in this view.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Switch filter chips or click &ldquo;Report Item&rdquo; to post a
              new entry.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <LostItemCard
                key={item._id}
                item={item}
                currentUser={user}
                onToggleResolve={handleToggleResolve}
                onDelete={handleDelete}
                resolvingId={resolvingId}
                deletingId={deletingId}
              />
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <ReportItemModal
          onClose={() => setShowModal(false)}
          onItemCreated={handleItemCreated}
        />
      )}
    </div>
  );
}

export default LostFound;
