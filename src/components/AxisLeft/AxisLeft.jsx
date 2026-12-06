import './AxisLeft.css';

export default function AxisLeft({ rows, yScale, rowHeight, onCityHover, onCityLeave }) {
  return (
    <g className="axis-left">
      {rows.map(row => {
        const y = yScale(row.key) + rowHeight / 2;

        if (row.type === 'separator') {
          return (
            <text
              key={row.key}
              className="axis-left__separator-label"
              x={-16}
              y={y}
              dominantBaseline="middle"
              textAnchor="end"
            >
              {row.label}
            </text>
          );
        }

        return (
          <text
            key={row.key}
            className="axis-left__city"
            x={-16}
            y={y + 4}
            textAnchor="end"
            tabIndex={0}
            role="button"
            aria-label={`Show location details for ${row.city.city}`}
            onMouseEnter={event => onCityHover?.(event, row.city)}
            onMouseMove={event => onCityHover?.(event, row.city)}
            onMouseLeave={onCityLeave}
            onFocus={event => onCityHover?.(event, row.city, true)}
            onBlur={onCityLeave}
          >
            {row.label}
          </text>
        );
      })}
    </g>
  );
}
