import {
  BadgeCheck,
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { isCRorAdmin } from '../utils/roleUtils';

const STATUS_STYLES = {
  Upcoming: 'border-electric-indigo/30 bg-electric-indigo/15 text-indigo-300',
  Ongoing: 'border-verified-emerald/30 bg-verified-emerald/15 text-emerald-300',
  Closed: 'border-slate-600/50 bg-slate-700/40 text-slate-300',
};

const getSafeExternalUrl = (url) => {
  if (!url) return '#';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const formatDriveDate = (dateValue) =>
  new Date(dateValue).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

/**
 * Displays a verified placement drive card with CTC pill, status badge,
 * eligibility, dates, and external Apply Now action.
 */
function PlacementCard({ placement, currentUser, onDelete, deletingId }) {
  const statusBadge =
    STATUS_STYLES[placement.status] || STATUS_STYLES.Upcoming;
  const verifier = placement.verifiedBy;

  const canDelete = isCRorAdmin(currentUser);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface-card/90 p-6 shadow-xl backdrop-blur transition hover:border-slate-700">
      <div>
        {/* Top Badges Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadge}`}
            >
              {placement.status}
            </span>

            <span className="inline-flex items-center gap-1 rounded-full border border-verified-emerald/30 bg-verified-emerald/10 px-2.5 py-0.5 text-[11px] font-medium text-verified-emerald">
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified Official
            </span>
          </div>

          {canDelete && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(placement._id)}
              disabled={deletingId === placement._id}
              title="Delete placement drive"
              className="rounded-lg border border-border-subtle bg-obsidian/70 p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-400 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Company & Role */}
        <div className="mt-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-indigo-400">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{placement.companyName}</span>
            </div>
            <h3 className="mt-1 text-lg font-bold text-white">
              {placement.role}
            </h3>
          </div>

          <span className="shrink-0 rounded-full border border-gold-amber/40 bg-gold-amber/10 px-3 py-1 text-xs font-bold text-amber-300">
            {placement.packageCTC}
          </span>
        </div>

        {/* Eligibility & Dates */}
        <div className="mt-4 space-y-2.5 rounded-xl border border-border-subtle bg-surface-elevated/60 p-3.5 text-xs text-slate-300">
          <div className="flex items-start gap-2">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-verified-emerald mt-0.5" />
            <span>{placement.eligibility}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-border-subtle pt-2.5 text-[11px]">
            <div>
              <p className="text-slate-500">Drive Date</p>
              <p className="mt-0.5 inline-flex items-center gap-1 font-medium text-slate-200">
                <Calendar className="h-3 w-3 text-electric-indigo" />
                {formatDriveDate(placement.driveDate)}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Deadline</p>
              <p className="mt-0.5 inline-flex items-center gap-1 font-medium text-amber-300">
                <Clock className="h-3 w-3 text-gold-amber" />
                {formatDriveDate(placement.deadline)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer & Apply CTA */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
        <span className="truncate text-[11px] text-slate-400">
          Verified by{' '}
          <span className="font-medium text-slate-200">
            {verifier?.name || 'Placement Cell'}
          </span>
        </span>

        <a
          href={getSafeExternalUrl(placement.applyLink)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-electric-indigo px-4 py-2 text-xs font-semibold text-white shadow-[0_0_16px_rgba(99,102,241,0.25)] transition hover:bg-indigo-500"
        >
          Apply Now
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}

export default PlacementCard;
