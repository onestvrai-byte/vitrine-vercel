import { useCallback, useEffect, useRef, useState } from "react";
import { IconDroite, IconFermer, IconGauche } from "./icons";

/* Carrousel tactile + vignettes + visionneuse plein écran avec zoom */
export default function Galerie({ photos, titre }: { photos: string[]; titre: string }) {
  const piste = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [plein, setPlein] = useState<number | null>(null);

  const allerA = (i: number) => {
    const el = piste.current;
    if (!el) return;
    const n = Math.max(0, Math.min(photos.length - 1, i));
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    const el = piste.current;
    if (!el) return;
    let raf = 0;
    const surScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setIndex(Math.round(el.scrollLeft / el.clientWidth)));
    };
    el.addEventListener("scroll", surScroll, { passive: true });
    return () => el.removeEventListener("scroll", surScroll);
  }, []);

  return (
    <div className="galerie">
      <div className="galerie-cadre">
        <div className="galerie-piste" ref={piste}>
          {photos.map((src, i) => (
            <button key={src} className="galerie-diapo" onClick={() => setPlein(i)} aria-label={`Agrandir la photo ${i + 1}`}>
              <img src={src} alt={`${titre} — photo ${i + 1}`} loading={i === 0 ? "eager" : "lazy"} draggable={false} />
            </button>
          ))}
        </div>
        <span className="galerie-compteur">{index + 1} / {photos.length}</span>
        <button className="galerie-fleche g" onClick={() => allerA(index - 1)} aria-label="Photo précédente"><IconGauche size={20} /></button>
        <button className="galerie-fleche d" onClick={() => allerA(index + 1)} aria-label="Photo suivante"><IconDroite size={20} /></button>
      </div>

      <div className="galerie-vignettes">
        {photos.map((src, i) => (
          <button key={src} className={"vignette" + (i === index ? " active" : "")} onClick={() => allerA(i)} aria-label={`Voir la photo ${i + 1}`}>
            <img src={src} alt="" loading="lazy" />
          </button>
        ))}
      </div>

      {plein !== null && (
        <Visionneuse photos={photos} titre={titre} depart={plein}
          onFermer={(i) => { setPlein(null); allerA(i); }} />
      )}
    </div>
  );
}

function Visionneuse({ photos, titre, depart, onFermer }: {
  photos: string[]; titre: string; depart: number; onFermer: (i: number) => void;
}) {
  const [i, setI] = useState(depart);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const toucher = useRef({ x: 0, y: 0, ox: 50, oy: 50, dernier: 0 });
  const img = useRef<HTMLImageElement>(null);

  const changer = useCallback((d: number) => {
    setZoom(null);
    setI((v) => (v + d + photos.length) % photos.length);
  }, [photos.length]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const clavier = (e: KeyboardEvent) => {
      if (e.key === "Escape") onFermer(i);
      if (e.key === "ArrowLeft") changer(-1);
      if (e.key === "ArrowRight") changer(1);
    };
    window.addEventListener("keydown", clavier);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", clavier); };
  }, [i, changer, onFermer]);

  const basculerZoom = (cx: number, cy: number) => {
    if (zoom) { setZoom(null); return; }
    const r = img.current?.getBoundingClientRect();
    if (!r) return;
    setZoom({ x: ((cx - r.left) / r.width) * 100, y: ((cy - r.top) / r.height) * 100 });
  };

  const debut = (e: React.TouchEvent) => {
    const t = e.touches[0];
    toucher.current = { ...toucher.current, x: t.clientX, y: t.clientY, ox: zoom?.x ?? 50, oy: zoom?.y ?? 50 };
  };
  const deplacer = (e: React.TouchEvent) => {
    if (!zoom || !img.current) return;
    const t = e.touches[0];
    const r = img.current.getBoundingClientRect();
    const k = toucher.current;
    setZoom({
      x: Math.max(0, Math.min(100, k.ox - ((t.clientX - k.x) / r.width) * 100)),
      y: Math.max(0, Math.min(100, k.oy - ((t.clientY - k.y) / r.height) * 100)),
    });
  };
  const fin = (e: React.TouchEvent) => {
    const t = e.changedTouches[0];
    const k = toucher.current;
    const dx = t.clientX - k.x, dy = t.clientY - k.y;
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      const maintenant = Date.now();
      if (maintenant - k.dernier < 300) { basculerZoom(t.clientX, t.clientY); k.dernier = 0; }
      else k.dernier = maintenant;
      return;
    }
    if (zoom) return;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) changer(dx < 0 ? 1 : -1);
    else if (dy > 90) onFermer(i);
  };

  return (
    <div className="visionneuse" role="dialog" aria-modal="true" aria-label="Photo en plein écran">
      <div className="visionneuse-haut">
        <span>{titre} · {i + 1} / {photos.length}</span>
        <button className="visionneuse-fermer" onClick={() => onFermer(i)} aria-label="Fermer"><IconFermer size={26} /></button>
      </div>
      <div className={"visionneuse-scene" + (zoom ? " zoom" : "")} onTouchStart={debut} onTouchMove={deplacer} onTouchEnd={fin}>
        <button className="visionneuse-nav g" onClick={() => changer(-1)} aria-label="Photo précédente"><IconGauche size={24} /></button>
        <img
          ref={img}
          src={photos[i]}
          alt={`${titre} — photo ${i + 1}`}
          draggable={false}
          onDoubleClick={(e) => basculerZoom(e.clientX, e.clientY)}
          style={zoom ? { transform: "scale(2.4)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        />
        <button className="visionneuse-nav d" onClick={() => changer(1)} aria-label="Photo suivante"><IconDroite size={24} /></button>
      </div>
      <p className="visionneuse-aide">Glissez pour changer · Touchez deux fois pour zoomer</p>
    </div>
  );
}
