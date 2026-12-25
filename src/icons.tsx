import { useId } from "react";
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

/* Emblème « cheval » en relief (variantes Éditorial / Portfolio) : pur-sang au pas, dessin original,
   rendu émaillé (dégradés, reflets, ombre portée) posé librement, sans médaillon. Aucun logo ni modèle de marque.
   Finition par défaut : sable (crinière et queue terracotta) ; « bronze » et « turquoise » restent disponibles. */
const FINITIONS = {
  turquoise: { clair: "#8fe3ec", milieu: "#1fa3b8", fonce: "#0b5f6e", loin: "#0a4f5c", criniere: "#0a4652" },
  sable: { clair: "#f4e6cf", milieu: "#d4b68e", fonce: "#9b7b54", loin: "#86683f", criniere: "#b8532d" },
  bronze: { clair: "#f3d39a", milieu: "#b07a3c", fonce: "#5b3716", loin: "#4a2c12", criniere: "#3a220d" },
};
export const Cheval = ({ size = 44, finition = "sable" }: { size?: number; finition?: keyof typeof FINITIONS }) => {
  const k = useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = FINITIONS[finition];
  const u = (n: string) => `url(#${n}${k})`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="cheval" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={`b${k}`} gradientUnits="userSpaceOnUse" cx="24" cy="15" r="24"><stop offset="0" stopColor={c.clair} /><stop offset=".45" stopColor={c.milieu} /><stop offset="1" stopColor={c.fonce} /></radialGradient>
        <filter id={`o${k}`} x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx=".5" dy="1.1" stdDeviation=".7" floodColor="#2b1d12" floodOpacity=".4" /></filter>
        <filter id={`f${k}`}><feGaussianBlur stdDeviation=".55" /></filter>
        <filter id={`s${k}`}><feGaussianBlur stdDeviation="1" /></filter>
        <clipPath id={`c${k}`}><path d="M41.40 17.20 C41.22 16.57 40.83 15.63 40.40 14.80 C39.97 13.97 39.33 12.97 38.80 12.20 C38.27 11.43 37.67 10.72 37.20 10.20 C36.73 9.68 36.33 9.73 36.00 9.10 C35.67 8.47 35.45 6.35 35.20 6.40 C34.95 6.45 34.80 8.57 34.50 9.40 C34.20 10.23 33.88 10.50 33.40 11.40 C32.92 12.30 32.40 13.50 31.60 14.80 C30.80 16.10 29.70 18.33 28.60 19.20 C27.50 20.07 26.27 19.85 25.00 20.00 C23.73 20.15 22.30 20.17 21.00 20.10 C19.70 20.03 18.30 19.52 17.20 19.60 C16.10 19.68 15.10 20.07 14.40 20.60 C13.70 21.13 13.25 21.97 13.00 22.80 C12.75 23.63 12.75 24.67 12.90 25.60 C13.05 26.53 13.63 27.57 13.90 28.40 C14.17 29.23 14.52 29.93 14.50 30.60 C14.48 31.27 13.90 31.60 13.80 32.40 C13.70 33.20 13.88 34.40 13.90 35.40 C13.92 36.40 13.97 37.72 13.90 38.40 C13.83 39.08 13.32 39.30 13.50 39.50 C13.68 39.70 14.72 39.82 15.00 39.60 C15.28 39.38 15.15 38.97 15.20 38.20 C15.25 37.43 15.23 35.93 15.30 35.00 C15.37 34.07 15.35 33.50 15.60 32.60 C15.85 31.70 16.30 30.38 16.80 29.60 C17.30 28.82 17.70 28.05 18.60 27.90 C19.50 27.75 20.90 28.60 22.20 28.70 C23.50 28.80 25.40 28.57 26.40 28.50 C27.40 28.43 27.80 27.82 28.20 28.30 C28.60 28.78 28.65 30.35 28.80 31.40 C28.95 32.45 29.03 33.43 29.10 34.60 C29.17 35.77 29.25 37.58 29.20 38.40 C29.15 39.22 28.60 39.30 28.80 39.50 C29.00 39.70 30.12 39.82 30.40 39.60 C30.68 39.38 30.48 39.07 30.50 38.20 C30.52 37.33 30.48 35.60 30.50 34.40 C30.52 33.20 30.45 32.00 30.60 31.00 C30.75 30.00 31.00 29.17 31.40 28.40 C31.80 27.63 32.57 27.23 33.00 26.40 C33.43 25.57 33.72 24.37 34.00 23.40 C34.28 22.43 34.47 21.40 34.70 20.60 C34.93 19.80 35.12 19.05 35.40 18.60 C35.68 18.15 36.00 17.93 36.40 17.90 C36.80 17.87 37.33 18.22 37.80 18.40 C38.27 18.58 38.73 18.85 39.20 19.00 C39.67 19.15 40.22 19.37 40.60 19.30 C40.98 19.23 41.37 18.95 41.50 18.60 C41.63 18.25 41.58 17.83 41.40 17.20 Z" /></clipPath>
      </defs>
      <g transform="translate(-8.63 -6.29) scale(1.3)">
        <ellipse cx="24" cy="40.2" rx="12.5" ry="1.3" fill="#2b1d12" opacity=".28" filter={u("s")} />
        <g filter={u("o")}>
          <path fill={c.loin} d="M36.40 9.60 C36.30 9.12 36.80 6.95 37.00 7.00 C37.20 7.05 37.70 9.47 37.60 9.90 C37.50 10.33 36.50 10.08 36.40 9.60 Z" />
          <path fill={c.loin} d="M18.00 27.60 C17.83 28.00 19.30 29.60 19.60 30.60 C19.90 31.60 19.83 32.60 19.80 33.60 C19.77 34.60 19.47 35.77 19.40 36.60 C19.33 37.43 19.47 38.12 19.40 38.60 C19.33 39.08 18.82 39.33 19.00 39.50 C19.18 39.67 20.22 39.85 20.50 39.60 C20.78 39.35 20.62 38.70 20.70 38.00 C20.78 37.30 20.88 36.33 21.00 35.40 C21.12 34.47 21.40 33.40 21.40 32.40 C21.40 31.40 21.13 30.10 21.00 29.40 C20.87 28.70 21.10 28.50 20.60 28.20 C20.10 27.90 18.17 27.20 18.00 27.60 Z" />
          <path fill={c.loin} d="M29.60 27.60 C29.47 28.10 30.40 29.87 31.00 30.60 C31.60 31.33 32.57 31.60 33.20 32.00 C33.83 32.40 34.40 32.57 34.80 33.00 C35.20 33.43 35.33 34.40 35.60 34.60 C35.87 34.80 36.30 34.53 36.40 34.20 C36.50 33.87 36.50 33.13 36.20 32.60 C35.90 32.07 35.17 31.47 34.60 31.00 C34.03 30.53 33.27 30.37 32.80 29.80 C32.33 29.23 32.33 27.97 31.80 27.60 C31.27 27.23 29.73 27.10 29.60 27.60 Z" />
          <path fill={u("b")} d="M41.40 17.20 C41.22 16.57 40.83 15.63 40.40 14.80 C39.97 13.97 39.33 12.97 38.80 12.20 C38.27 11.43 37.67 10.72 37.20 10.20 C36.73 9.68 36.33 9.73 36.00 9.10 C35.67 8.47 35.45 6.35 35.20 6.40 C34.95 6.45 34.80 8.57 34.50 9.40 C34.20 10.23 33.88 10.50 33.40 11.40 C32.92 12.30 32.40 13.50 31.60 14.80 C30.80 16.10 29.70 18.33 28.60 19.20 C27.50 20.07 26.27 19.85 25.00 20.00 C23.73 20.15 22.30 20.17 21.00 20.10 C19.70 20.03 18.30 19.52 17.20 19.60 C16.10 19.68 15.10 20.07 14.40 20.60 C13.70 21.13 13.25 21.97 13.00 22.80 C12.75 23.63 12.75 24.67 12.90 25.60 C13.05 26.53 13.63 27.57 13.90 28.40 C14.17 29.23 14.52 29.93 14.50 30.60 C14.48 31.27 13.90 31.60 13.80 32.40 C13.70 33.20 13.88 34.40 13.90 35.40 C13.92 36.40 13.97 37.72 13.90 38.40 C13.83 39.08 13.32 39.30 13.50 39.50 C13.68 39.70 14.72 39.82 15.00 39.60 C15.28 39.38 15.15 38.97 15.20 38.20 C15.25 37.43 15.23 35.93 15.30 35.00 C15.37 34.07 15.35 33.50 15.60 32.60 C15.85 31.70 16.30 30.38 16.80 29.60 C17.30 28.82 17.70 28.05 18.60 27.90 C19.50 27.75 20.90 28.60 22.20 28.70 C23.50 28.80 25.40 28.57 26.40 28.50 C27.40 28.43 27.80 27.82 28.20 28.30 C28.60 28.78 28.65 30.35 28.80 31.40 C28.95 32.45 29.03 33.43 29.10 34.60 C29.17 35.77 29.25 37.58 29.20 38.40 C29.15 39.22 28.60 39.30 28.80 39.50 C29.00 39.70 30.12 39.82 30.40 39.60 C30.68 39.38 30.48 39.07 30.50 38.20 C30.52 37.33 30.48 35.60 30.50 34.40 C30.52 33.20 30.45 32.00 30.60 31.00 C30.75 30.00 31.00 29.17 31.40 28.40 C31.80 27.63 32.57 27.23 33.00 26.40 C33.43 25.57 33.72 24.37 34.00 23.40 C34.28 22.43 34.47 21.40 34.70 20.60 C34.93 19.80 35.12 19.05 35.40 18.60 C35.68 18.15 36.00 17.93 36.40 17.90 C36.80 17.87 37.33 18.22 37.80 18.40 C38.27 18.58 38.73 18.85 39.20 19.00 C39.67 19.15 40.22 19.37 40.60 19.30 C40.98 19.23 41.37 18.95 41.50 18.60 C41.63 18.25 41.58 17.83 41.40 17.20 Z" />
        </g>
        <g clipPath={u("c")}>
          <ellipse cx="22" cy="20.6" rx="8.5" ry="1.6" fill="#fff" opacity=".55" filter={u("f")} />
          <ellipse cx="38.6" cy="13.6" rx=".9" ry="3.4" transform="rotate(-38 38.6 13.6)" fill="#fff" opacity=".55" filter={u("f")} />
          <ellipse cx="37.4" cy="17.4" rx="2.2" ry="1.2" fill="#000" opacity=".2" filter={u("f")} />
          <ellipse cx="22" cy="29.4" rx="11" ry="1.8" fill="#000" opacity=".25" filter={u("f")} />
        </g>
        <path fill="none" stroke={c.criniere} strokeWidth="1.2" strokeLinecap="round" d="M13.40 21.20 C12.93 21.43 11.33 21.83 10.60 22.60 C9.87 23.37 9.33 24.67 9.00 25.80 C8.67 26.93 8.57 28.27 8.60 29.40 C8.63 30.53 9.10 32.07 9.20 32.60" />
        <path fill="none" stroke={c.criniere} strokeWidth=".85" strokeLinecap="round" d="M13.20 22.40 C12.87 22.77 11.63 23.70 11.20 24.60 C10.77 25.50 10.63 26.73 10.60 27.80 C10.57 28.87 10.93 30.47 11.00 31.00" />
        <path fill="none" stroke={c.criniere} strokeWidth="1" strokeLinecap="round" transform="translate(-0.6 -0.1)" d="M34.60 9.80 C34.37 10.13 33.70 11.00 33.20 11.80 C32.70 12.60 32.13 13.63 31.60 14.60 C31.07 15.57 30.50 16.83 30.00 17.60 C29.50 18.37 28.83 18.93 28.60 19.20" />
        <ellipse cx="37" cy="12.5" rx=".6" ry=".45" fill="#14110e" />
        <circle cx="37.15" cy="12.35" r=".17" fill="#fff" />
        <path fill="none" stroke={c.loin} strokeWidth=".4" strokeLinecap="round" d="M40.4 17.6 q.6 -.5 .9 .3" />
      </g>
    </svg>
  );
};

/* Emblème abstrait « galet » (variantes Éditorial / Portfolio) : disque sable bombé, horizon terracotta,
   arc fin en orbite. Non figuratif, aucun logo ni modèle de marque. Classe « cheval » conservée pour
   réutiliser taille, ombre et tour au toucher. */
export const Galet = ({ size = 44 }: { size?: number }) => {
  const k = useId().replace(/[^a-zA-Z0-9]/g, "");
  const u = (n: string) => `url(#${n}${k})`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="cheval galet" style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id={`g${k}`} cx="36%" cy="30%" r="80%"><stop offset="0" stopColor="#f6ead6" /><stop offset=".55" stopColor="#dcc19c" /><stop offset="1" stopColor="#b8976b" /></radialGradient>
        <linearGradient id={`t${k}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d06a3f" /><stop offset="1" stopColor="#9c4424" /></linearGradient>
        <filter id={`o${k}`} x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx=".4" dy="1.2" stdDeviation="1.1" floodColor="#2b1d12" floodOpacity=".32" /></filter>
        <clipPath id={`c${k}`}><circle cx="24" cy="24" r="17" /></clipPath>
      </defs>
      <g filter={u("o")}>
        <circle cx="24" cy="24" r="17" fill={u("g")} />
        <g clipPath={u("c")}>
          <circle cx="24" cy="44" r="15" fill={u("t")} />
          <ellipse cx="18" cy="15" rx="7" ry="4" fill="#fff" opacity=".35" transform="rotate(-25 18 15)" />
        </g>
      </g>
      <circle cx="24" cy="24" r="21.5" fill="none" stroke="#b8532d" strokeWidth=".8" strokeDasharray="40 95" strokeLinecap="round" transform="rotate(-120 24 24)" />
    </svg>
  );
};

/* Emblème « Mme H · rose dragée » (variantes Éditorial / Portfolio) : lavis d'aquarelle rose dragée
   et calligraphie « Mme H » (police Great Vibes, licence libre OFL, auto-hébergée). Dessin original. */
export const MmeHDragee = ({ hauteur = 40 }: { hauteur?: number }) => {
  const k = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg height={hauteur} width={hauteur * 1.5} viewBox="0 0 72 48" aria-hidden="true" className="mmeh" style={{ overflow: "visible" }}>
      <defs>
        <filter id={`w${k}`} x="-20%" y="-30%" width="140%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="21" />
          <feDisplacementMap in="SourceGraphic" scale="4" />
          <feGaussianBlur stdDeviation=".55" />
        </filter>
      </defs>
      <ellipse cx="36" cy="24" rx="31" ry="16" fill="#f8cbd8" opacity=".95" filter={`url(#w${k})`} />
      <ellipse cx="37" cy="25" rx="23" ry="10" fill="#f2adc1" opacity=".55" filter={`url(#w${k})`} />
      <text x="36" y="29" textAnchor="middle" fontFamily="'Vitrine Script', cursive" fontSize="18"
        fill="#3d2430" stroke="#3d2430" strokeWidth=".32" strokeLinejoin="round">Mme H</text>
    </svg>
  );
};

/* Menu burger (≡) — trois traits fins, le dernier plus court */
export const IconMenu = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <path d="M3.5 7h17M3.5 12h17M3.5 17h11" />
  </svg>
);
