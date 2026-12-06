import './AxisBottom.css';

export default function AxisBottom({ weeks, xScale, axisY, cellWidth }) {
  return (
    <g className="axis-bottom">
      <line x1={0} x2={weeks.length * cellWidth} y1={axisY} y2={axisY} />
      {weeks.map(week => {
        const x = xScale(week.weekNumber) + cellWidth / 2;
        return (
          <text
            key={week.weekNumber}
            textAnchor="middle"
            x={x}
            y={axisY + 12}
          >
            {week.weekNumber}
          </text>
        );
      })}
    </g>
  );
}
