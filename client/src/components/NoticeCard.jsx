import { BadgeCheck, Trash2, Clock } from 'lucide-react';
import { isAdminRole, isCRorAdmin } from '../utils/roleUtils';
import CommentSection from './CommentSection';

const CATEGORY_STYLES = {
  'Scam Alert': 'border-rose-500/30 bg-rose-500/15 text-rose-300',
  Placement: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  Exam: 'border-indigo-500/30 bg-indigo-500/15 text-indigo-300',
  Event: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  General: 'border-slate-600/40 bg-slate-700/40 text-slate-300',
};

const ROLE_LABELS = {
  cr: 'Verified CR',
  admin: 'Admin',
};

/**
 * Displays a single verified campus notice card with category badge and author verification.
 */
function NoticeCard({
  notice,
  currentUser,
  onDelete,
  deletingId,
  onKarmaUpdated,
}) {
  const categoryBadge =
    CATEGORY_STYLES[notice.category] || CATEGORY_STYLES.General;

  const author = notice.postedBy;
  const authorId = author?._id || author;
  const currentUserId = currentUser?._id || currentUser?.id;
  const canDelete =
    isAdminRole(currentUser) ||
    (isCRorAdmin(currentUser) &&
      currentUserId &&
      authorId &&
      currentUserId === authorId);

  const verifiedLabel = ROLE_LABELS[author?.role] || 'Verified';

  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg transition hover:border-slate-700/90">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${categoryBadge}`}
          >
            {notice.category}
          </span>

          {notice.branch && (
            <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-medium text-slate-300">
              {notice.branch}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            {new Date(notice.createdAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>

          {canDelete && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(notice._id)}
              disabled={deletingId === notice._id}
              title="Delete notice"
              className="rounded-lg border border-slate-800 bg-slate-950/70 p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-400 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <h3 className="mt-3 text-lg font-semibold text-white">{notice.title}</h3>
      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
        {notice.content}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-slate-200">
            {author?.name || 'Campus Official'}
          </span>
          {author?.rollNumber && (
            <span className="text-slate-500">({author.rollNumber})</span>
          )}

          {notice.isVerified && (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />
              {verifiedLabel}
            </span>
          )}
        </div>
      </div>

      <CommentSection
        targetType="Notice"
        targetId={notice._id}
        currentUser={currentUser}
        onKarmaUpdated={onKarmaUpdated}
      />
    </article>
  );
}

export default NoticeCard;
