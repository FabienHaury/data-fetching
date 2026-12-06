const YEAR = 2025;
const DAY_MS = 24 * 60 * 60 * 1000;

const EXCLUDED_CITIES = new Set([
  'North Tropic', 'South Tropic', 'Equator'
]);

const formatDate = date => date.toISOString().slice(0, 10);

function utcDate(year, monthIndex, day) {
  return new Date(Date.UTC(year, monthIndex, day));
}

function getMonday(date) {
  const monday = utcDate(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate()
  );
  const weekday = monday.getUTCDay();
  monday.setUTCDate(monday.getUTCDate() - (weekday === 0 ? 6 : weekday - 1));
  return monday;
}

function seasonForMonth(month) {
  if ([12, 1, 2].includes(month)) return 'Winter';
  if ([3, 4, 5].includes(month)) return 'Spring';
  if ([6, 7, 8].includes(month)) return 'Summer';
  return 'Autumn';
}

export function getSeason(date, hemisphere) {
  if (hemisphere === 'equator') return 'Equatorial';
  const northSeason = seasonForMonth(date.getUTCMonth() + 1);
  if (hemisphere === 'north') return northSeason;

  return {
    Winter: 'Autumn',
    Spring: 'Winter',
    Summer: 'Spring',
    Autumn: 'Summer'
  }[northSeason];
}

function generateCivilWeeks() {
  const firstDay = utcDate(YEAR, 0, 1);
  const lastDay = utcDate(YEAR, 11, 31);
  const firstMonday = getMonday(firstDay);
  const lastMonday = getMonday(lastDay);
  const weeks = [];

  for (
    let monday = new Date(firstMonday);
    monday <= lastMonday;
    monday = new Date(monday.getTime() + 7 * DAY_MS)
  ) {
    const sunday = new Date(monday.getTime() + 6 * DAY_MS);
    const visibleStart = new Date(Math.max(monday.getTime(), firstDay.getTime()));
    const visibleEnd = new Date(Math.min(sunday.getTime(), lastDay.getTime()));
    const midpoint = new Date(
      visibleStart.getTime() +
      Math.floor((visibleEnd.getTime() - visibleStart.getTime()) / 2)
    );

    weeks.push({
      weekNumber: weeks.length + 1,
      weekStart: formatDate(visibleStart),
      weekEnd: formatDate(visibleEnd),
      calendarWeekStart: formatDate(monday),
      calendarWeekEnd: formatDate(sunday),
      midpointDate: formatDate(midpoint),
      calendarDays: Math.round(
        (visibleEnd.getTime() - visibleStart.getTime()) / DAY_MS
      ) + 1
    });
  }

  return weeks;
}

function aggregateCity(cityData, city, calendar) {
  const hemisphere = city.lat === 0
    ? 'equator'
    : city.lat > 0 ? 'north' : 'south';

  const dailyByDate = new Map(
    cityData.daily.map(day => [day.date, day.temperature])
  );

  const weeks = calendar.map(week => {
    const values = [];
    const start = new Date(`${week.weekStart}T00:00:00Z`);
    const end = new Date(`${week.weekEnd}T00:00:00Z`);

    for (
      let day = new Date(start);
      day <= end;
      day = new Date(day.getTime() + DAY_MS)
    ) {
      const value = dailyByDate.get(formatDate(day));
      if (typeof value === 'number' && Number.isFinite(value)) {
        values.push(value);
      }
    }

    const average = values.length
      ? values.reduce((sum, value) => sum + value, 0) / values.length
      : null;

    return {
      weekNumber: week.weekNumber,
      weekStart: week.weekStart,
      weekEnd: week.weekEnd,
      calendarWeekStart: week.calendarWeekStart,
      calendarWeekEnd: week.calendarWeekEnd,
      averageTemperature: average === null
        ? null
        : Number(average.toFixed(2)),
      minTemperature: values.length
        ? Number(Math.min(...values).toFixed(2))
        : null,
      maxTemperature: values.length
        ? Number(Math.max(...values).toFixed(2))
        : null,
      daysCount: values.length,
      calendarDays: week.calendarDays,
      season: getSeason(
        new Date(`${week.midpointDate}T00:00:00Z`),
        hemisphere
      )
    };
  });

  return {
    city: cityData.city,
    country: city.country,
    countryCode: city.countryCode,
    latitude: cityData.latitude,
    longitude: cityData.longitude,
    hemisphere,
    weeks
  };
}

export function aggregateWeeklyTemperatures(weatherData, cities) {
  const calendar = generateCivilWeeks();
  const cityMap = new Map(cities.map(city => [city.name, city]));

  const cityRows = weatherData
    .filter(item => !EXCLUDED_CITIES.has(item.city))
    .map(item => {
      const city = cityMap.get(item.city);
      return city ? aggregateCity(item, city, calendar) : null;
    })
    .filter(Boolean);

  return {
    year: YEAR,
    calendar,
    cities: cityRows,
    metadata: {
      numberOfWeeks: calendar.length,
      numberOfCities: cityRows.length,
      numberOfCells: calendar.length * cityRows.length
    }
  };
}
