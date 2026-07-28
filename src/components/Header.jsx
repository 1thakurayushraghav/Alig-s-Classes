import Logo from "./Logo.jsx";

/**
 * Matches the original .header block: logo + title + coaching name + sub-badges.
 */
export default function Header({ title = "Alig's Classes · Mock Test", subBadges = [] }) {
  return (
    <div className="flex items-center gap-4 border-b-[3px] border-primary pb-4 mb-6 flex-wrap">
      <div className="flex-shrink-0 w-[70px] h-[70px] flex items-center justify-center overflow-hidden">
        <Logo size={70} />
      </div>
      <div className="flex-1 min-w-[200px]">
        <h1 className="text-xl sm:text-2xl font-bold text-primary tracking-tight">{title}</h1>
        <div className="text-sm font-semibold text-primary-dark mt-0.5 flex items-center gap-2">
          <i className="fas fa-star text-gold"></i> Alig's Classes <i className="fas fa-star text-gold"></i>
        </div>
        {subBadges.length > 0 && (
          <div className="flex flex-wrap items-baseline gap-2 mt-1">
            {subBadges.map((b, i) => (
              <span key={i} className="bg-surface px-3 py-1 rounded-full text-xs text-primary-dark">
                {b}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
