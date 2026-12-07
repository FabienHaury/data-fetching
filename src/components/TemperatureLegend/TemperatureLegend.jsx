import './TemperatureLegend.css';

export default function TemperatureLegend({ min, max }) {
  const zeroPosition = (0 - min) / (max - min) * 100;
  const firstTick = Math.ceil(min / 10) * 10;
  const lastTick = Math.floor(max / 10) * 10;
  const ticks = [];

  for (let value = firstTick; value <= lastTick; value += 10) {
    ticks.push(value);
  }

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
        {ticks.map(value => {
          const left = (value - min) / (max - min) * 100;
          return (
            <span key={value} style={{ left: `${left}%` }}>
              {value}°
            </span>
          );
        })}
      </div>
      <span className="temperature-legend__label">Hot</span>
    </div>
  );
}
