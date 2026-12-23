import { normalize, filterPoints, groupStations } from "pitflow-irve"

const rows = [
  { id_station_local: "A", id_pdc_local: "A1", puissance_nominale: "22,0", prise_type_2: true },
  { id_station_local: "A", id_pdc_local: "A2", puissance_nominale: 150, prise_type_combo_ccs: "TRUE" }
]
const fast = filterPoints(rows.map(normalize), { minKW: 100, connector: "ccs" })
console.log(groupStations(fast).get("A"))
