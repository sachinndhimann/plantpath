const P: Record<string, string> = {
  home: "M3 11.5 12 4l9 7.5M5.5 10v9.5h13V10",
  plan: "M4 6.5h16v13H4zM4 10.5h16M8.5 4v4M15.5 4v4",
  recipes: "M6 4h10a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2zM6 18a2 2 0 0 1 2-2h10M10 8h5",
  products: "M4 8h16l-1.5 11.5h-13zM8.5 8V6.5a3.5 3.5 0 0 1 7 0V8",
  progress: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  cart: "M3 4h2.5l2 11h11l2-8H7M9.5 19.5h.01M17 19.5h.01",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0",
  leaf: "M5 19c0-8 5-14 15-15-1 10-7 15-15 15zM5 19c3-4 6-7 10-9",
  pin: "M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11zM12 12.2a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8z",
  search: "M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15zM16 16l5 5",
  plus: "M12 5v14M5 12h14",
  cloud: "M7 18.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 9.4 4.6 4.6 0 0 0 7 18.5z",
  bottle: "M9.5 3h5M10 3v3.2L8 9.5V20a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V9.5l-2-3.3V3M8 13h8",
  cow: "M3 7.5l3 1.5M21 7.5l-3 1.5M6 9a6 5 0 0 1 12 0v4.5a4.5 4.5 0 0 1-4.5 4.5h-3A4.5 4.5 0 0 1 6 13.5zM9.5 11h.01M14.5 11h.01M10 15.5h4",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9c-2.4-2.5-3.6-5.5-3.6-9S9.6 5.5 12 3z",
  cup: "M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h1.5a2.5 2.5 0 0 1 0 5H16M9 3.5c-.8 1 .8 2 0 3M12 3.5c-.8 1 .8 2 0 3",
  minus: "M5 12h14",
  check: "M5 12.5l4.5 4.5L19 7.5",
  swap: "M7 4 3.5 7.5 7 11M3.5 7.5H17M17 13l3.5 3.5L17 20M20.5 16.5H7",
  x: "M6 6l12 12M18 6 6 18",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  chat: "M4.5 5h15v10.5H10l-5.5 4.5zM8.5 9.5h7M8.5 12.5h4",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01",
  alert: "M12 3.5 2.5 20h19zM12 10v4.5M12 17.5h.01",
  shield: "M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6zM8.5 12l2.5 2.5 4.5-5",
  heart: "M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  chev: "M9 5l7 7-7 7",
  back: "M15 5l-7 7 7 7",
  flame: "M12 21c-4 0-6.5-2.7-6.5-6.3 0-4 3.5-6 4-10.2 2.4 1.5 3.8 3.6 4 6 1-.8 1.6-2 1.8-3.2 1.8 1.6 3.2 4.3 3.2 7.2 0 3.8-2.5 6.5-6.5 6.5z",
  copy: "M8 8h12v12H8zM4 16V4h12",
  refresh: "M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  pill: "M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7zM7 7l7 7",
  edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  wifi: "M2 8.5a15 15 0 0 1 20 0M5.5 12a10 10 0 0 1 13 0M9 15.5a5 5 0 0 1 6 0M12 19h.01",
  pot: "M3 10h18M5 10v7a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-7M9 6.5c0-1 1-1.5 1-2.5M13 6.5c0-1 1-1.5 1-2.5",
  dots: "M5 12h.01M12 12h.01M19 12h.01",
  arrow: "M5 12h14M13 6l6 6-6 6",
  up: "M7 17 17 7M9 7h8v8",
  down: "M7 7l10 10M17 9v8H9",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12h.01",
  sprout: "M12 20v-8M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 14c0-3.5 2.5-5.5 7-5.5 0 3.5-2.5 5.5-7 5.5z",
  scale: "M5 20h14M12 4v16M6 8h12M6 8l-3 7a3 3 0 0 0 6 0zM18 8l-3 7a3 3 0 0 0 6 0z",
};

export default function Icon({ name, size = 22, stroke = "currentColor", label }: { name: keyof typeof P | string; size?: number; stroke?: string; label?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={name === "dots" ? 3 : 1.8}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden={label ? undefined : true} role={label ? "img" : undefined}
      aria-label={label} style={{ flex: "none" }}>
      <path d={P[name] ?? P.info} />
    </svg>
  );
}
