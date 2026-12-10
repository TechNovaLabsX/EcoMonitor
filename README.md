# EcoMonitor

## Live app and project guide

- [Open the published Vercel app](https://ecomonitor-seven.vercel.app/)
- [Download the Word project report](./docs/project-report.docx?raw=true)


Developed by Mr E HEMANATHAN

Review synthetic PM2.5, PM10 and NO₂ measurements by location.

## Quick start

Run `python -m http.server 8000` from the project directory, then open `http://localhost:8000`. The app is static and makes no requests to external services.

## Features

- Compare readings and daily means in micrograms per cubic metre.
- Select locations and pollutant, then set a demo threshold.
- See which sample rows are above it and export only the current selection.

## Try the sample

Choose **Riverside** and **NO₂**. Four readings average 15.5 µg/m³. Enter 10 as the demo threshold and all four fixture readings are flagged. A reading equal to the threshold is not flagged.

## Data and limits

The data are synthetic and embedded in `script.js`. This app is not a live sensor feed, an official AQI calculator, a health advisory, or a substitute for local agency data. The threshold is only an example for this data set.

## Files

- `index.html`: accessible controls, summary, chart and table structure.
- `style.css`: responsive visual design.
- `script.js`: embedded fixture, calculations and local CSV export.
- `test_app.py`: independent Chromium test for the main workflow, known results, an actual CSV download and network isolation, at phone and desktop widths.

## Run the tests

Install Playwright for Python and a Chromium browser (`python -m pip install playwright`, then `python -m playwright install chromium`). Run `python test_app.py`. An existing Chromium can be selected with the `CHROMIUM_EXECUTABLE` environment variable.
