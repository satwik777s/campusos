/**
 * Subtle author credit line reused in Footer and authentication pages.
 */
export function AuthorCredit() {
  return (
    <p className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-slate-400">
      <span>Made by</span>
      <span className="font-semibold text-white">SATWIK BORA</span>
      <span>&middot;</span>
      <span className="rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 font-mono text-xs text-indigo-300">
        246M1A0520
      </span>
    </p>
  );
}

/**
 * Minimal Stitch-themed footer displayed across authenticated CampusOS pages.
 */
function Footer() {
  return (
    <footer className="border-t border-[#1F2937] bg-[#0B0F19] px-4 py-6 text-center">
      <div className="mx-auto max-w-7xl space-y-2">
        <p className="text-xs text-slate-400">
          CampusOS &mdash; Your&apos;s All-in-One Operating System for College
          Life.
        </p>
        <AuthorCredit />
      </div>
    </footer>
  );
}

export default Footer;
