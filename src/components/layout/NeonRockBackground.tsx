import { useEffect } from 'react';

/**
 * Fixed Neon Red Rock Bar Mural (#ff1f32) + Center Readability Vignette + Ambient Stage Orbs.
 * Also drives interactive cursor spotlight refraction (--mx, --my) across .cn-card surfaces on desktop.
 */
export function NeonRockBackground() {
  useEffect(() => {
    const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!supportsHover) return;

    let rafId: number | null = null;
    let lastCard: HTMLElement | null = null;
    let clientX = 0;
    let clientY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const card = target?.closest('.cn-card') as HTMLElement | null;
      if (!card) return;
      lastCard = card;
      clientX = e.clientX;
      clientY = e.clientY;

      if (rafId === null) {
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          if (!lastCard) return;
          const rect = lastCard.getBoundingClientRect();
          lastCard.style.setProperty('--mx', `${clientX - rect.left}px`);
          lastCard.style.setProperty('--my', `${clientY - rect.top}px`);
        });
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div className="cn-rock-wallpaper" aria-hidden="true" />
      <div className="cn-vignette-mask" aria-hidden="true" />
      <div className="cn-ambient-layer" aria-hidden="true">
        <div className="cn-orb cn-orb-1" />
        <div className="cn-orb cn-orb-2" />
        <div className="cn-orb cn-orb-3" />
      </div>
    </>
  );
}
