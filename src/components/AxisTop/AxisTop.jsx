import './AxisTop.css';

export default function AxisTop({ weeks, xScale, axisY, cellWidth }) {
  return (
    <g className="axis-top">
      <line x1={0} x2={weeks.length * cellWidth} y1={axisY} y2={axisY} />
      {weeks.map(week => {
        const x = xScale(week.weekNumber) + cellWidth / 2;
        return (
          <text
            key={week.weekNumber}
            textAnchor="middle"
            x={x}
            y={axisY - 5}
          >
            {week.weekNumber}
          </text>
        );
      })}
    </g>
  );
}
