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
    { kind: 'cash', text: 'Salento ATMs run dry at weekends — take enough in Bogotá.' },
  ],
  4: [
    { kind: 'pack', text: 'Swimwear and a towel for the termales tonight.' },
    { kind: 'book', text: 'Book the 06:30 Willys to Cocora for tomorrow at the plaza.' },
  ],
  5: [
    { kind: 'early', text: 'First Willys at 06:30 from the plaza.' },
    { kind: 'book', text: 'Buy or reserve tomorrow night\'s Pereira → Medellín bus (ask your hostel, or at the Pereira terminal).' },
  ],
  6: [
    { kind: 'pack', text: 'Check out this morning — bags with you all day. Night bus: jumper, socks, snacks, water.' },
    { kind: 'safety', text: 'On the night bus keep passport, phone and cards on your body, not in the overhead rack.' },
    { kind: 'early', text: 'Check the last Salento/Filandia → Pereira bus (~18:00–19:00) so you do not miss the connection.' },
  ],
  7: [
    { kind: 'safety', text: 'Arriving before daylight: wait in the terminal until ~06:00, then a taxi or Uber.' },
    { kind: 'book', text: 'Book tomorrow\'s salsa class and check Guatapé bus times.' },
  ],
  8: [
    { kind: 'early', text: 'Bus to Guatapé from Terminal del Norte from ~06:00 — be up El Peñol before the queues.' },
    { kind: 'cash', text: 'El Peñol entrance, boats and tuk-tuks are cash.' },
  ],
  9: [
    { kind: 'fly', text: 'Evening flight MDE → BAQ from Rionegro: leave Laureles 2.5 h before departure.' },
    { kind: 'pack', text: 'Carnival kit in the hand luggage: clothes you can ruin, hat, sunscreen, the palco tickets.' },
  ],
  10: [
    { kind: 'early', text: 'Roads around the Vía 40 close in the morning — be in your palco by 11:00.' },
    { kind: 'safety', text: 'Phone in a front pocket, little cash, no jewellery. Crowds are huge.' },
  ],
  11: [{ kind: 'safety', text: 'Same rules as yesterday: phone in a front pocket, little cash.' }],
  12: [
    { kind: 'book', text: 'Book this morning\'s van to Cartagena last night; confirm tomorrow\'s 08:30 boat with the posada.' },
    { kind: 'cash', text: 'Withdraw enough cash in Cartagena for three island days — no ATM out there.' },
  ],
  13: [
    { kind: 'cash', text: 'Port fee in cash at the dock; islands run on cash.' },
    { kind: 'tide', text: 'No sunscreen or repellent in the plankton lagoon tonight.' },
  ],
  14: [{ kind: 'tide', text: 'A day of nothing. Reef-safe sunscreen; the sun is brutal on the water.' }],
  15: [
    { kind: 'book', text: 'Confirm tomorrow\'s EARLIEST boat back and book the van Cartagena → Santa Marta from the dock.' },
    { kind: 'tide', text: 'No flying within 18 h of diving — fine, tomorrow is by road.' },
  ],
  16: [
    { kind: 'early', text: 'First boat back, then ~4.5 h along the coast and 45 min up to Minca.' },
    { kind: 'safety', text: 'If you reach Santa Marta after dark, sleep there and go up to Minca in the morning.' },
  ],
  17: [{ kind: 'book', text: 'Book the 03:00 jeep to La Tagua for Cerro Kennedy tomorrow (through your finca).' }],
  18: [
    { kind: 'early', text: 'Alarm 03:00. Headlamp, warm layer, water, snacks — it is cold on top.' },
    { kind: 'signal', text: 'Little or no signal on the mountain.' },
  ],
  19: [{ kind: 'book', text: 'Book tomorrow\'s Taganga dive (or the Playa Cristal boat) and the transport down.' }],
  20: [
    { kind: 'book', text: 'Check the Tayrona reopening date and buy tomorrow\'s entrance online. Reserve the Cabo San Juan hammock for the 18th.' },
    { kind: 'tide', text: 'Diving today — bring your certification card if you have one.' },
  ],
  21: [
    { kind: 'cash', text: 'Tayrona: cash for hammocks, food and lockers inside the park. Passport for the gate.' },
    { kind: 'safety', text: 'Sandflies at dusk — long sleeves and repellent.' },
  ],
  22: [
    { kind: 'early', text: 'Through the gate at 08:00, before the buses arrive.' },
    { kind: 'tide', text: 'Swim only at La Piscina and Cabo San Juan. Arrecifes kills people every year.' },
  ],
  23: [{ kind: 'cash', text: '~5 000 COP pp for Quebrada Valencia.' }],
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
  6: [-75.6083, 4.7187],
  8: [-75.159, 6.232],
  9: [-75.5932, 6.2452],
  10: [-74.8015, 10.9965],
  11: [-74.8015, 10.9965],
  12: [-75.547, 10.42],
  20: [-74.205, 11.235],
  23: [-73.5688, 11.2565],
  24: [-73.5688, 11.2565],
  25: [-73.5688, 11.2565],
  26: [-73.5688, 11.2565],
  27: [-73.5688, 11.2565],
}
