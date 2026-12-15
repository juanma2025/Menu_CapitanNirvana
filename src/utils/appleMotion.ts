export const APPLE_EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const APPLE_EASE_EXIT: [number, number, number, number] = [0.4, 0, 0.2, 1];

export const APPLE_SPRING_PILL = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.82,
};

export function supportsDesktopDepthBlur(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(min-width: 768px) and (pointer: fine)').matches;
}
