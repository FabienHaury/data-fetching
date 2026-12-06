import './TemperatureLegend.css';

export default function TemperatureLegend({ min, max }) {
  const zeroPosition = (0 - min) / (max - min) * 100;
  const ticks = [min, 0, max];

  return (
    <div className="temperature-legend" aria-label="Temperature scale">
      <span className="temperature-legend__label">Cold</span>
      <div
        className="temperature-legend__gradient"
        style={{
          background: `linear-gradient(90deg, #313695 0%, #ffffbf ${zeroPosition}%, #a50026 100%)`
        }}
      />
      <div className="temperature-legend__ticks">
        {ticks.map((value, index) => {
          const left = index === 0 ? 0 : index === 1 ? zeroPosition : 100;
          const transform = index === 0 ? 'translateX(0)' : index === 2 ? 'translateX(-100%)' : 'translateX(-50%)';
          return (
            <span key={index} style={{ left: `${left}%`, transform }}>
              {value} °C
            </span>
          );
        })}
      </div>
      <span className="temperature-legend__label">Hot</span>
    </div>
  );
}
