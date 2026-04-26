import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Custom hook for scroll-triggered reveal animations using Intersection Observer.
 * Returns a ref to attach to the element and an `isVisible` boolean.
 *
 * @param {Object} options
 * @param {number} options.threshold - % of element visible to trigger (0-1)
 * @param {string} options.rootMargin - margin around root
 * @param {boolean} options.triggerOnce - only trigger once (default true)
 */
export function useScrollReveal({
  threshold = 0.15,
  rootMargin = '0px 0px -60px 0px',
  triggerOnce = true,
} = {}) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (triggerOnce) {
            observer.unobserve(element);
          }
        } else if (!triggerOnce) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin, triggerOnce]);

  return [ref, isVisible];
}

/**
 * Hook for parallax scroll effect.
 * Returns a ref and a style object with transform applied.
 *
 * @param {number} speed - Parallax speed multiplier (0.1 = subtle, 0.5 = strong)
 */
export function useParallax(speed = 0.15) {
  const ref = useRef(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      // Calculate how far element center is from viewport center
      const elementCenter = rect.top + rect.height / 2;
      const viewportCenter = windowHeight / 2;
      const distance = elementCenter - viewportCenter;
      setOffset(distance * speed);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // initial
    return () => window.removeEventListener('scroll', handleScroll);
  }, [speed]);

  return [ref, { transform: `translateY(${offset}px)`, willChange: 'transform' }];
}

/**
 * Hook that returns the scroll progress (0-1) through the page.
 */
export function useScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return progress;
}

/**
 * Hook to stagger children animations.
 * Returns a ref and a function to get delay for each child index.
 */
export function useStaggerReveal({
  threshold = 0.1,
  rootMargin = '0px 0px -40px 0px',
  staggerDelay = 0.1,
} = {}) {
  const [containerRef, isVisible] = useScrollReveal({ threshold, rootMargin });

  const getDelay = useCallback(
    (index) => ({
      transitionDelay: isVisible ? `${index * staggerDelay}s` : '0s',
    }),
    [isVisible, staggerDelay]
  );

  return [containerRef, isVisible, getDelay];
}
