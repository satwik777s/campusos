import { GraduationCap } from 'lucide-react';
import { AuthorCredit } from './Footer';

const FEATURE_PILLS = ['Official Notices', 'Study Notes', 'Placements & Aura'];

/**
 * Shared Stitch-themed authentication layout with ambient glow,
 * CampusOS gradient header, feature highlights, form card, and author credit.
 */
function AuthLayout({ title, children }) {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0B0F19] px-4 py-12 text-slate-100">
      {/* Subtle ambient radial glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/15 blur-3xl sm:w-[32rem]" />

      {/* Branding & Tagline Header */}
      <div className="relative z-10 mb-7 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-indigo-300">
          <GraduationCap className="h-3.5 w-3.5 text-electric-indigo" />
          ALL-IN-ONE CAMPUS HUB
        </span>

        <h1 className="mt-4 bg-gradient-to-r from-white via-indigo-100 to-indigo-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent">
          CampusOS
        </h1>

        <p className="mx-auto mt-2.5 max-w-sm text-sm leading-relaxed text-slate-300 sm:text-base">
          Your&apos;s All-in-One Operating System for College Life.
        </p>

        {/* Minimal Feature Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400">
          {FEATURE_PILLS.map((feature, index) => (
            <span key={feature} className="inline-flex items-center gap-2">
              {index > 0 && <span className="text-slate-600">&middot;</span>}
              <span>{feature}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Stitch Surface Card */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-[#1F2937] bg-[#111827]/90 p-7 shadow-2xl backdrop-blur-md sm:p-8">
        {title && (
          <h2 className="mb-5 text-lg font-bold tracking-tight text-white">
            {title}
          </h2>
        )}
        {children}
      </div>

      {/* Bottom Credit */}
      <div className="relative z-10 mt-8">
        <AuthorCredit />
      </div>
    </main>
  );
}

export default AuthLayout;
