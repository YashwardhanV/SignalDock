import { Code2 } from "lucide-react";

export type View = "overview" | "events" | "endpoints" | "deliveries";

const ITEMS: Array<{ id: View; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "events", label: "Events" },
  { id: "endpoints", label: "Endpoints" },
  { id: "deliveries", label: "Deliveries" },
];

export function SignalDockMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <circle cx="17" cy="17" r="4" fill="#FF6B4A" />
      <circle cx="17" cy="17" r="9.5" stroke="#FF6B4A" strokeWidth="2" opacity="0.7" />
      <circle cx="17" cy="17" r="16" stroke="#FF6B4A" strokeWidth="2" opacity="0.35" />
    </svg>
  );
}

function BalanceTrailMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M7 9h10M7 16h15M7 23h8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="22" cy="9" r="2.5" fill="#2DD4BF" />
      <circle cx="26" cy="16" r="2.5" fill="#F59E0B" />
    </svg>
  );
}

function LinePilotMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="7" cy="16" r="4.5" fill="#A7F3E3" />
      <circle cx="17" cy="16" r="3.5" stroke="#A7F3E3" strokeWidth="2" />
      <circle cx="26" cy="16" r="3.5" stroke="#A7F3E3" strokeWidth="2" opacity="0.5" />
    </svg>
  );
}

export function Sidebar({
  active,
  onNavigate,
}: {
  active: View;
  onNavigate: (view: View) => void;
}) {
  return (
    <aside className="sidebar">
      <div className="brand-lockup">
        <SignalDockMark />
        <div>
          <strong>SignalDock</strong>
          <span>Delivery console</span>
        </div>
      </div>
      <nav aria-label="Primary navigation">
        {ITEMS.map(({ id, label }) => (
          <button
            aria-current={active === id ? "page" : undefined}
            className={active === id ? "nav-item active" : "nav-item"}
            key={id}
            onClick={() => onNavigate(id)}
            type="button"
          >
            {label}
          </button>
        ))}
      </nav>
      <div className="sidebar-foot">
        <div className="sidebar-note">
          <i aria-hidden="true" />
          <p>
            <strong>PostgreSQL queue</strong>
            Workers claim with <code>SKIP LOCKED</code>. No broker required.
          </p>
        </div>
        <div className="sibling-links">
          <p>Also by Yashwardhan</p>
          <a href="https://balance-trail.vercel.app">
            <BalanceTrailMark /> BalanceTrail
          </a>
          <a href="https://line-pilot.vercel.app">
            <LinePilotMark /> LinePilot
          </a>
          <a href="https://github.com/YashwardhanV/SignalDock">
            <Code2 size={18} aria-hidden="true" /> Source on GitHub
          </a>
        </div>
      </div>
    </aside>
  );
}
