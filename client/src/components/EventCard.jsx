import {
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  CalendarPlus,
  ExternalLink,
  Trash2,
  BadgeCheck,
} from 'lucide-react';
import { isAdminRole, isCRorAdmin } from '../utils/roleUtils';

const CATEGORY_STYLES = {
  Hackathon: 'border-electric-indigo/30 bg-electric-indigo/15 text-indigo-300',
  Workshop: 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  Fest: 'border-gold-amber/30 bg-gold-amber/15 text-amber-300',
  Seminar: 'border-verified-emerald/30 bg-verified-emerald/15 text-emerald-300',
  Club: 'border-violet-500/30 bg-violet-500/15 text-violet-300',
};

const getSafeExternalUrl = (url) => {
  if (!url) return '#';
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

const formatEventDate = (dateValue) =>
  new Date(dateValue).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

/**
 * Displays a campus event card with category badge, venue, live RSVP count,
 * interactive Going toggle, and optional external registration button.
 */
function EventCard({
  event,
  currentUser,
  onToggleRsvp,
  onDelete,
  rsvpingId,
  deletingId,
}) {
  const categoryBadge =
    CATEGORY_STYLES[event.category] || CATEGORY_STYLES.Hackathon;

  const organizer = event.organizer;
  const organizerId = organizer?._id || organizer;
  const currentUserId = currentUser?._id || currentUser?.id;
  const canDelete =
    isAdminRole(currentUser) ||
    (isCRorAdmin(currentUser) &&
      currentUserId &&
      organizerId &&
      currentUserId === organizerId);

  const rsvps = event.rsvps || [];
  const isGoing = Boolean(
    currentUser?.id &&
      rsvps.some((id) => (id?._id || id) === currentUser.id)
  );

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface-card/90 p-6 shadow-xl backdrop-blur transition hover:border-slate-700">
      <div>
        {/* Category & Delete */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${categoryBadge}`}
          >
            {event.category}
          </span>

          {canDelete && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(event._id)}
              disabled={deletingId === event._id}
              title="Delete event"
              className="rounded-lg border border-border-subtle bg-obsidian/70 p-1.5 text-slate-400 transition hover:border-rose-500/40 hover:text-rose-400 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Title & Description */}
        <h3 className="mt-3 text-lg font-bold text-white">{event.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-400">
          {event.description}
        </p>

        {/* Date, Venue, Organizer */}
        <div className="mt-4 space-y-2 rounded-xl border border-border-subtle bg-surface-elevated/60 p-3.5 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-electric-indigo" />
            <span>{formatEventDate(event.date)}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gold-amber" />
            <span>{event.venue}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Users className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <span>
              Hosted by{' '}
              <span className="font-medium text-slate-200">
                {organizer?.name || 'Campus Organizer'}
              </span>
            </span>
            {['cr', 'admin'].includes(organizer?.role) && (
              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-verified-emerald" />
            )}
          </div>
        </div>
      </div>

      {/* Footer RSVP & Optional Register */}
      <div className="mt-5 border-t border-border-subtle pt-4 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
            <Users className="h-3.5 w-3.5 text-indigo-400" />
            {rsvps.length} attending
          </span>

          {isGoing && (
            <span className="text-[11px] font-semibold text-verified-emerald">
              You&apos;re going
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleRsvp(event._id)}
            disabled={rsvpingId === event._id}
            className={`flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-60 ${
              isGoing
                ? 'border-verified-emerald/40 bg-verified-emerald/15 text-emerald-300 hover:bg-verified-emerald/25'
                : 'border-electric-indigo/40 bg-electric-indigo/15 text-indigo-300 hover:bg-electric-indigo/25'
            }`}
          >
            {isGoing ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Going
              </>
            ) : (
              <>
                <CalendarPlus className="h-3.5 w-3.5" />
                RSVP
              </>
            )}
          </button>

          {event.registrationLink && (
            <a
              href={getSafeExternalUrl(event.registrationLink)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-electric-indigo px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              Register
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default EventCard;
