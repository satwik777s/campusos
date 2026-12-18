import {
  ThumbsUp,
  ExternalLink,
  Trash2,
  Clock,
  BookMarked,
} from 'lucide-react';
import CommentSection from './CommentSection';

const TYPE_STYLES = {
  Notes: 'border-indigo-500/30 bg-indigo-500/15 text-indigo-300',
  PPT: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  PYQ: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  'Lab Record': 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  'Cheat Sheet': 'border-violet-500/30 bg-violet-500/15 text-violet-300',
};

const getSafeExternalUrl = (url) => {
  if (!url) return '#';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

/**
 * Displays a study material card with type badge, upvote toggle, external link, and delete action.
 */
function ResourceCard({
  resource,
  currentUser,
  onToggleUpvote,
  onDelete,
  upvotingId,
  deletingId,
  onKarmaUpdated,
}) {
  const typeBadge = TYPE_STYLES[resource.resourceType] || TYPE_STYLES.Notes;
  const author = resource.uploadedBy;
  const authorId = author?._id || author;

  const canDelete =
    currentUser?.role === 'admin' ||
    (currentUser?.id && authorId && currentUser.id === authorId);

  const upvotes = resource.upvotes || [];
  const isUpvoted = Boolean(
    currentUser?.id &&
      upvotes.some((id) => (id?._id || id) === currentUser.id)
  );

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg transition hover:border-slate-700">
      <div>
        {/* Badges Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${typeBadge}`}
            >
              {resource.resourceType}
            </span>

            <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
              {resource.branch} &bull; {resource.year}
            </span>
          </div>

          {canDelete && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(resource._id)}
              disabled={deletingId === resource._id}
              title="Delete resource"
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-400 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Subject */}
        <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400">
          <BookMarked className="h-3.5 w-3.5" />
          {resource.subject}
        </div>

        {/* Title & Description */}
        <h3 className="mt-1.5 text-lg font-semibold text-white">
          {resource.title}
        </h3>
        {resource.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
            {resource.description}
          </p>
        )}
      </div>

      {/* Footer Metadata & Actions */}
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
            {new Date(resource.createdAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onToggleUpvote(resource._id)}
            disabled={upvotingId === resource._id}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:opacity-60 ${
              isUpvoted
                ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-300'
                : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-600 hover:text-white'
            }`}
          >
            <ThumbsUp
              className={`h-3.5 w-3.5 ${isUpvoted ? 'fill-indigo-400/30' : ''}`}
            />
            <span>{upvotes.length}</span>
          </button>

          <a
            href={getSafeExternalUrl(resource.link)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
          >
            Open Material
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <CommentSection
          targetType="Resource"
          targetId={resource._id}
          currentUser={currentUser}
          onKarmaUpdated={onKarmaUpdated}
        />
      </div>
    </article>
  );
}

export default ResourceCard;
