import { useState } from 'react';
import { X, Send, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { createLostItem } from '../api/lostFoundApi';

/**
 * Modal form to report a Lost or Found campus item.
 * Reporting a Found item awards +3 Karma Points.
 */
function ReportItemModal({ onClose, onItemCreated }) {
  const [formData, setFormData] = useState({
    type: 'Lost',
    title: '',
    location: '',
    contactInfo: '',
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
      const data = await createLostItem(formData);
      onItemCreated(data.item, data.karmaPoints);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit item report.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4 backdrop-blur-sm">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-bold text-white">Report Item</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Help fellow students reunite with lost belongings.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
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
          {/* Type Selector */}
          <div>
            <span className="block text-xs font-medium text-slate-300 mb-1.5">
              Report Type
            </span>
            <div className="grid grid-cols-2 gap-3">
              {['Lost', 'Found'].map((option) => {
                const selected = formData.type === option;
                const activeClass =
                  option === 'Lost'
                    ? 'border-rose-500/50 bg-rose-500/15 text-rose-300'
                    : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300';
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, type: option }))
                    }
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      selected
                        ? activeClass
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {formData.type === 'Found' && (
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-amber-300">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Earn +3 Aura Points for reporting a found item (+5 bonus when
                returned!)
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="title"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Item Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Black Casio Scientific Calculator"
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="location"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Location
              </label>
              <input
                id="location"
                name="location"
                type="text"
                required
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g., Library 2nd Floor"
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="contactInfo"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Contact Info
              </label>
              <input
                id="contactInfo"
                name="contactInfo"
                type="text"
                required
                value={formData.contactInfo}
                onChange={handleChange}
                placeholder="Phone, email, or room no."
                className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>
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
              placeholder="Any identifying marks, color, or pickup details..."
              className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Submit Report
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReportItemModal;
