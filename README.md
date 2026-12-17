# Is it getting warmer? A climate view for Moroccan cities

**Live demo:** _add your deployed link here_ (or a link to a short recording)

Pick a Moroccan city and a month, and see how that month's average temperature has changed since 1985.
The raw source is 40 years of daily numbers. This app turns them into answers to three questions:

1. Is this month warmer now than it was in the 1980s and 1990s, and by how much?
2. Is that change bigger than the normal swings from one year to the next?
3. How many very hot days did each year have?

## Preview

![Public Repository Search Screenshot](/public/screencapture-localhost-5173-2026-12-17-15_31_17.png)

## Run it locally

You need **Node 18 or newer** (or Docker). There is no API key.

### With npm

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # checks the calculations
npm run build    # type check and production build in dist/
```

### With Docker

```bash
docker compose up --build   # http://localhost:5173
```

## Where the data comes from

[Open-Meteo historical weather API](https://open-meteo.com/en/docs/historical-weather-api), licensed CC BY 4.0.
It serves the **ERA5 reanalysis** from the Copernicus Climate Change Service. The app asks once per city for
daily mean and daily maximum temperature from 1985 to last year. Month and threshold changes are then
calculated in the browser without another request.

## What the app does with the data

- Averages the daily mean temperatures of the chosen month for each year.
- A month only counts if at least 90% of its days have data. Otherwise it is left out and the table says why.
- Fits a straight line through the yearly averages and measures how uncertain its slope is.
- Calls the change clear only if the slope is more than twice its uncertainty. Otherwise the summary says the
  data do not show a clear trend.
- Compares the average of the first ten usable years with the last ten.
- Counts days where the daily maximum is above a threshold you choose (default 35 °C).

## Slow or failing source

The first request for a city is large, so the app is built for it to be slow or to fail.

| Problem | What the user sees |
|---|---|
| Slow response | A loading panel and placeholders that say what is being loaded. |
| No answer in 20 seconds | A timeout message with a **Try again** button. |
| Service busy (HTTP 429) | A message to wait about a minute. |
| Server error (5xx) | A message that the archive has problems and to try later. |
| Offline or unreachable | A message to check the connection. |
| Unexpected response shape | A message that the data could not be read. |

Other behaviour:
- Results are cached for the session, so returning to a city is instant.
- Picking another city cancels the request that is still running.
- Errors are shown instead of data, never on top of the previous city's numbers.

**To see these without editing code**, open "Test how the app handles a slow or failing source" and use
the three buttons: slow response (4 second wait), timeout, and unreachable source (a host that does not exist).

## What the data supports, and what it does not

**It supports:**
- A description of how the modelled temperature for one month moved between 1985 and last year.
- A judgement of whether that movement is larger than the year-to-year variation.

**It does not support:**
- **Claims about thermometer readings.** ERA5 is a model run on a grid of roughly 10 to 25 km, not a set of
  weather stations. Each number describes an area around the chosen point.
- **Claims about cause.** A trend shows a pattern. It does not show why the pattern exists.
- **Claims about urban heat.** A grid cell does not capture the extra heat of streets and buildings.
- **Fair comparison between cities.** Coast, mountains and desert fall inside different grid cells, so a
  difference between two cities may come from the grid rather than from the places.
- **Predictions.** A line through 40 years describes the past.
- **Precise uncertainty.** The "rough range" assumes each year is independent and the trend is a straight line.
  Neither is exactly true, so treat the range as a guide.
- **Counts of very hot days as exact.** Daily maximums from a model can differ from measured maximums.

The same limits are written on the page, under the charts.

## Project structure

```
src/
  api.ts          request, timeout, error messages
  climate.ts      pure calculations (monthly averages, trend, comparison, summary text)
  climate.test.ts tests for the calculations
  useClimate.ts   one state value: loading, error or success; cache; cancelling
  components/     controls, states, summary, charts, table, limits note
```

## Credits

Weather data by [Open-Meteo.com](https://open-meteo.com/), CC BY 4.0, based on ERA5 from the Copernicus
Climate Change Service.
