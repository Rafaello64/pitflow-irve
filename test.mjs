import test from "node:test"
import assert from "node:assert/strict"
import {normalize, filterPoints, groupStations} from "pitflow-irve"

const row = {id_station_local:"A", id_pdc_local:"1", puissance_nominale:" 22,5 ", prise_type_2:"Oui"}
const point = normalize(row)
test("decimal comma and socket flags", () => {
  assert.equal(point.powerKW, 22.5)
  assert.deepEqual(normalize({...row, prise_type_combo_ccs:"false", prise_type_chademo:1}).connectors, ["type2","chademo"])
})
test("prefer roaming IDs with local fallback", () => {
  const p = normalize({...row, id_station_itinerance:" X ", id_pdc_itinerance:"Non concerné"})
  assert.equal(p.stationId,"X")
  assert.equal(p.pointId,"1")
})
test("reject missing ID", () => assert.throws(()=>normalize({...row,id_pdc_local:" "}),TypeError))
test("reject malformed power", () => {
  for (const value of [0,-5,Infinity,"","22 kW",true,null])
    assert.throws(()=>normalize({...row,puissance_nominale:value}), RangeError)
})
test("apply both filters to the same point", () => {
  const points = [point,normalize({...row,id_pdc_local:"2",puissance_nominale:150,prise_type_2:false})]
  assert.deepEqual(filterPoints(points,{minKW:22.5,connector:"type2"}),[point])
  assert.deepEqual(filterPoints(points,{minKW:50,connector:"type2"}),[])
  assert.equal(groupStations(points).get("A").length,2)
})
test("reject negative threshold",()=>assert.throws(()=>filterPoints([],{minKW:-1}),RangeError))
