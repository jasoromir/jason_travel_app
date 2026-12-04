/**
 * The on-the-road layer: things you need to know *that morning* rather than
 * while planning. Shown on the Today screen.
 */

export type HeadsUpKind = 'cash' | 'early' | 'book' | 'signal' | 'pack' | 'safety' | 'tide' | 'fly'

export interface HeadsUp {
  kind: HeadsUpKind
  text: string
}

export const HEADS_UP_META: Record<HeadsUpKind, { glyph: string; color: string; label: string }> = {
  cash: { glyph: '₱', color: '#d9a13c', label: 'Cash' },
  early: { glyph: '◔', color: '#f0c877', label: 'Early start' },
  book: { glyph: '✎', color: '#d2607f', label: 'Book / confirm' },
  signal: { glyph: '⌀', color: '#7c8f92', label: 'No signal' },
  pack: { glyph: '▣', color: '#38a37f', label: 'Pack' },
  safety: { glyph: '!', color: '#cf5f36', label: 'Careful' },
  tide: { glyph: '≈', color: '#3ba9c4', label: 'Water' },
  fly: { glyph: '✈', color: '#a67cc9', label: 'Flight' },
}

/** day number → notes for that day */
export const HEADS_UP: Record<number, HeadsUp[]> = {
  1: [
    { kind: 'safety', text: 'Take the official taxi rank or an app (Uber / DiDi / Cabify) from El Dorado — never a driver who approaches you inside.' },
    { kind: 'pack', text: 'Bogotá is 2 640 m and ~8 °C at night: warm layer on top of the bag.' },
  ],
  2: [
    { kind: 'early', text: 'Monserrate on foot from 06:00 — go with other walkers, not alone in the dark.' },
    { kind: 'cash', text: 'Paloquemao and tejo halls are cash only.' },
  ],
  3: [
    { kind: 'fly', text: 'BOG → PEI this morning. Domestic: be at the airport 1.5 h before.' },
    { kind: 'cash', text: 'Salento has ATMs on the plaza, but they run dry at weekends — take enough in Bogotá.' },
  ],
  4: [{ kind: 'book', text: 'Book the 06:30 Willys to Cocora for tomorrow at the plaza tonight.' }],
  5: [
    { kind: 'early', text: 'First Willys at 06:30 from the plaza.' },
    { kind: 'pack', text: 'Rain shell, mud shoes, ~10 000 COP pp for the private farm crossings and Acaime.' },
  ],
  6: [{ kind: 'pack', text: 'Swimwear and a towel for Santa Rita and the termales. Pack tonight — flight tomorrow.' }],
  7: [{ kind: 'fly', text: 'PEI → EOH (Olaya Herrera, inside Medellín). Small plane: check the bag allowance.' }],
  8: [
    { kind: 'book', text: 'Confirm tomorrow\'s MDE → CTG flight — it leaves from Rionegro, ~1 h away.' },
    { kind: 'safety', text: 'Comuna 13 is fine by day with a guide; don\'t wander off the tour route.' },
  ],
  9: [
    { kind: 'fly', text: 'Flight from Rionegro (MDE): leave Laureles 2.5 h before departure.' },
    { kind: 'book', text: 'Book tomorrow\'s 07:30 van to Barranquilla today.' },
  ],
  10: [
    { kind: 'early', text: 'Van at 07:30 — roads into Barranquilla close around the parade.' },
    { kind: 'pack', text: 'Clothes you can ruin (cornstarch and foam), hat, sunscreen, water, the palco tickets.' },
    { kind: 'safety', text: 'Phone in a front pocket, little cash, no jewellery. Crowds are huge.' },
  ],
  11: [{ kind: 'safety', text: 'Same rules as yesterday: phone in a front pocket, little cash.' }],
  12: [{ kind: 'book', text: 'Confirm tomorrow\'s 08:30 boat from La Bodeguita with the posada, and the earliest return on the 11th.' }],
  13: [
    { kind: 'cash', text: 'Take cash for both island days — no ATM, cards rarely work. Port fee is paid in cash at the dock.' },
    { kind: 'tide', text: 'No sunscreen or repellent in the plankton lagoon tonight.' },
  ],
  14: [{ kind: 'tide', text: 'A day of nothing. Reef-safe sunscreen; the sun is brutal on the water.' }],
  15: [
    { kind: 'early', text: 'Earliest boat back, then the van to Santa Marta (~4.5 h).' },
    { kind: 'book', text: 'Message the trek operator: you arrive tonight; confirm pickup time tomorrow.' },
    { kind: 'pack', text: 'Repack: ≤ 6 kg for the trek. Leave the rest at the operator office.' },
  ],
  16: [
    { kind: 'signal', text: 'No signal for four days from El Mamey. Download offline maps and tell home.' },
    { kind: 'cash', text: 'Cash for drinks and snacks at the camps (~100 000 COP pp).' },
  ],
  17: [{ kind: 'signal', text: 'No signal. Long, muddy day — start early with the group.' }],
  18: [{ kind: 'early', text: 'Ask the guide to reach Teyuna before the other groups.' }],
  19: [{ kind: 'pack', text: 'Pick up your bags at the operator office before the colectivo to Minca.' }],
  21: [{ kind: 'book', text: 'Check the Tayrona reopening date and buy tomorrow\'s entrance online. Book the Cabo San Juan hammock for the 19th.' }],
  22: [
    { kind: 'cash', text: 'Tayrona: cash for hammocks, food and lockers inside the park. Passport for the gate.' },
    { kind: 'safety', text: 'Sandflies at dusk — long sleeves and repellent.' },
  ],
  23: [
    { kind: 'early', text: 'Through the gate at 08:00, before the buses arrive.' },
    { kind: 'tide', text: 'Swim only at La Piscina and Cabo San Juan. Arrecifes kills people every year.' },
  ],
  24: [{ kind: 'cash', text: '~5 000 COP pp for Quebrada Valencia.' }],
  26: [{ kind: 'book', text: 'Book the driver to Santa Marta airport for the 24th at 08:30 with your hotel.' }],
  27: [
    { kind: 'book', text: 'Online check-in for tomorrow\'s domestic flight and for the 22:00 flight home.' },
    { kind: 'pack', text: 'Pack tonight. Keep passports, cards and chargers in the hand luggage.' },
  ],
  28: [
    { kind: 'early', text: 'Driver at 08:30 → SMR (~2 h).' },
    { kind: 'fly', text: 'At El Dorado: collect bags, re-check them for the international flight (T1). Be there by 19:00.' },
  ],
}

/** Typical February weather per chapter, used when the forecast is out of range or offline. */
export const CLIMATE: Record<string, { hi: number; lo: number; note: string }> = {
  bogota: { hi: 19, lo: 7, note: 'Sunny mornings, showers some afternoons. Cold at night.' },
  'eje-cafetero': { hi: 23, lo: 13, note: 'Mild; mist in Cocora, afternoon showers possible.' },
  medellin: { hi: 28, lo: 17, note: 'Eternal spring — warm days, mild nights.' },
  cartagena: { hi: 31, lo: 24, note: 'Dry season: hot, sunny and breezy.' },
  rosario: { hi: 30, lo: 25, note: 'Hot and sunny; trade winds can make the sea choppy.' },
  'santa-marta': { hi: 32, lo: 24, note: 'Hot, dry and windy.' },
  'ciudad-perdida': { hi: 30, lo: 20, note: 'Humid jungle; February is the driest month, but expect mud.' },
  minca: { hi: 26, lo: 17, note: 'Cooler than the coast; mist in the evening.' },
  tayrona: { hi: 31, lo: 23, note: 'Dry season: sun, wind and big waves.' },
}

/** Where to point the forecast for each chapter (the place you actually are, not the map centre). */
export const WEATHER_AT: Record<string, [number, number]> = {
  bogota: [-74.0721, 4.6018],
  'eje-cafetero': [-75.5706, 4.6376],
  medellin: [-75.5932, 6.2452],
  cartagena: [-75.547, 10.42],
  rosario: [-75.742, 10.178],
  'santa-marta': [-74.205, 11.235],
  'ciudad-perdida': [-73.925, 11.04],
  minca: [-74.1183, 11.1405],
  tayrona: [-73.8, 11.28],
}

/** Days where the chapter's centre is the wrong place to forecast. */
export const WEATHER_DAY_AT: Record<number, [number, number]> = {
  10: [-74.8015, 10.9965],
  11: [-74.8015, 10.9965],
  24: [-73.5688, 11.2565],
  25: [-73.5688, 11.2565],
  26: [-73.5688, 11.2565],
  27: [-73.5688, 11.2565],
}
