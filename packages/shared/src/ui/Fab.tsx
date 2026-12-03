import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * The floating action button.
 *
 * Rewritten to match the only FAB that ships. This component used to describe
 * M3's three shapes on `primary-container` at radius 16 — none of which the
 * product rendered. The real one is a full-radius 48px pill filled with the
 * seed, and it is always labelled: the pilot restaurant asked for a visible
 * call-out, and an unlabelled bell is not a control guests reliably discover.
 *
 * A shadow is correct here. A FAB is one of the few things in the system that
 * genuinely floats, so it is an exception to "elevation is a tone change".
 *
 * `icon` is a node rather than a MingCute class because the shipping FAB draws
 * its own service-bell SVG — MingCute has no bell that reads as "call someone"
 * rather than "notification".
 *
 * The label is 16px bold white on the seed — the same APCA rule as a filled
 * button's label (Lc -62.5 needs 700 at 16px). Keep it short enough to stay
 * on one line. Hover darkens rather than fading: opacity lets the page show
 * through and makes the fill lighter, which lowers the contrast.
 */
export interface FabProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  /** Rendered at 20px. Pass an `<i className="mgc_…" />` or an inline SVG. */
  icon: ReactNode;
  /** Omit for the icon-only 48px circle. */
  label?: string;
  className?: string;
}

export default function Fab({
  icon,
  label,
  className = "",
  type = "button",
  ...rest
}: FabProps) {
  return (
    <button
      type={type}
      className={`inline-flex shrink-0 items-center justify-center gap-xs rounded-full bg-primary text-on-primary text-xl shadow-lg font-display transition duration-100 ease-out hover:brightness-95 active:scale-[0.97] active:brightness-95 disabled:opacity-50 disabled:cursor-wait disabled:active:scale-100 ${
        label ? "h-12 px-l" : "w-12 h-12"
      } ${className}`}
      {...rest}
    >
      {icon}
      {label && (
        <span className="text-title-medium font-bold whitespace-nowrap">
          {label}
        </span>
      )}
    </button>
  );
}
