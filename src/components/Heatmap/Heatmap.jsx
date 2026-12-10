import { useMemo, useState } from 'react';
import * as d3 from 'd3';
import ChartWrapper from '../ChartWrapper/ChartWrapper';
import AxisLeft from '../AxisLeft/AxisLeft';
import AxisTop from '../AxisTop/AxisTop';
import AxisBottom from '../AxisBottom/AxisBottom';
import TemperatureLegend from '../TemperatureLegend/TemperatureLegend';
import { CITIES } from '../../data/cities';
import './Heatmap.css';

const MARGIN = { top: 58, right: 18, bottom: 78, left: 142 };
const CELL_GAP = 2;

function buildRows(cities, calendar) {
  const rows = [];
  const cityData = new Map(cities.map(city => [city.city, city]));
  const separatorLabels = {
    'North Tropic': { key: 'north-tropic', label: 'Tropic of Cancer' },
    Equator: { key: 'equator', label: 'Equator' },
    'South Tropic': { key: 'south-tropic', label: 'Tropic of Capricorn' }
  };

  // Build all rows from the static catalogue so the chart skeleton is visible
  // before the first API response arrives.
  CITIES.forEach(metadata => {
    const separator = separatorLabels[metadata.name];
    if (separator) {
      rows.push({ type: 'separator', ...separator });
      return;
    }

    const sourceCity = cityData.get(metadata.name);
    const placeholderWeeks = calendar.map(week => ({
      weekNumber: week.weekNumber,
      weekStart: week.weekStart,
      weekEnd: week.weekEnd,
      averageTemperature: null,
      minTemperature: null,
      maxTemperature: null,
      daysCount: 0,
      calendarDays: week.calendarDays,
      season: 'Loading…'
    }));

    const city = {
      ...metadata,
      ...(sourceCity || {}),
      city: sourceCity?.city || metadata.name,
      country: sourceCity?.country || metadata.country,
      countryCode: sourceCity?.countryCode || metadata.countryCode,
      latitude: sourceCity?.latitude ?? metadata.lat,
      longitude: sourceCity?.longitude ?? metadata.lon,
      weeks: sourceCity?.weeks || placeholderWeeks
    };

    rows.push({ type: 'city', key: city.city, label: city.city, city });
  });

  return rows;
}

function getSeasonBands(weeks, hemisphere) {
  const seasonName = week => week.seasonByHemisphere[hemisphere];
  const bands = [];
  let start = 0;

  while (start < weeks.length) {
    const season = seasonName(weeks[start]);
    let end = start;

    while (end + 1 < weeks.length && seasonName(weeks[end + 1]) === season) {
      end += 1;
    }

    bands.push({ season, start, end });
    start = end + 1;
  }

  return bands;
}

function prepareWeeks(calendar) {
  return calendar.map(week => {
    const date = new Date(`${week.midpointDate}T00:00:00Z`);
    const month = date.getUTCMonth() + 1;
    const north = [12, 1, 2].includes(month) ? 'Winter'
      : [3, 4, 5].includes(month) ? 'Spring'
      : [6, 7, 8].includes(month) ? 'Summer' : 'Autumn';

    const south = {
      Winter: 'Autumn',
      Spring: 'Winter',
      Summer: 'Spring',
      Autumn: 'Summer'
    }[north];

    return {
      ...week,
      seasonByHemisphere: { north, south }
    };
  });
}

function HeatmapContent({ data, width, height, loading = false }) {
  const rows = useMemo(() => buildRows(data.cities, data.calendar), [data.cities, data.calendar]);
  const weeks = useMemo(() => prepareWeeks(data.calendar), [data.calendar]);

  const values = data.cities.flatMap(city =>
    city.weeks.map(week => week.averageTemperature)
      .filter(value => typeof value === 'number' && Number.isFinite(value))
  );

  const rawMin = values.length ? d3.min(values) : -10;
  const rawMax = values.length ? d3.max(values) : 30;
  // Round outward to the nearest 5 °C and keep zero as the diverging midpoint.
  const colorMin = Math.floor(rawMin / 5) * 5;
  const colorMax = Math.ceil(rawMax / 5) * 5;
  const safeMin = colorMin === 0 ? -5 : colorMin;
  const safeMax = colorMax === 0 ? 5 : colorMax;

  const chartWidth = width < 900 ? 900 : width;
  const plotWidth = Math.max(0, chartWidth - MARGIN.left - MARGIN.right);
  const plotHeight = Math.max(0, height - MARGIN.top - MARGIN.bottom);
  const rowHeight = plotHeight / Math.max(rows.length, 1);
  const cellWidth = plotWidth / weeks.length;

  const xScale = d3.scaleBand()
    .domain(weeks.map(week => week.weekNumber))
    .range([0, plotWidth])
    .padding(0);

  const yScale = d3.scaleBand()
    .domain(rows.map(row => row.key))
    .range([0, plotHeight])
    .padding(0);

  const colorScale = d3.scaleDiverging()
    .domain([safeMin, 0, safeMax])
    .interpolator(value => d3.interpolateRdYlBu(1 - value));

  const northBands = getSeasonBands(weeks, 'north');
  const southBands = getSeasonBands(weeks, 'south');

  const [tooltip, setTooltip] = useState(null);

  const handleCityHover = (event, city, focused = false) => {
    const svg = event.currentTarget.ownerSVGElement;
    const bounds = svg.getBoundingClientRect();
    const targetBounds = event.currentTarget.getBoundingClientRect();
    setTooltip({
      type: 'city',
      city,
      x: focused ? targetBounds.left - bounds.left + targetBounds.width / 2 : event.clientX - bounds.left,
      y: focused ? targetBounds.top - bounds.top + targetBounds.height / 2 : event.clientY - bounds.top
    });
  };

  const seasonBand = (bands, y, label) => (
    <g key={label} className="heatmap__season-row">
      <text className="heatmap__season-heading" x={-MARGIN.left + 8} y={y + 12}>
        {label}
      </text>
      {bands.map((band, index) => {
        const x = band.start * cellWidth;
        const bandWidth = (band.end - band.start + 1) * cellWidth;
        return (
          <g key={`${label}-${index}`}>
            <rect x={x + 1} y={y} width={Math.max(0, bandWidth - 2)} height={17} rx={3} />
            <text x={x + bandWidth / 2} y={y + 12} textAnchor="middle">
              {band.season}
            </text>
          </g>
        );
      })}
    </g>
  );

  return (
    <div className="heatmap__inner">
      <svg
        className="heatmap__svg"
        width={chartWidth}
        height={height}
        viewBox={`0 0 ${chartWidth} ${height}`}
        role="img"
        aria-label="Weekly mean temperature heatmap by city for 2025"
      >
        <g transform={`translate(${MARGIN.left}, ${MARGIN.top})`}>
          {seasonBand(northBands, -42, 'Northern Hemisphere')}
          {seasonBand(southBands, plotHeight + 32, 'Southern Hemisphere')}

          {rows.map(row => {
            const y = yScale(row.key);
            if (row.type === 'separator') {
              return (
                <g key={row.key} className="heatmap__separator">
                  <line
                    x1={0}
                    x2={plotWidth}
                    y1={y + rowHeight / 2}
                    y2={y + rowHeight / 2}
                  />
                </g>
              );
            }

            return (
              <g key={row.key}>
                {row.city.weeks.map(week => {
                  const x = xScale(week.weekNumber);
                  const cellY = y;
                  const value = week.averageTemperature;
                  const fill = value === null ? '#e7eaf0' : colorScale(value);

                  return (
                    <rect
                      key={`${row.key}-${week.weekNumber}`}
                      className={`heatmap__cell${loading && value === null ? " heatmap__cell--skeleton" : ""}`}
                      x={x + CELL_GAP / 2}
                      y={cellY + CELL_GAP / 2}
                      width={Math.max(0, xScale.bandwidth() - CELL_GAP)}
                      height={Math.max(0, yScale.bandwidth() - CELL_GAP)}
                      rx={2}
                      fill={fill}
                      tabIndex={loading && value === null ? -1 : 0}
                      role="img"
                      aria-label={`${row.city.city}, week ${week.weekNumber}, ${value === null ? 'missing data' : `${value} degrees Celsius`}`}
                      onMouseEnter={event => {
                        if (loading && value === null) return;
                        const container = event.currentTarget.closest('.heatmap__inner');
                        const bounds = container.getBoundingClientRect();
                        setTooltip({
                          type: 'week',
                          city: row.city.city,
                          week,
                          x: event.clientX - bounds.left + container.scrollLeft,
                          y: event.clientY - bounds.top + container.scrollTop
                        });
                      }}
                      onMouseLeave={() => setTooltip(null)}
                      onFocus={event => {
                        if (loading && value === null) return;
                        const container = event.currentTarget.closest('.heatmap__inner');
                        const bounds = container.getBoundingClientRect();
                        const rect = event.currentTarget.getBoundingClientRect();
                        setTooltip({
                          type: 'week',
                          city: row.city.city,
                          week,
                          x: rect.left - bounds.left + container.scrollLeft + rect.width / 2,
                          y: rect.top - bounds.top + container.scrollTop
                        });
                      }}
                      onBlur={() => setTooltip(null)}
                    />
                  );
                })}
              </g>
            );
          })}

          <AxisLeft
            rows={rows}
            yScale={yScale}
            rowHeight={rowHeight}
            onCityHover={handleCityHover}
            onCityLeave={() => setTooltip(null)}
          />

          <AxisTop
            weeks={weeks}
            xScale={xScale}
            axisY={-8}
            cellWidth={cellWidth}
          />

          <AxisBottom
            weeks={weeks}
            xScale={xScale}
            axisY={plotHeight + 8}
            cellWidth={cellWidth}
          />
        </g>
      </svg>

      {tooltip && (
        <div
          className={`heatmap__tooltip ${tooltip.type === 'city' ? 'heatmap__tooltip--location' : ''}`}
          style={tooltip.type === 'week' ? {
            left: tooltip.x > chartWidth - 260
              ? Math.max(8, tooltip.x - 252)
              : tooltip.x + 16,
            top: tooltip.y > height - 170
              ? Math.max(4, tooltip.y - 160)
              : tooltip.y + 16
          } : {
            left: Math.min(Math.max(tooltip.x + 12, 8), chartWidth - 220),
            top: Math.max(tooltip.y - 54, 4)
          }}
        >
          {tooltip.type === 'city' ? (
            <>
              <strong className="heatmap__location-title">
                {tooltip.city.countryCode && (
                  <span className="heatmap__flag" aria-hidden="true">
                    {String.fromCodePoint(...tooltip.city.countryCode.toUpperCase().split('').map(char => 127397 + char.charCodeAt(0)))}
                  </span>
                )}
                {tooltip.city.city}
              </strong>
              {tooltip.city.country && <span className="heatmap__country">{tooltip.city.country}</span>}
              <div className="heatmap__coordinates">
                <span>Latitude <b>{Number(tooltip.city.latitude).toFixed(2)}°</b></span>
                <span>Longitude <b>{Number(tooltip.city.longitude).toFixed(2)}°</b></span>
              </div>
            </>
          ) : (
            <>
              <strong>{tooltip.city}</strong>
              <span>
                Week #{tooltip.week.weekNumber} · {tooltip.week.weekStart} to {tooltip.week.weekEnd}
              </span>
              <b>
                {tooltip.week.averageTemperature === null
                  ? 'No data available'
                  : `Average: ${tooltip.week.averageTemperature.toFixed(2)} °C`}
              </b>
              <span>
                Min: {tooltip.week.minTemperature === null
                  ? '—'
                  : `${tooltip.week.minTemperature.toFixed(2)} °C`}
              </span>
              <span>
                Max: {tooltip.week.maxTemperature === null
                  ? '—'
                  : `${tooltip.week.maxTemperature.toFixed(2)} °C`}
              </span>
              <span>
                {tooltip.week.daysCount}/{tooltip.week.calendarDays} days available
              </span>
              <span>{tooltip.week.season}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function Heatmap({ data, loading = false }) {
  const values = data.cities.flatMap(city =>
    city.weeks.map(week => week.averageTemperature)
      .filter(value => typeof value === 'number' && Number.isFinite(value))
  );
  const rawMin = values.length ? d3.min(values) : -10;
  const rawMax = values.length ? d3.max(values) : 30;
  const min = Math.floor(rawMin / 5) * 5;
  const max = Math.ceil(rawMax / 5) * 5;
  const legendMin = min === 0 ? -5 : min;
  const legendMax = max === 0 ? 5 : max;

  return (
    <section className="heatmap">
      <div className="heatmap__heading">
        <div>
          <h2>Weekly mean temperatures</h2>
          <p>2025 calendar year · Monday–Sunday weeks</p>
        </div>
        <span className="heatmap__count">
          {CITIES.filter(city => !['North Tropic', 'South Tropic', 'Equator'].includes(city.name)).length} cities · {data.calendar.length} weeks
        </span>
      </div>

      <ChartWrapper>
        {dimensions => (
          <HeatmapContent data={data} loading={loading} {...dimensions} />
        )}
      </ChartWrapper>

      <div className="heatmap__footer">
        <TemperatureLegend min={legendMin} max={legendMax} />
        <p>Grey cells indicate missing data.</p>
      </div>
    </section>
  );
}
