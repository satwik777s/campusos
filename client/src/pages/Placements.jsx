import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Plus,
  ShieldAlert,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { fetchCurrentUser, removeToken } from '../api/authApi';
import { deletePlacement, fetchPlacements } from '../api/placementApi';
import { isCRorAdmin } from '../utils/roleUtils';
import Navbar from '../components/Navbar';
import PlacementCard from '../components/PlacementCard';
import AddPlacementModal from '../components/AddPlacementModal';

const STATUS_FILTERS = ['All', 'Upcoming', 'Ongoing', 'Closed'];

/**
 * Verified Placement Drive Tracker showing official campus drives, eligibility,
 * CTC packages, deadlines, and CR/Admin publishing controls.
 */
function Placements() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [placements, setPlacements] = useState([]);
  const [activeStatus, setActiveStatus] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profile, driveList] = await Promise.all([
          fetchCurrentUser(),
          fetchPlacements(),
        ]);
        setUser(profile);
        setPlacements(driveList || []);
      } catch (err) {
        if (err.response?.status === 401) {
          removeToken();
          navigate('/login', { replace: true });
          return;
        }
        setError(
          err.response?.data?.message || 'Unable to load placement drives.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  const canManage = isCRorAdmin(user);

  const handlePlacementCreated = (newPlacement, updatedKarma) => {
    setPlacements((prev) =>
      [...prev, newPlacement].sort(
        (a, b) => new Date(a.driveDate) - new Date(b.driveDate)
      )
    );
    if (typeof updatedKarma === 'number') {
      setUser((prev) => (prev ? { ...prev, karmaPoints: updatedKarma } : prev));
    }
  };

  const handleDelete = async (placementId) => {
    setDeletingId(placementId);
    try {
      await deletePlacement(placementId);
      setPlacements((prev) => prev.filter((item) => item._id !== placementId));
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to delete placement drive.'
      );
    } finally {
      setDeletingId(null);
    }
  };

  const filteredPlacements =
    activeStatus === 'All'
      ? placements
      : placements.filter((item) => item.status === activeStatus);

  return (
    <div className="min-h-screen bg-obsidian text-slate-100">
      <Navbar karmaPoints={user?.karmaPoints} />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-electric-indigo">
              Career &amp; Campus Drives
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Placement Drive Tracker
            </h1>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-amber-300/90">
              <ShieldAlert className="h-4 w-4 shrink-0 text-gold-amber" />
              Verified official drives only &mdash; never share OTPs or pay fees
            </p>
          </div>

          {canManage && (
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-electric-indigo px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] transition hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" />
              Add Drive
            </button>
          )}
        </div>

        {/* Status Filter Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => {
            const isActive = activeStatus === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setActiveStatus(status)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-electric-indigo text-white'
                    : 'border border-border-subtle bg-surface-card/80 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="mt-12 flex items-center justify-center gap-3 text-sm text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-electric-indigo" />
            Loading placement drives...
          </div>
        ) : error ? (
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400" />
            <span>{error}</span>
          </div>
        ) : filteredPlacements.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border-subtle bg-surface-card/50 p-10 text-center">
            <Briefcase className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-300">
              No placement drives found in this status.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Check back soon or switch status filter pills above.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredPlacements.map((placement) => (
              <PlacementCard
                key={placement._id}
                placement={placement}
                currentUser={user}
                onDelete={handleDelete}
                deletingId={deletingId}
              />
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <AddPlacementModal
          onClose={() => setShowModal(false)}
          onPlacementCreated={handlePlacementCreated}
        />
      )}
    </div>
  );
}

export default Placements;
