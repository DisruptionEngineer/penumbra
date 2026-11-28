// Fetches Starlink GP elements one CATNR at a time (bulk GROUP queries are rate-limited).
// Usage: node scripts/fetch-celestrak.mjs <catnr> [catnr...]
// Writes nothing; prints TLE lines to stdout. Public data, no credentials.
const ids = process.argv.slice(2).map(Number).filter(Number.isInteger);
if (ids.length === 0) {
  console.error("usage: node scripts/fetch-celestrak.mjs <catnr> [catnr...]");
  process.exit(2);
}
for (const id of ids) {
  const url = `https://celestrak.org/NORAD/elements/gp.php?CATNR=${id}&FORMAT=TLE`;
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  const body = (await res.text()).trim();
  if (!res.ok) {
    console.error(`${id}: HTTP ${res.status} ${body.slice(0, 80)}`);
    continue;
  }
  console.log(body);
}
