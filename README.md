
# 🌡️ Global Temperature Heatmap 2025

An interactive heatmap visualizing weekly average temperatures throughout 2025 across 26 cities around the world, from the Arctic to the Southern Hemisphere.

The project provides a year-long overview of global temperature patterns, making it easy to compare seasonal variations between cities and hemispheres.

## ✨ Features

- **Global coverage** — 26 cities across different latitudes and continents.
- **Weekly temperature data** — Average temperatures calculated for each week of 2025.
- **Interactive heatmap** — Hover over a cell to display detailed temperature information.
- **Temperature statistics** — View the weekly average, minimum and maximum temperatures for each city.
- **Color gradient** — A visual scale ranging from cold (blue) to hot (red), centered around 0°C.
- **Seasonal indicators** — Northern and Southern Hemisphere seasons are displayed above and below the heatmap.
- **Geographical markers** — The Tropic of Cancer, Equator and Tropic of Capricorn are highlighted.
- **Responsive layout** — Horizontal scrolling is available on smaller screens.
- **Dark theme** — A dark interface for comfortable viewing.

## 🖥️ Website

![Global Temperature Heatmap 2025]([./screenshot.png](https://fabienhaury.github.io/data-fetching/))

## 🛠️ Technologies

- [React 18](https://react.dev/) — User interface
- [Vite](https://vite.dev/) — Development server and build tool
- [D3.js 7](https://d3js.org/) — Heatmap rendering and data visualization
- [Open-Meteo Archive API](https://open-meteo.com/en/docs/historical-weather-api) — Historical weather data

## 🌍 Cities

The heatmap includes 26 cities:

| Hemisphere | Cities |
|---|---|
| Northern | Longyearbyen, Norilsk, Reykjavik, Stockholm, Copenhagen, Munich, Rome, Tokyo, Cairo, Dubai, Mexico City, Mumbai, Bangkok |
| Southern | Singapore, Darwin, Lima, Sao Paulo, Asuncion, Durban, Perth, Buenos Aires, Wellington, Hobart, Puerto Natales, Punta Arenas, Ushuaia |

Three additional geographical markers are displayed:

- Tropic of Cancer (23.44° N)
- Equator (0°)
- Tropic of Capricorn (23.44° S)

## 📊 Data

Weather data is retrieved from the **Open-Meteo Historical Weather API**.

- **Period:** January 1 – December 31, 2025
- **Resolution:** Daily historical temperature data aggregated into weekly values
- **Main metric:** Weekly average temperature (°C)
- **Additional metrics:** Weekly minimum and maximum temperatures

Each week runs from Monday to Sunday. The first and last weeks are clipped to the 2025 calendar year.

The heatmap uses daily temperature data to calculate weekly statistics for each city.

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (LTS recommended)
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/temperature-heatmap-2025.git
```

Navigate to the project directory:

```bash
cd temperature-heatmap-2025
```

Install dependencies:

```bash
npm install
```

### Run locally

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal (usually `http://localhost:5173`).

### Build for production

```bash
npm run build
```

The production-ready files will be generated in the `dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

## 📁 Project Structure

```text
temperature-heatmap-2025/
├── public/
├── src/
│   ├── components/
│   │   ├── AxisBottom/
│   │   ├── AxisTop/
│   │   ├── Heatmap/
│   │   └── TemperatureLegend/
│   ├── data/
│   │   └── cities.js
│   ├── ...
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

## Acknowledgements

Developed as part of the **React & D3 Data Visualization Course**.

Course: [React D3 Data Visualization Course](https://www.react-graph-gallery.com/react-d3-dataviz-course)


## Project

Created by [Fabien Haury](https://github.com/FabienHaury).

Part of an exploration of React, D3.js and data visualisation.

## 📚 Data Source & Attribution

Weather data is provided by [Open-Meteo](https://open-meteo.com/).

The project uses the Open-Meteo Archive API to retrieve historical weather observations.

Please refer to the [Open-Meteo documentation](https://open-meteo.com/en/docs/historical-weather-api) for API details and data usage conditions.

## ⚠️ Notes

- Weather data availability may vary depending on the selected location.
- Some API requests may temporarily fail due to network issues or rate limits.
- The displayed weekly values are calculated from the available daily observations.


---

**Built with React, D3.js and Open-Meteo.**
