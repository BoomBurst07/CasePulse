import React, { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type HTMLMotionProps,
} from "motion/react";

/**
 * Shared editorial motion curves and spring physics.
 * GPU-composited properties only: transform, opacity, clip-path.
 */
export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const EDITORIAL_SPRING = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.9,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: "some" as const,
};

interface EditorialRevealProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  y?: number;
  /** Use subtle vertical clip-path wipe instead of vertical slide */
  clipReveal?: boolean;
  /** Animate immediately on mount instead of waiting for viewport entry */
  immediate?: boolean;
}

export function EditorialReveal({
  children,
  delay = 0,
  duration = 0.42,
  y = 12,
  clipReveal = false,
  immediate = false,
  className = "",
  ...rest
}: EditorialRevealProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <div className={className} {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
        {children}
      </div>
    );
  }

  const hiddenState = clipReveal
    ? { opacity: 0, clipPath: "inset(0 0 18% 0)", y: 8 }
    : { opacity: 0, y };

  const visibleState = clipReveal
    ? { opacity: 1, clipPath: "inset(0 0 0% 0)", y: 0 }
    : { opacity: 1, y: 0 };

  return (
    <motion.div
      initial={hiddenState}
      {...(immediate
        ? { animate: visibleState }
        : { whileInView: visibleState, viewport: VIEWPORT_ONCE })}
      transition={{ duration, delay, ease: EDITORIAL_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  stagger?: number;
  delayChildren?: number;
  immediate?: boolean;
}

export function StaggerGroup({
  children,
  stagger = 0.045,
  delayChildren = 0.02,
  immediate = false,
  className = "",
  ...rest
}: StaggerGroupProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <div className={className} {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      {...(immediate
        ? { animate: "visible" }
        : { whileInView: "visible", viewport: VIEWPORT_ONCE })}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  y?: number;
  duration?: number;
}

export function StaggerItem({
  children,
  y = 10,
  duration = 0.34,
  className = "",
  ...rest
}: StaggerItemProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return (
      <div className={className} {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration, ease: EDITORIAL_EASE },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface PageTransitionProps {
  routeKey: string;
  children: React.ReactNode;
  className?: string;
}

export function PageTransition({
  routeKey,
  children,
  className = "",
}: PageTransitionProps) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
  "aria-label"?: string;
}

/**
 * Tabular-nums counter that mutates textContent directly inside the animation
 * frame callback to avoid React re-renders on every tick.
 */
export function AnimatedNumber({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 0.45,
  className = "",
  "aria-label": ariaLabel,
}: AnimatedNumberProps) {
  const reduced = useReducedMotion();
  const motionVal = useMotionValue(reduced ? value : 0);
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const renderText = (num: number) =>
      `${prefix}${num.toFixed(decimals)}${suffix}`;

    if (reduced) {
      motionVal.set(value);
      el.textContent = renderText(value);
      return;
    }

    const controls = animate(motionVal, value, {
      duration,
      ease: EDITORIAL_EASE,
      onUpdate: (latest) => {
        if (spanRef.current) {
          spanRef.current.textContent = renderText(latest);
        }
      },
    });

    return () => controls.stop();
  }, [value, decimals, prefix, suffix, duration, reduced, motionVal]);

  return (
    <span
      ref={spanRef}
      aria-label={ariaLabel}
      className={`tabular-nums ${className}`}
    >
      {`${prefix}${value.toFixed(decimals)}${suffix}`}
    </span>
  );
}
