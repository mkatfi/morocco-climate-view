export default function Limits() {
  return (
    <section aria-labelledby="limits-title" className="limits">
      <h2 id="limits-title">What this data can and cannot tell you</h2>
      <h3>It can show</h3>
      <ul>
        <li>How the modelled temperature for one month moved across the years.</li>
        <li>Whether that movement is bigger than the normal year-to-year swings.</li>
      </ul>
      <h3>It cannot show</h3>
      <ul>
        <li>
          Readings from a thermometer in the city. Values come from the ERA5 reanalysis, a computer model on a grid
          of roughly 10 to 25 km, so each number describes an area around the point, not the city centre.
        </li>
        <li>The cause of any change. A trend is a pattern, not an explanation.</li>
        <li>Urban heat, since a model grid cell does not capture the heat of streets and buildings.</li>
        <li>Fair comparisons between cities, because coast, mountains and desert sit inside different grid cells.</li>
        <li>Anything about the future. A line through 40 years is a description of the past.</li>
      </ul>
    </section>
  );
}
