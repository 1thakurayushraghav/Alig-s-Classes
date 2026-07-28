import Logo from "./Logo.jsx";

/** Matches the original .footer-note: logo + coaching name + year pill. */
export default function Footer() {
  return (
    <div className="mt-8 bg-surface border-2 border-primary rounded-full px-5 py-3 flex items-center justify-center gap-5 flex-wrap">
      <div className="flex items-center gap-2.5">
        <Logo size={34} />
        <span className="font-semibold text-primary">Alig's Classes</span>
      </div>
      <span className="bg-white px-4 py-1 rounded-full border border-primary text-sm">
        <i className="fas fa-sync-alt mr-1"></i> {new Date().getFullYear()}
      </span>
    </div>
  );
}
