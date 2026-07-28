import { useState } from "react";

/**
 * Mirrors the original <img src="assets/logo.jpg" onerror="..."> pattern:
 * if the real logo file isn't present yet, fall back to a graduation-cap
 * icon instead of a broken image everywhere the logo appears.
 */
export default function Logo({ size = 60, iconSize, className = "" }) {
  const [failed, setFailed] = useState(false);
  const px = `${size}px`;

  if (failed) {
    return (
      <div
        className={`rounded-full flex items-center justify-center ${className}`}
        style={{ width: px, height: px }}
      >
        <i className="fas fa-graduation-cap text-primary" style={{ fontSize: iconSize || `${size * 0.55}px` }}></i>
      </div>
    );
  }

  return (
    <img
      src="/assets/logo.jpg"
      alt="Alig's Classes"
      onError={() => setFailed(true)}
      className={`rounded-full object-cover ${className}`}
      style={{ width: px, height: px }}
    />
  );
}
