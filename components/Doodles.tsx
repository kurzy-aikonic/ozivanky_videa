// Ručně kreslené prvky v pastelkovém stylu. Filtr #pastelka dělá čáru zrnitou jako od pastelky.
type P = { className?: string; style?: React.CSSProperties; color?: string };

export function CrayonFilter() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <filter id="pastelka" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feComponentTransfer in="n" result="g"><feFuncA type="discrete" tableValues="0.55 0.85 1 1" /></feComponentTransfer>
          <feComposite in="d" in2="g" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

const base = (color: string) => ({ fill: 'none', stroke: color, strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, filter: 'url(#pastelka)' });

export function Sun({ className, style, color = '#F2A51A' }: P) {
  return (
    <svg viewBox="0 0 120 120" className={className} style={style} aria-hidden="true">
      <g {...base(color)}>
        <path d="M60 40c11-1 20 8 20 19s-8 21-20 21-21-9-20-21 9-18 20-19z" fill={color} fillOpacity=".55" />
        <path d="M60 8v18M60 94v18M8 60h18M94 60h18M22 22l13 13M85 85l13 13M98 22 85 35M35 85 22 98" />
      </g>
    </svg>
  );
}
export function Star({ className, style, color = '#F2A51A' }: P) {
  return (
    <svg viewBox="0 0 60 60" className={className} style={style} aria-hidden="true">
      <path {...base(color)} strokeWidth={4} d="M30 6l6 16 17 1-13 11 5 17-15-10-15 10 5-17L7 23l17-1z" fill={color} fillOpacity=".35" />
    </svg>
  );
}
export function Heart({ className, style, color = '#E0662B' }: P) {
  return (
    <svg viewBox="0 0 60 56" className={className} style={style} aria-hidden="true">
      <path {...base(color)} strokeWidth={4} d="M30 50C14 38 6 30 7 19c1-8 9-13 16-11 4 1 6 4 7 7 1-4 4-7 9-8 7-1 14 5 13 13-1 12-10 20-22 30z" fill={color} fillOpacity=".3" />
    </svg>
  );
}
export function Cloud({ className, style, color = '#5B8FD0' }: P) {
  return (
    <svg viewBox="0 0 140 70" className={className} style={style} aria-hidden="true">
      <path {...base(color)} strokeWidth={4} d="M22 58c-12 0-17-14-7-20-2-12 12-20 22-13 5-14 27-15 33-2 9-7 24-2 24 10 13 0 19 16 8 23-6 3-60 2-80 2z" />
    </svg>
  );
}
export function Arrow({ className, style, color = '#1F2A44' }: P) {
  return (
    <svg viewBox="0 0 160 80" className={className} style={style} aria-hidden="true">
      <g {...base(color)} strokeWidth={4}>
        <path d="M8 52c30-34 82-44 132-18" />
        <path d="M118 18l24 16-26 10" />
      </g>
    </svg>
  );
}
export function Squiggle({ className, style, color = '#E0662B' }: P) {
  return (
    <svg viewBox="0 0 300 24" preserveAspectRatio="none" className={className} style={style} aria-hidden="true">
      <path {...base(color)} strokeWidth={6} d="M4 16c30-10 50 6 80-2s50-8 80 0 60 4 90-4 30 2 42 0" />
    </svg>
  );
}
export function Tape({ className, style }: P) {
  return (
    <svg viewBox="0 0 110 36" className={className} style={style} aria-hidden="true">
      <path d="M4 8l100-4 2 26-100 4z" fill="#F4E7B8" fillOpacity=".85" />
    </svg>
  );
}
export function Pencil({ className, style, color = '#1F2A44' }: P) {
  return (
    <svg viewBox="0 0 60 60" className={className} style={style} aria-hidden="true">
      <g {...base(color)} strokeWidth={4}><path d="M12 48l4-14 26-26 10 10-26 26z" /><path d="M36 14l10 10M12 48l14-4" /></g>
    </svg>
  );
}
export function Book({ className, style, color = '#1F2A44' }: P) {
  return (
    <svg viewBox="0 0 60 60" className={className} style={style} aria-hidden="true">
      <g {...base(color)} strokeWidth={4}><path d="M30 16c-8-6-18-6-24-4v34c6-2 16-2 24 4 8-6 18-6 24-4V12c-6-2-16-2-24 4zM30 16v34" /></g>
    </svg>
  );
}
export function Speaker({ className, style, color = '#1F2A44' }: P) {
  return (
    <svg viewBox="0 0 60 60" className={className} style={style} aria-hidden="true">
      <g {...base(color)} strokeWidth={4}><path d="M10 24h10l14-11v34L20 36H10z" /><path d="M42 22c4 5 4 11 0 16M48 16c8 8 8 20 0 28" /></g>
    </svg>
  );
}
export function Gift({ className, style, color = '#C2521C' }: P) {
  return (
    <svg viewBox="0 0 60 60" className={className} style={style} aria-hidden="true">
      <g {...base(color)} strokeWidth={4}><path d="M10 26h40v26H10zM7 18h46v8H7zM30 18v34" /><path d="M30 18c-6-10-16-8-13-2 2 3 8 3 13 2 6-10 16-8 13-2-2 3-8 3-13 2" /></g>
    </svg>
  );
}
export function Camera({ className, style, color = '#1F2A44' }: P) {
  return (
    <svg viewBox="0 0 60 60" className={className} style={style} aria-hidden="true">
      <g {...base(color)} strokeWidth={4}><path d="M8 20h12l4-6h12l4 6h12v28H8z" /><path d="M30 25c6 0 9 4 9 9s-4 9-9 9-9-4-9-9 3-9 9-9z" /></g>
    </svg>
  );
}
