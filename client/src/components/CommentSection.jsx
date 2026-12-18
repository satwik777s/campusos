import { useEffect, useState } from 'react';
import {
  MessageSquare,
  Send,
  Trash2,
  BadgeCheck,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react';
import {
  createComment,
  deleteComment,
  fetchComments,
} from '../api/commentApi';

const ROLE_BADGES = {
  cr: 'Verified CR',
  admin: 'Admin',
};

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const formatCommentTime = (dateValue) =>
  new Date(dateValue).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

/**
 * Reusable collapsible Q&A / Comments drawer for Notice and Resource cards.
 */
function CommentSection({ targetType, targetId, currentUser, onKarmaUpdated }) {
  const [comments, setComments] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    const loadComments = async () => {
      try {
        const list = await fetchComments(targetType, targetId);
        if (!ignore) setComments(list || []);
      } catch {
        if (!ignore) setComments([]);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    if (targetType && targetId) {
      loadComments();
    }

    return () => {
      ignore = true;
    };
  }, [targetType, targetId]);

  const currentUserId = currentUser?._id || currentUser?.id;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    setPosting(true);
    setError('');
    try {
      const data = await createComment({
        targetType,
        targetId,
        text: trimmed,
      });
      setComments((prev) => [...prev, data.comment]);
      setText('');
      if (typeof data.karmaPoints === 'number' && onKarmaUpdated) {
        onKarmaUpdated(data.karmaPoints);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post comment.');
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async (commentId) => {
    setDeletingId(commentId);
    setError('');
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((item) => item._id !== commentId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete comment.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mt-4 border-t border-border-subtle pt-3">
      {/* Collapsible Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-lg border border-border-subtle bg-surface-elevated/50 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
      >
        <MessageSquare className="h-3.5 w-3.5 text-electric-indigo" />
        <span>Comments &amp; Q&amp;A</span>
        <span className="rounded-full bg-electric-indigo/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
          {loading ? '…' : comments.length}
        </span>
        {isOpen ? (
          <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        )}
      </button>

      {/* Collapsible Panel */}
      {isOpen && (
        <div className="mt-3 rounded-xl border border-border-subtle bg-obsidian/70 p-3.5 space-y-3">
          {error && (
            <p className="text-[11px] text-rose-300 bg-rose-950/40 border border-rose-500/30 rounded-lg px-2.5 py-1.5">
              {error}
            </p>
          )}

          {loading ? (
            <div className="flex items-center gap-2 py-2 text-xs text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-electric-indigo" />
              Loading comments...
            </div>
          ) : comments.length === 0 ? (
            <p className="py-1 text-xs text-slate-500">
              No comments yet. Ask a question or share a quick note (+1 Aura)!
            </p>
          ) : (
            <div className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
              {comments.map((comment) => {
                const author = comment.author;
                const authorId = author?._id || author;
                const roleLabel = ROLE_BADGES[author?.role];
                const canDelete =
                  currentUser?.role === 'admin' ||
                  (currentUserId && authorId && currentUserId === authorId);

                return (
                  <div
                    key={comment._id}
                    className="flex items-start gap-2.5 rounded-lg border border-border-subtle bg-surface-card/70 p-2.5"
                  >
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-electric-indigo/30 bg-electric-indigo/15 text-[10px] font-bold text-indigo-200">
                      {getInitials(author?.name)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-semibold text-slate-200">
                            {author?.name || 'Student'}
                          </span>
                          {roleLabel && (
                            <span className="inline-flex items-center gap-0.5 rounded-full border border-verified-emerald/30 bg-verified-emerald/10 px-1.5 py-0.5 text-[10px] font-medium text-verified-emerald">
                              <BadgeCheck className="h-2.5 w-2.5" />
                              {roleLabel}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-slate-500">
                            {formatCommentTime(comment.createdAt)}
                          </span>

                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDelete(comment._id)}
                              disabled={deletingId === comment._id}
                              title="Delete comment"
                              className="text-slate-500 transition hover:text-rose-400 disabled:opacity-50"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="mt-1 whitespace-pre-line text-xs text-slate-300">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Add Comment Input */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              maxLength={500}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask a question or reply (+1 Aura)..."
              className="flex-1 rounded-lg border border-border-subtle bg-surface-card px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:border-electric-indigo focus:outline-none"
            />
            <button
              type="submit"
              disabled={posting || !text.trim()}
              className="inline-flex items-center gap-1 rounded-lg bg-electric-indigo px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {posting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default CommentSection;
