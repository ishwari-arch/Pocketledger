import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {motion, useReducedMotion, useScroll, useSpring} from 'framer-motion';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Fixed top scroll progress bar with purple-to-teal gradient.
 */
export function ScrollProgressBar() {
  const reduced = useReducedMotion();
  const {scrollYProgress} = useScroll();
  const smoothScale = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed top-0 left-0 right-0 z-[70] h-[3px] bg-transparent"
    >
      <motion.div
        className="h-full origin-left bg-gradient-to-r from-[#7C3AED] via-[#A78BFA] to-[#2DD4BF] shadow-[0_0_12px_rgba(45,212,191,0.65)]"
        style={{scaleX: reduced ? scrollYProgress : smoothScale}}
      />
    </div>
  );
}

/**
 * Fade-up + blur-to-sharp scroll reveal with 80ms stagger support.
 * Uses only transform, opacity, and filter for smooth compositor rendering.
 */
export function ScrollReveal({
  children,
  index = 0,
  className = '',
  staggerMs = 80,
}: {
  children: ReactNode;
  index?: number;
  className?: string;
  staggerMs?: number;
}) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{opacity: 0, y: 24, filter: 'blur(8px)'}}
      whileInView={{opacity: 1, y: 0, filter: 'blur(0px)'}}
      viewport={{once: true, amount: 0.08}}
      transition={{
        duration: 0.62,
        delay: Math.min(index * (staggerMs / 1000), 0.48),
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Magnetic button with cursor-following pull and expanding click ripple.
 */
export function MagneticButton({
  children,
  className = '',
  strength = 0.24,
  onClick,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {strength?: number}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [ripples, setRipples] = useState<{id: number; x: number; y: number; size: number}[]>([]);
  const seqRef = useRef(0);

  const canMagnet = () =>
    typeof window !== 'undefined' &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
    !window.matchMedia?.('(pointer: coarse)').matches;

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!canMagnet() || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    btnRef.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    if (!btnRef.current) return;
    btnRef.current.style.transform = 'translate3d(0, 0, 0)';
  };

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (btnRef.current && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const rect = btnRef.current.getBoundingClientRect();
      seqRef.current += 1;
      const id = seqRef.current;
      const size = Math.max(rect.width, rect.height) * 2.2;
      setRipples((prev) => [
        ...prev,
        {id, x: e.clientX - rect.left, y: e.clientY - rect.top, size},
      ]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 620);
    }
    onClick?.(e);
  };

  return (
    <button
      ref={btnRef}
      {...rest}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={handleClick}
      className={`relative overflow-hidden transition-transform duration-200 ease-out will-change-transform ${className}`}
    >
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="pl-mag-ripple"
          style={{left: r.x, top: r.y, width: r.size, height: r.size}}
        />
      ))}
    </button>
  );
}

/**
 * Full-screen stacked-card section wrapper powered by GSAP ScrollTrigger.
 * As the next section scrolls up over this one, the current section smoothly
 * scales down to 0.94, fades to 0.6 opacity, and increases corner rounding.
 */
export function SectionPanel({
  id,
  zIndex,
  isLast = false,
  className = '',
  children,
}: {
  id: string;
  zIndex: number;
  isLast?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const outerRef = useRef<HTMLElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isLast) return;
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const outer = outerRef.current;
    const surface = surfaceRef.current;
    if (!outer || !surface) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        surface,
        {
          scale: 1,
          opacity: 1,
          borderRadius: '32px',
        },
        {
          scale: 0.94,
          opacity: 0.6,
          borderRadius: '36px',
          ease: 'none',
          scrollTrigger: {
            trigger: outer,
            start: 'bottom 96%',
            end: 'bottom 14%',
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        },
      );
    }, outer);

    return () => ctx.revert();
  }, [isLast]);

  return (
    <section
      ref={outerRef}
      id={`section-${id}`}
      data-section-id={id}
      style={{zIndex}}
      className={`pl-section-panel py-4 sm:py-6 ${className}`}
    >
      <div
        ref={surfaceRef}
        className="pl-section-surface w-full min-h-[calc(100svh-112px)] p-4 sm:p-7 lg:p-9"
      >
        {children}
      </div>
    </section>
  );
}
