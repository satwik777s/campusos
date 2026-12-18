import { useState } from 'react';
import { X, Send, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { createEvent } from '../api/eventApi';

const CATEGORIES = ['Hackathon', 'Workshop', 'Fest', 'Seminar', 'Club'];

/**
 * Modal form allowing students and clubs to host a new campus event (+5 Aura Points).
 */
function HostEventModal({ onClose, onEventCreated }) {
  const [formData, setFormData] = useState({
    title: '',
    category: 'Hackathon',
    date: '',
    venue: '',
    registrationLink: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await createEvent(formData);
      onEventCreated(data.event, data.karmaPoints);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create event.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 px-4 backdrop-blur-sm">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface-card p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-subtle pb-4">
          <div>
            <h2 className="text-lg font-bold text-white">Host Campus Event</h2>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-amber-300">
              <Sparkles className="h-3.5 w-3.5 text-gold-amber" />
              Earn +5 Aura Points for organizing an event
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-surface-elevated hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-950/40 p-3 text-xs text-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="title"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Event Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Campus Buildathon 2026"
              className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-electric-indigo focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="category"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Category
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 focus:border-electric-indigo focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="date"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Date
              </label>
              <input
                id="date"
                name="date"
                type="date"
                required
                value={formData.date}
                onChange={handleChange}
                className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 focus:border-electric-indigo focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="venue"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Venue
            </label>
            <input
              id="venue"
              name="venue"
              type="text"
              required
              value={formData.venue}
              onChange={handleChange}
              placeholder="e.g., Main Auditorium / Seminar Hall 2"
              className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-electric-indigo focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="registrationLink"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Registration Link (optional)
            </label>
            <input
              id="registrationLink"
              name="registrationLink"
              type="url"
              value={formData.registrationLink}
              onChange={handleChange}
              placeholder="https://unstop.com/... or Google Form link"
              className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-electric-indigo focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              required
              value={formData.description}
              onChange={handleChange}
              placeholder="Share agenda, team size, prizes, or prerequisites..."
              className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-electric-indigo focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-border-subtle px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-surface-elevated"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-electric-indigo px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Publishing...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Publish Event
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default HostEventModal;
