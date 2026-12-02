"use client";

import React, { useEffect, useRef, ElementType, ReactNode } from "react";
import { usePathname } from "next/navigation";

export interface ScrollRevealProps {
  children: ReactNode;
  variant?: "fade-up" | "card" | "fade-in" | "slide-left" | "slide-right" | "scale";
  delay?: number;
  duration?: number;
  className?: string;
  as?: ElementType;
  style?: React.CSSProperties;
}

/**
 * ScrollReveal wrapper component for animating any element when it enters the viewport.
 */
export function ScrollReveal({
  children,
  variant = "fade-up",
  delay = 0,
  duration,
  className = "",
  as: Component = "div",
  style,
  ...props
}: ScrollRevealProps & React.HTMLAttributes<HTMLElement>) {
  const customStyle: React.CSSProperties = {
    ...style,
    ...(delay > 0 ? { transitionDelay: `${delay}ms` } : {}),
    ...(duration ? { transitionDuration: `${duration}ms` } : {}),
  };

  return (
    <Component
      data-reveal={variant}
      data-reveal-delay={delay > 0 ? delay : undefined}
      className={className}
      style={customStyle}
      {...props}
    >
      {children}
    </Component>
  );
}

/**
 * Global ScrollRevealProvider:
 * Uses a single, high-performance IntersectionObserver to detect elements with [data-reveal]
 * and reveal them with smooth easing as the user scrolls.
 * Also automatically staggers children inside [data-reveal-group] containers.
 */
export function ScrollRevealProvider() {
  const pathname = usePathname();
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    document.documentElement.classList.add("js-reveal");

    const applyReveal = (target: HTMLElement) => {
      if (target.dataset.revealed === "true") return;

      const group = target.closest<HTMLElement>("[data-reveal-group]");
      if (group && !target.dataset.revealDelay) {
        const siblings = Array.from(group.querySelectorAll<HTMLElement>("[data-reveal]"));
        const index = siblings.indexOf(target);
        if (index > 0) {
          const stagger = parseInt(group.dataset.revealStagger || "40", 10);
          const cappedDelay = Math.min(index * Math.min(stagger, 45), 180);
          target.style.transitionDelay = `${cappedDelay}ms`;
        }
      }

      target.dataset.revealed = "true";
      target.classList.add("is-revealed");
    };

    const handleIntersect: IntersectionObserverCallback = (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target as HTMLElement;
          applyReveal(target);
          obs.unobserve(target);
        }
      });
    };

    observerRef.current = new IntersectionObserver(handleIntersect, {
      root: null,
      rootMargin: "80px 0px 40px 0px",
      threshold: 0.02,
    });

    const observeElements = (root: ParentNode = document) => {
      const elements = root.querySelectorAll<HTMLElement>(
        '[data-reveal]:not([data-revealed="true"])'
      );
      if (elements.length === 0) return;

      const vh = window.innerHeight;
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh + 40 && rect.bottom > 0) {
          applyReveal(el);
        } else {
          observerRef.current?.observe(el);
        }
      });
    };

    observeElements();

    let rafId: number | null = null;
    const mutationObserver = new MutationObserver((mutations) => {
      let hasNewNodes = false;
      for (const m of mutations) {
        if (m.addedNodes.length > 0) {
          hasNewNodes = true;
          break;
        }
      }
      if (!hasNewNodes || rafId !== null) return;

      rafId = requestAnimationFrame(() => {
        rafId = null;
        observeElements();
      });
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observerRef.current?.disconnect();
      mutationObserver.disconnect();
    };
  }, [pathname]);

  return null;
}

