/* Icônes au trait (style « outline »), sans dépendance externe */
type P = { size?: number };
const base = (size = 24) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none",
  stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const IconSac = ({ size }: P) => (
  <svg {...base(size)}><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
);
export const IconChaussure = ({ size }: P) => (
  <svg {...base(size)}><path d="M3 16v-5l4-1 3 3 5 1 5 2v2H3z" /><path d="M3 18h18" /><path d="M10 13l1-2" /></svg>
);
export const IconAvis = ({ size }: P) => (
  <svg {...base(size)}><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9L12 3z" /></svg>
);
export const IconBulle = ({ size }: P) => (
  <svg {...base(size)}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" /></svg>
);
export const IconRetour = ({ size }: P) => (
  <svg {...base(size)}><path d="M15 18l-6-6 6-6" /></svg>
);
export const IconFermer = ({ size }: P) => (
  <svg {...base(size)}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const IconGauche = IconRetour;
export const IconDroite = ({ size }: P) => (
  <svg {...base(size)}><path d="M9 6l6 6-6 6" /></svg>
);
export const IconHorloge = ({ size }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
);
export const IconPartager = ({ size }: P) => (
  <svg {...base(size)}><path d="M12 3v12" /><path d="M8 7l4-4 4 4" /><path d="M5 12v7h14v-7" /></svg>
);
export const IconTikTok = ({ size }: P) => (
  <svg {...base(size)}><path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5" /><path d="M14 4c.5 2.5 2.3 4 5 4" /></svg>
);
export const IconSnap = ({ size }: P) => (
  <svg {...base(size)}><path d="M12 3c3 0 5 2.2 5 5v2.5l2 .8-1.6 1.4c.6 1.6 1.8 2.6 3.1 3-1 .9-2.4.9-3 1.1-.3.8-.4 1.4-1.4 1.2-1.4-.2-2.2 1-4.1 1s-2.7-1.2-4.1-1c-1 .2-1.1-.4-1.4-1.2-.6-.2-2-.2-3-1.1 1.3-.4 2.5-1.4 3.1-3L5 11.3l2-.8V8c0-2.8 2-5 5-5z" /></svg>
);
export const IconWhatsApp = ({ size = 22 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.87 9.87 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.9 9.9 0 0 0 12.04 2zm5.8 14.03c-.24.68-1.42 1.31-1.96 1.36-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.93-4.36-.15-.19-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.83 2.01.9 2.15.07.15.12.32.02.51-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.3-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.36 1.46.29.15.46.12.63-.07.17-.19.73-.85.92-1.15.19-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.15.49.22.56.34.07.12.07.7-.17 1.38z" />
  </svg>
);

export const IconLoupe = ({ size }: P) => (
  <svg {...base(size)}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
);
export const IconAppareil = ({ size }: P) => (
  <svg {...base(size)}><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z" /><circle cx="12" cy="13.2" r="3.6" /></svg>
);
export const IconCrayon = ({ size }: P) => (
  <svg {...base(size)}><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z" /><path d="M14.5 6.5l3 3" /></svg>
);
export const IconMaison = ({ size }: P) => (
  <svg {...base(size)}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /></svg>
);
export const IconCintre = ({ size }: P) => (
  <svg {...base(size)}><path d="M12 7a2 2 0 1 1 2-2" /><path d="M12 7v1.5L3.5 15a1.5 1.5 0 0 0 .9 2.7h15.2a1.5 1.5 0 0 0 .9-2.7L12 8.5" /></svg>
);

/* Emblème « éventail » : semelles stylisées disposées en rosace,
   dans la palette relevée sur la photo d'inspiration (sans logo ni marque). */
const PALETTE_EVENTAIL = ["#eef0ec", "#aac6d4", "#1373bb", "#26282d", "#a8683f", "#532231", "#e4a224", "#e7d8a1", "#5e6063"];

export const Eventail = ({ size = 44 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    {PALETTE_EVENTAIL.map((c, i) => (
      <rect
        key={c}
        x="21" y="2.5" width="6" height="17" rx="3"
        fill={c}
        stroke="rgba(251,246,239,0.55)" strokeWidth="0.6"
        transform={`rotate(${(360 / PALETTE_EVENTAIL.length) * i} 24 24)`}
      />
    ))}
    <circle cx="24" cy="24" r="2.2" fill="#d8b48a" />
  </svg>
);
