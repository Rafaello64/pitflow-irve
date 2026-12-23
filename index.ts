const sockets = {
  ccs: "prise_type_combo_ccs",
  type2: "prise_type_2",
  chademo: "prise_type_chademo",
  ef: "prise_type_ef",
  other: "prise_type_autre",
} as const

export type Connector = keyof typeof sockets
export interface Point {
  stationId: string
  pointId: string
  name: string | null
  powerKW: number
  connectors: Connector[]
}

function identifier(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value !== "string") continue
    const id = value.trim()
    if (id && id.toLowerCase() !== "non concerné") return id
  }
  throw new TypeError("Missing station or point identifier")
}

/** Normalize one parsed IRVE row. Reject ambiguous power values. */
export function normalize(row: Record<string, unknown>): Point {
  const raw = row.puissance_nominale
  const powerKW = typeof raw === "number" ? raw :
    typeof raw === "string" && /^\d+([.,]\d+)?$/.test(raw.trim())
      ? Number(raw.trim().replace(",", ".")) : NaN
  if (!Number.isFinite(powerKW) || powerKW <= 0)
    throw new RangeError("Expected positive puissance_nominale in kW")

  const connectors = (Object.keys(sockets) as Connector[]).filter(key => {
    const value = row[sockets[key]]
    return value === true || value === 1 ||
      (typeof value === "string" && /^(true|1|oui|vrai)$/i.test(value.trim()))
  })
  return {
    stationId: identifier(row.id_station_itinerance, row.id_station_local),
    pointId: identifier(row.id_pdc_itinerance, row.id_pdc_local),
    name: typeof row.nom_station === "string" ? row.nom_station.trim() || null : null,
    powerKW, connectors,
  }
}

export function filterPoints(points: readonly Point[],
  { minKW = 0, connector }: { minKW?: number, connector?: Connector } = {}): Point[] {
  if (!Number.isFinite(minKW) || minKW < 0) throw new RangeError("Invalid minKW")
  return points.filter(p => p.powerKW >= minKW &&
    (connector === undefined || p.connectors.includes(connector)))
}

export function groupStations(points: readonly Point[]): Map<string, Point[]> {
  const groups = new Map<string, Point[]>()
  for (const point of points) {
    const group = groups.get(point.stationId)
    if (group) group.push(point)
    else groups.set(point.stationId, [point])
  }
  return groups
}
