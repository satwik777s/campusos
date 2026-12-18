import { useState } from 'react';
import { X, Send, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { createPlacement } from '../api/placementApi';

const STATUS_OPTIONS = ['Upcoming', 'Ongoing', 'Closed'];

/**
 * Modal form allowing verified CRs and Admins to add an official placement drive.
 */
function AddPlacementModal({ onClose, onPlacementCreated }) {
  const [formData, setFormData] = useState({
    companyName: '',
    role: '',
    packageCTC: '',
    eligibility: '',
    driveDate: '',
    deadline: '',
    applyLink: '',
    status: 'Upcoming',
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
      const data = await createPlacement(formData);
      onPlacementCreated(data.placement, data.karmaPoints);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to add placement drive.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/80 px-4 backdrop-blur-sm">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface-card p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-subtle pb-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              Add Placement Drive
            </h2>
            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-amber-300">
              <Sparkles className="h-3.5 w-3.5 text-gold-amber" />
              Earn +5 Aura Points for posting verified drive details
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="companyName"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Company Name
              </label>
              <input
                id="companyName"
                name="companyName"
                type="text"
                required
                value={formData.companyName}
                onChange={handleChange}
                placeholder="e.g., Accenture"
                className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-electric-indigo focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="role"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Role
              </label>
              <input
                id="role"
                name="role"
                type="text"
                required
                value={formData.role}
                onChange={handleChange}
                placeholder="e.g., Associate Software Engineer"
                className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-electric-indigo focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="packageCTC"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Package / CTC
              </label>
              <input
                id="packageCTC"
                name="packageCTC"
                type="text"
                required
                value={formData.packageCTC}
                onChange={handleChange}
                placeholder="e.g., 6.5 LPA"
                className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-electric-indigo focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="status"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 focus:border-electric-indigo focus:outline-none"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="driveDate"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Drive Date
              </label>
              <input
                id="driveDate"
                name="driveDate"
                type="date"
                required
                value={formData.driveDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 focus:border-electric-indigo focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="deadline"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Application Deadline
              </label>
              <input
                id="deadline"
                name="deadline"
                type="date"
                required
                value={formData.deadline}
                onChange={handleChange}
                className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 focus:border-electric-indigo focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="eligibility"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Eligibility Criteria
            </label>
            <input
              id="eligibility"
              name="eligibility"
              type="text"
              value={formData.eligibility}
              onChange={handleChange}
              placeholder="e.g., 7.0 CGPA, 0 active backlogs, CSE/IT"
              className="w-full rounded-lg border border-border-subtle bg-obsidian px-3 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-electric-indigo focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="applyLink"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Official Registration Link
            </label>
            <input
              id="applyLink"
              name="applyLink"
              type="url"
              required
              value={formData.applyLink}
              onChange={handleChange}
              placeholder="https://..."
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
                  Add Drive
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddPlacementModal;
