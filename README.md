# pitflow-irve

Find charging points in French IRVE static data with TypeScript or JavaScript.
Filter by rated power and connector before grouping the results by station.
No runtime dependencies.

## Run locally

Use Node.js 22 or newer and npm in the repository root.

```sh
npm ci
npm test
node example.mjs
```

To use the built package in another project, run `npm pack` here and then
`npm install /path/to/pitflow-irve-0.1.0.tgz` in your project.

## Find CCS points rated at least 100 kW

```js
import { normalize, filterPoints, groupStations } from "pitflow-irve"

const rows = [
  { id_station_local: "A", id_pdc_local: "A1", puissance_nominale: "22,0", prise_type_2: true },
  { id_station_local: "A", id_pdc_local: "A2", puissance_nominale: 150, prise_type_combo_ccs: "TRUE" }
]
const fast = filterPoints(rows.map(normalize), { minKW: 100, connector: "ccs" })
console.log(groupStations(fast).get("A"))
```

Only A2 qualifies. The example uses synthetic data. For an import, parse the
[French IRVE dataset](https://www.data.gouv.fr/fr/datasets/fichier-consolide-des-bornes-de-recharge-pour-vehicules-electriques/)
with your CSV reader, preserving header names and string identifiers.
Review the source license before redistributing any data.

## Input and errors

- `normalize(row)` reads one charging point. It prefers the roaming IDs
  (`id_station_itinerance`, `id_pdc_itinerance`) and falls back to local IDs
  for missing, blank or “Non concerné” values. Missing IDs raise TypeError.
  The optional station name comes from `nom_station`.
- `puissance_nominale` accepts positive finite numbers or decimal strings
  with a comma or dot. Invalid power raises RangeError. Catch errors per row
  to log rejected records during bulk imports.
- The flags `prise_type_combo_ccs`, `prise_type_2`, `prise_type_chademo`,
  `prise_type_ef` and `prise_type_autre` map to `ccs`, `type2`, `chademo`,
  `ef` and `other`. True, 1, oui and vrai count as positive regardless of case.
  Unknown flags are omitted.
- `filterPoints(points, { minKW, connector })` applies an inclusive minimum
  and an optional connector requirement. Negative or nonfinite thresholds raise RangeError.
- `groupStations(points)` returns a Map keyed by station ID and preserves duplicates.
  Group local IDs separately by operator to avoid collisions across networks.

Rated power is point-level. Actual connector speed and live availability may differ.
This library covers a subset of the static schema. It does not validate entire datasets.

## Contributing

Include a synthetic row and a regression test with each parsing change.
Run `npm test` before submitting a pull request.

## License

MIT. No third-party dataset is bundled.
