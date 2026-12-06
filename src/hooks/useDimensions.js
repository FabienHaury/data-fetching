import { useCallback, useEffect, useState } from 'react';

export default function useDimensions() {
  const [node, setNode] = useState(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const containerRef = useCallback(element => {
    setNode(element);
  }, []);

  useEffect(() => {
    if (!node) return undefined;

    const measure = () => {
      const rect = node.getBoundingClientRect();
      const next = {
        width: Math.max(0, Math.floor(rect.width)),
        height: Math.max(0, Math.floor(rect.height))
      };

      setDimensions(previous =>
        previous.width === next.width && previous.height === next.height
          ? previous
          : next
      );
    };

    measure();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return { ...dimensions, containerRef };
}
