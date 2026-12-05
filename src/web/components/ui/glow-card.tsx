import { Link } from "react-router-dom";

export const GLOW_HUES = [255, 189, 155, 38, 345, 220] as const;

export interface GlowCardProps {
  to: string;
  title: string;
  description: string;
  checklist: readonly string[];
  hue?: number;
  badge?: string;
  creditLabel?: string;
  comingSoon?: boolean;
  className?: string;
}

export function GlowCard({
  to,
  title,
  description,
  checklist,
  hue = 255,
  badge,
  creditLabel,
  comingSoon = false,
  className = "",
}: GlowCardProps) {
  return (
    <Link
      to={to}
      style={{ "--hue": String(hue) } as React.CSSProperties}
      className={`bf-glow-card group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9e7aff] ${className}`}
    >
      <div className="bf-glow-card__border" aria-hidden="true" />
      <div className="bf-glow-card__inner">
        <div className="flex items-start justify-between gap-2">
          <h3 className="bf-glow-card__title group-hover:text-white transition-colors">
            {title}
          </h3>
          {comingSoon ? (
            <span className="shrink-0 rounded-full border border-amber-400/35 bg-amber-400/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-200">
              Coming soon
            </span>
          ) : badge ? (
            <span className="shrink-0 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10.5px] font-semibold text-white/90">
              {badge}
            </span>
          ) : null}
        </div>

        <p className="bf-glow-card__desc">{description}</p>

        {creditLabel && (
          <p className="text-[11.5px] font-mono text-white/60">{creditLabel}</p>
        )}

        <hr className="bf-glow-card__line" />

        <ul className="bf-glow-card__list">
          {checklist.slice(0, 3).map((item, idx) => (
            <li key={idx} className="bf-glow-card__item">
              <span className="bf-glow-card__check" aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="currentColor" className="h-2.5 w-2.5">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z"
                  />
                </svg>
              </span>
              <span className="bf-glow-card__item-text">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}
