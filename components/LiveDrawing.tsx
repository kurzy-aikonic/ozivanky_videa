'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

type Props = { name: string; alt: string; sizes: string; priority?: boolean; toggle?: boolean };

// Kresba na papíře, která po zobrazení ožije. Bez JavaScriptu a při omezeném pohybu zůstane obrázek.
export default function LiveDrawing({ name, alt, sizes, priority = false, toggle = false }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [live, setLive] = useState(false);

  function play() { video.current?.play().catch(() => setLive(false)); }
  function rest() { const v = video.current; if (!v) return; v.pause(); v.currentTime = 0; setLive(false); }

  useEffect(() => {
    const el = box.current; const v = video.current;
    if (!el || !v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) stopped.current = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(([e]) => {
      clearTimeout(timer);
      if (e.isIntersecting && !stopped.current) timer = setTimeout(play, toggle ? 1400 : 250);
      else v.pause();
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { clearTimeout(timer); io.disconnect(); };
  }, [toggle]);

  function choose(on: boolean) { stopped.current = !on; if (on) play(); else rest(); }

  return (
    <div className="live" ref={box}>
      <div className="paper">
        <Image src={`/kresby/${name}.webp`} alt={alt} width={1600} height={1132} sizes={sizes}
          {...(priority ? { loading: 'eager' as const, fetchPriority: 'high' as const } : {})} />
        <video ref={video} className={live ? 'on' : ''} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
          width={1120} height={792} onPlaying={() => setLive(true)}>
          <source src={`/kresby/${name}.mp4`} type="video/mp4" />
        </video>
      </div>
      {toggle ? (
        <div className="switch" role="group" aria-label="Ukázka kresby">
          <button type="button" aria-pressed={!live} onClick={() => choose(false)}>Na papíře</button>
          <button type="button" aria-pressed={live} onClick={() => choose(true)}>Ve videu</button>
        </div>
      ) : (
        <button type="button" className="playpause" onClick={() => choose(!live)} aria-label={live ? `Zastavit pohyb: ${alt}` : `Rozhýbat: ${alt}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{live ? <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /> : <path d="M8 4.6v14.8L19.5 12z" />}</svg>
        </button>
      )}
    </div>
  );
}
