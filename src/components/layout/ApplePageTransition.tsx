import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { type ReactNode, useMemo } from 'react';

export const APPLE_EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const APPLE_EASE_EXIT: [number, number, number, number] = [0.4, 0, 0.2, 1];

export const APPLE_SPRING_PILL = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
  mass: 0.82,
};

export type RouteSceneVariant = 'landing' | 'menu' | 'default';

interface AppleRouteSceneProps {
  variant: RouteSceneVariant;
  children: ReactNode;
  className?: string;
}

function supportsDesktopDepthBlur(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(min-width: 768px) and (pointer: fine)').matches;
}

export function AppleRouteScene({ variant, children, className }: AppleRouteSceneProps) {
  const prefersReduced = useReducedMotion();

  const variants = useMemo<Variants>(() => {
    if (prefersReduced) {
      return {
        initial: { opacity: 0 },
        animate: {
          opacity: 1,
          transition: { duration: 0.18, ease: 'easeOut' },
        },
        exit: {
          opacity: 0,
          transition: { duration: 0.14, ease: 'easeIn' },
        },
      };
    }

    const useDesktopBlur = supportsDesktopDepthBlur();

    if (variant === 'landing') {
      return {
        initial: {
          opacity: 0,
          scale: 0.972,
          y: 16,
        },
        animate: {
          opacity: 1,
          scale: 1,
          y: 0,
          transition: {
            duration: 0.56,
            ease: APPLE_EASE_OUT,
          },
          transitionEnd: {
            transform: 'none',
          },
        },
        exit: {
          opacity: 0,
          scale: 0.945,
          y: -22,
          ...(useDesktopBlur ? { filter: 'blur(7px)' } : {}),
          transition: {
            duration: 0.28,
            ease: APPLE_EASE_EXIT,
          },
        },
      };
    }

    if (variant === 'menu') {
      // Never leave filter or transform set after arrival so sticky SlimMenuBar stays native
      return {
        initial: {
          opacity: 0,
          scale: 0.986,
          y: 22,
        },
        animate: {
          opacity: 1,
          scale: 1,
          y: 0,
          transition: {
            duration: 0.42,
            ease: APPLE_EASE_OUT,
          },
          transitionEnd: {
            transform: 'none',
          },
        },
        exit: {
          opacity: 0,
          scale: 0.985,
          y: 14,
          transition: {
            duration: 0.22,
            ease: APPLE_EASE_EXIT,
          },
        },
      };
    }

    return {
      initial: {
        opacity: 0,
        y: 12,
      },
      animate: {
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.32,
          ease: APPLE_EASE_OUT,
        },
        transitionEnd: {
          transform: 'none',
        },
      },
      exit: {
        opacity: 0,
        y: -10,
        transition: {
          duration: 0.18,
          ease: APPLE_EASE_EXIT,
        },
      },
    };
  }, [prefersReduced, variant]);

  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ transformOrigin: '50% 24%' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
