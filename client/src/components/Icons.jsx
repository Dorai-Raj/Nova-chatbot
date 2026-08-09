/**
 * Inline SVG icons — no icon library dependency needed.
 * All icons inherit `currentColor` so they can be tinted with Tailwind text-*.
 */

function Svg({ children, className = 'w-5 h-5', ...rest }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

/** Charle's cat-faced logo mark. */
export function CatIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M7 3.5l1.6 3M17 3.5l-1.6 3" />
      <ellipse cx="12" cy="13" rx="8" ry="7" />
      <circle cx="9.3" cy="12.2" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.7" cy="12.2" r="1" fill="currentColor" stroke="none" />
      <path d="M10.5 16.4c1 .8 2 .8 3 0" />
      <path d="M3.2 10.8l2.6 1M20.8 10.8l-2.6 1" />
    </Svg>
  );
}

export function SendIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4.5 11.5 20 4l-7.5 15.5-3-6.5-5-1.5z" />
      <path d="M20 4 9.5 13" />
    </Svg>
  );
}

export function PlusIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M12 5v14M5 12h14" />
    </Svg>
  );
}

export function ChatIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M21 12a8 8 0 0 1-8 8H4.5l2-2H13a6 6 0 0 0 6-6c0-3.3-2.7-6-6-6s-6 2.7-6 6" />
      <path d="M9 12h6M9 15h4" />
    </Svg>
  );
}

export function TrashIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" />
    </Svg>
  );
}

export function PencilIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z" />
      <path d="M14.5 6.5l3 3" />
    </Svg>
  );
}

export function CheckIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4.5 12.5l5 5 10-11" />
    </Svg>
  );
}

export function LogoutIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h11" />
    </Svg>
  );
}

export function MenuIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </Svg>
  );
}

export function CloseIcon({ className }) {
  return (
    <Svg className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function AlertIcon({ className }) {
  return (
    <Svg className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16.5v.01" />
    </Svg>
  );
}
