import {
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  RotateCcw,
  Trash2,
} from 'lucide-react';

const TYPE_STYLES = {
  Lost: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
  Found: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
};

const STATUS_STYLES = {
  Open: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  Resolved: 'border-slate-600/50 bg-slate-700/40 text-slate-300',
};

/**
 * Displays a Lost or Found item card with status badge, location, contact info,
 * and author/admin resolve & delete controls.
 */
function LostItemCard({
  item,
  currentUser,
  onToggleResolve,
  onDelete,
  resolvingId,
  deletingId,
}) {
  const typeBadge = TYPE_STYLES[item.type] || TYPE_STYLES.Lost;
  const statusBadge = STATUS_STYLES[item.status] || STATUS_STYLES.Open;

  const author = item.postedBy;
  const authorId = author?._id || author;
  const canDelete =
    currentUser?.role === 'admin' ||
    (currentUser?.id && authorId && currentUser.id === authorId);
  const canResolve =
    currentUser?.role === 'cr' || currentUser?.role === 'admin';

  const isResolved = item.status === 'Resolved';

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border bg-slate-900/70 p-6 shadow-lg transition ${
        isResolved
          ? 'border-slate-800/60 opacity-80'
          : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      <div>
        {/* Type & Status Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${typeBadge}`}
            >
              {item.type}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge}`}
            >
              {item.status}
            </span>
          </div>

          {canDelete && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(item._id)}
              disabled={deletingId === item._id}
              title="Delete post"
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-400 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Title & Description */}
        <h3 className="mt-3 text-lg font-semibold text-white">{item.title}</h3>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
          {item.description}
        </p>

        {/* Location & Contact */}
        <div className="mt-4 space-y-2 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
            <span>{item.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span>{item.contactInfo}</span>
          </div>
        </div>
      </div>

      {/* Footer Metadata & Resolve Action */}
      <div className="mt-5 border-t border-slate-800/80 pt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            <span className="font-medium text-slate-200">
              {author?.name || 'Student'}
            </span>
            {author?.rollNumber && (
              <span className="ml-1 text-slate-500">({author.rollNumber})</span>
            )}
          </span>

          <span className="inline-flex items-center gap-1 text-slate-500">
            <Clock className="h-3 w-3" />
            {new Date(item.createdAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>

        {canResolve && onToggleResolve && (
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => onToggleResolve(item._id)}
              disabled={resolvingId === item._id}
              title="Verified Action: only CRs and Admins can resolve items"
              className={`w-full inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:opacity-60 ${
                isResolved
                  ? 'border-slate-700 bg-slate-800/60 text-slate-300 hover:bg-slate-800'
                  : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
              }`}
            >
              {isResolved ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reopen Post
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark Resolved
                </>
              )}
            </button>
            <p className="text-center text-[10px] uppercase tracking-wider text-slate-500">
              Verified Action &bull; CR / Admin
            </p>
          </div>
        )}
      </div>
    </article>
  );
}

export default LostItemCard;
