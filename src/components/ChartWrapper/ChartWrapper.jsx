import useDimensions from '../../hooks/useDimensions';
import './ChartWrapper.css';

export default function ChartWrapper({ children, className = '' }) {
  const { width, height, containerRef } = useDimensions();

  return (
    <div className={`chart-wrapper ${className}`} ref={containerRef}>
      {width > 0 && height > 0
        ? children({ width, height })
        : <div className="chart-wrapper__placeholder">Preparing chart…</div>}
    </div>
  );
}
