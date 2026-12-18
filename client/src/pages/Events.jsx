import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Plus, Loader2, AlertCircle } from 'lucide-react';
import { fetchCurrentUser, removeToken } from '../api/authApi';
import {
  deleteEvent,
  fetchEvents,
  toggleEventRsvp,
} from '../api/eventApi';
import { isCRorAdmin } from '../utils/roleUtils';
import Navbar from '../components/Navbar';
import EventCard from '../components/EventCard';
import HostEventModal from '../components/HostEventModal';

const CATEGORY_FILTERS = [
  'All',
  'Hackathon',
  'Workshop',
  'Fest',
  'Seminar',
  'Club',
];

/**
 * Campus Events & Hackathons Hub with category filtering, live RSVP toggles,
 * and Aura rewards for hosting and attending.
 */
function Events() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [rsvpingId, setRsvpingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [profile, eventList] = await Promise.all([
          fetchCurrentUser(),
          fetchEvents(),
        ]);
        setUser(profile);
        setEvents(eventList || []);
      } catch (err) {
        if (err.response?.status === 401) {
          removeToken();
          navigate('/login', { replace: true });
          return;
        }
        setError(
          err.response?.data?.message || 'Unable to load campus events.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  const canHost = isCRorAdmin(user);

  const handleEventCreated = (newEvent, updatedKarma) => {
    setEvents((prev) =>
      [...prev, newEvent].sort((a, b) => new Date(a.date) - new Date(b.date))
    );
    if (typeof updatedKarma === 'number') {
      setUser((prev) => (prev ? { ...prev, karmaPoints: updatedKarma } : prev));
    }
  };

  const handleToggleRsvp = async (eventId) => {
    setRsvpingId(eventId);
    try {
      const data = await toggleEventRsvp(eventId);
      setEvents((prev) =>
        prev.map((item) => (item._id === eventId ? data.event : item))
      );
      if (typeof data.karmaPoints === 'number') {
        setUser((prev) =>
          prev ? { ...prev, karmaPoints: data.karmaPoints } : prev
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update RSVP.');
    } finally {
      setRsvpingId(null);
    }
  };

  const handleDelete = async (eventId) => {
    setDeletingId(eventId);
    try {
      await deleteEvent(eventId);
      setEvents((prev) => prev.filter((item) => item._id !== eventId));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete event.');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredEvents =
    activeCategory === 'All'
      ? events
      : events.filter((event) => event.category === activeCategory);

  return (
    <div className="min-h-screen bg-obsidian text-slate-100">
      <Navbar karmaPoints={user?.karmaPoints} />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-electric-indigo">
              Campus Life
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-white">
              Events &amp; Hackathons Hub
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Discover fests, workshops, and hackathons across your campus
            </p>
          </div>

          {canHost && (
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-electric-indigo px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(99,102,241,0.3)] transition hover:bg-indigo-500"
            >
              <Plus className="h-4 w-4" />
              Host Event
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORY_FILTERS.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? 'bg-electric-indigo text-white'
                    : 'border border-border-subtle bg-surface-card/80 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="mt-12 flex items-center justify-center gap-3 text-sm text-slate-400">
            <Loader2 className="h-5 w-5 animate-spin text-electric-indigo" />
            Loading campus events...
          </div>
        ) : error ? (
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-950/40 p-4 text-sm text-rose-200">
            <AlertCircle className="h-4 w-4 text-rose-400" />
            <span>{error}</span>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border-subtle bg-surface-card/50 p-10 text-center">
            <Calendar className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-300">
              No events scheduled in this category yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Click &ldquo;+ Host Event&rdquo; to publish a hackathon,
              workshop, or club meetup!
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                currentUser={user}
                onToggleRsvp={handleToggleRsvp}
                onDelete={handleDelete}
                rsvpingId={rsvpingId}
                deletingId={deletingId}
              />
            ))}
          </div>
        )}
      </main>

      {canHost && showModal && (
        <HostEventModal
          onClose={() => setShowModal(false)}
          onEventCreated={handleEventCreated}
        />
      )}
    </div>
  );
}

export default Events;
