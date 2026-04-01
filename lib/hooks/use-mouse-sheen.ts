import { useState, useEffect, useCallback } from 'react';

/**
 * A hook to generate a mouse-relative radial gradient sheen effect.
 * Useful for premium glassmorphic cards.
 */
export function useMouseSheen() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent | MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  }, []);

  const onMouseEnter = () => setIsHovering(true);
  const onMouseLeave = () => setIsHovering(false);

  const sheenStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    transition: 'opacity 0.3s ease',
    opacity: isHovering ? 1 : 0,
    background: `radial-gradient(400px circle at ${mousePos.x}px ${mousePos.y}px, rgba(255,255,255,0.08), transparent 40%)`,
    zIndex: 1,
  };

  return {
    sheenProps: {
      onMouseMove: handleMouseMove,
      onMouseEnter,
      onMouseLeave,
    },
    sheenStyle,
  };
}
