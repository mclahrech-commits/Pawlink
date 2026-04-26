import React, { useRef, useState, useEffect } from "react";

const initialStyles = {
  left:   { transform: "translateX(-60px)", opacity: 0 },
  right:  { transform: "translateX(60px)", opacity: 0 },
  up:     { transform: "translateY(50px)", opacity: 0 },
  down:   { transform: "translateY(-50px)", opacity: 0 },
  blur:   { transform: "scale(0.98)", opacity: 0, filter: "blur(12px)" },
  scale:  { transform: "scale(0.88)", opacity: 0 },
  fade:   { opacity: 0 },
};

const activeStyle = {
  transform: "translateX(0) translateY(0) scale(1)",
  opacity: 1,
  filter: "blur(0px)",
};

const ScrollReveal = ({
  children,
  animation = "up",
  className = "",
  threshold = 0.1,
  stagger = false,
  delay = 0,
  duration = 0.8,
  easing = "cubic-bezier(0.16, 1, 0.3, 1)",
  once = true,
}) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.unobserve(el);
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, once]);

  // Stagger mode: apply incremental delays to each child
  if (stagger) {
    return (
      <div ref={ref} className={className}>
        {React.Children.map(children, (child, i) => {
          if (!React.isValidElement(child)) return child;
          const childDelay = delay + i * 0.12;
          return React.cloneElement(child, {
            ...child.props,
            style: {
              ...child.props.style,
              transition: `all ${duration}s ${easing} ${childDelay}s`,
              willChange: "transform, opacity, filter",
              ...(isVisible ? activeStyle : (initialStyles[animation] || initialStyles.up)),
            },
          });
        })}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transition: `all ${duration}s ${easing} ${delay}s`,
        willChange: "transform, opacity, filter",
        ...(isVisible ? activeStyle : (initialStyles[animation] || initialStyles.up)),
      }}
    >
      {children}
    </div>
  );
};

export default ScrollReveal;