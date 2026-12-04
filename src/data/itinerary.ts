import type { DaySpec, ItineraryItem } from './types'

export const TRIP_NAME = 'Ruta Salvaje'
export const TRIP_SUBTITLE = 'Colombia · 28 days'
export const TRAVELLERS = ['Jason', 'Novia'] as const
/**
 * Booked: land in Bogotá Thu 28 Jan 2027 (evening), fly home from Bogotá
 * Wed 24 Feb 2027 at 22:00. Change it in Settings and everything re-dates.
 * The route is built around three fixed dates: the Barranquilla Carnival
 * (Batalla de Flores Sat 6 Feb), Tayrona's yearly closure (usually 1–15 Feb —
 * confirm the 2027 dates) and the Ciudad Perdida trek, which is open in February.
 */
export const DEFAULT_START = '2027-01-28'

/**
 * Bogotá → coffee country → Medellín → Cartagena & the Carnival → Rosario →
 * the Lost City while Tayrona is closed → Minca → Tayrona → Palomino → home.
 */
export const DAYS: DaySpec[] = [
  {
    day: 1,
    areaId: 'bogota',
    title: 'Land at 2 640 m',
    brief:
      'Evening arrival. Taxi to La Candelaria, ajiaco if anything is still open, early night. Nothing strenuous — the altitude will find you.',
    connectionIds: ['a-bog-in'],
    routeIds: ['local-bog-airport'],
    sleepPlaceId: 'bog-hostel',
  },
  {
    day: 2,
    areaId: 'bogota',
    title: 'One full day in the capital',
    brief:
      'Monserrate on foot at dawn (free, and the best acclimatisation there is), Paloquemao for breakfast and fruit you have never heard of, the Museo del Oro when it opens, the graffiti tour through La Candelaria, and tejo with beer to finish.',
    connectionIds: ['t-bog-monserrate'],
    routeIds: ['hike-monserrate'],
    sleepPlaceId: 'bog-hostel',
  },
  {
    day: 3,
    areaId: 'eje-cafetero',
    title: 'South-west to the coffee cordillera',
    brief:
      'Morning flight to Pereira, bus to Salento, and you are on a bamboo balcony by mid-afternoon. Trout for dinner on Calle Real.',
    connectionIds: ['c-bog-eje', 'a-pei-in'],
    routeIds: ['air-bog-pei', 'road-pei-salento'],
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 4,
    areaId: 'eje-cafetero',
    title: 'Coffee and Filandia (Sunday)',
    brief:
      'Cocora is packed on Sundays, so today is the slow one: yoga on the deck, a few hours on a family finca (pick, pulp, roast, cup — skip it if coffee bores you), then Filandia for the mirador tower and dinner.',
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 5,
    areaId: 'eje-cafetero',
    title: 'Valle de Cocora',
    brief:
      'First Willys jeep at 06:30 on a Monday, when the valley is quiet. Anticlockwise loop: cloud forest and hanging bridges first, hot chocolate with cheese at Acaime, then down through 60-metre wax palms. Tejo in the evening.',
    connectionIds: ['t-salento-cocora'],
    routeIds: ['hike-cocora'],
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 6,
    areaId: 'eje-cafetero',
    title: 'A waterfall, then 70 °C water',
    brief:
      'Cascada Santa Rita in the morning — three falls and a cold pool — then the evening session at the Termales de Santa Rosa, volcanic pools under a 170 m waterfall. Pack tonight.',
    connectionIds: ['t-salento-termales'],
    routeIds: ['hike-santa-rita'],
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 7,
    areaId: 'medellin',
    title: 'North to eternal spring',
    brief:
      'Taxi to Pereira airport and the 45-minute flight into Olaya Herrera, inside Medellín. Laureles by lunchtime. Salsa class in the evening, then try it out on La 70.',
    connectionIds: ['c-eje-mde'],
    routeIds: ['air-pei-mde'],
    sleepPlaceId: 'mde-hostel',
  },
  {
    day: 8,
    areaId: 'medellin',
    title: 'Comuna 13, then cloud forest',
    brief:
      'Metro to San Javier for a 09:00 Comuna 13 tour with someone who grew up there. Then the metrocables up into Parque Arví, and back down as the valley lights come on. Bandeja paisa, once.',
    connectionIds: ['t-mde-comuna13', 't-mde-arvi'],
    routeIds: ['hike-arvi'],
    sleepPlaceId: 'mde-hostel',
  },
  {
    day: 9,
    areaId: 'cartagena',
    title: 'Fly to the Caribbean',
    brief:
      'Midday flight from Rionegro to Cartagena — book it early, it is Carnival week. Drop bags in Getsemaní, then the walls at sunset with a shop-bought beer.',
    connectionIds: ['c-mde-ctg', 'a-ctg-in'],
    routeIds: ['local-mde-airport', 'air-mde-ctg', 'local-ctg-airport'],
    sleepPlaceId: 'ctg-hostel',
  },
  {
    day: 10,
    areaId: 'cartagena',
    title: 'Carnival: Batalla de Flores',
    brief:
      'Door-to-door van at 07:30 to Barranquilla. Drop bags in El Prado, and be in your palco by 11:00 for the Batalla de Flores — floats, marimondas, cumbia and a city covered in cornstarch. Arepa de huevo in the evening.',
    connectionIds: ['c-ctg-baq'],
    routeIds: ['road-ctg-baq'],
    sleepPlaceId: 'baq-stay',
  },
  {
    day: 11,
    areaId: 'cartagena',
    title: 'Carnival: Gran Parada de Tradición',
    brief:
      'Slow morning, then the Gran Parada: hundreds of traditional dance groups from all over the coast, no floats. The soul of the Carnival.',
    sleepPlaceId: 'baq-stay',
  },
  {
    day: 12,
    areaId: 'cartagena',
    title: 'Back to Cartagena, one soft bed',
    brief:
      'Van back to Cartagena in the morning. A cooking class with a market visit, check into the splurge, plunge pool on the roof, then Getsemaní after dark.',
    connectionIds: ['c-baq-ctg'],
    routeIds: ['road-baq-ctg'],
    sleepPlaceId: 'ctg-lux',
  },
  {
    day: 13,
    areaId: 'rosario',
    title: 'Out to the reef',
    brief:
      'Posada launch from La Bodeguita at 08:30. Snorkel off the dock once the day boats are gone, and the plankton lagoon after dark.',
    connectionIds: ['c-ctg-rosario'],
    routeIds: ['boat-ctg-rosario'],
    sleepPlaceId: 'ros-posada',
  },
  {
    day: 14,
    areaId: 'rosario',
    title: 'A day of deliberately nothing',
    brief:
      'Nothing booked. Hammock, book, sea, repeat. Kayak the mangroves in the late afternoon if you get restless.',
    sleepPlaceId: 'ros-posada',
  },
  {
    day: 15,
    areaId: 'santa-marta',
    title: 'Boat back, along the coast',
    brief:
      'Earliest boat back to Cartagena, then the van along the coast to Santa Marta (~4.5 h). Repack into a 6 kg trek bag tonight and leave the rest with the operator.',
    connectionIds: ['c-rosario-smr'],
    routeIds: ['boat-rosario-ctg', 'road-ctg-smr'],
    sleepPlaceId: 'smr-hostel',
  },
  {
    day: 16,
    areaId: 'ciudad-perdida',
    title: 'Trek day 1 — into the Sierra',
    brief:
      'Operator jeep at 09:00 to El Mamey. Lunch, then 8 km and 700 m of climbing to the first camp. River swim before dinner. No signal from here.',
    connectionIds: ['t-smr-mamey'],
    routeIds: ['trek-ciudad-perdida'],
    sleepPlaceId: 'cp-trek',
  },
  {
    day: 17,
    areaId: 'ciudad-perdida',
    title: 'Trek day 2 — the long one',
    brief:
      '15 km, endless mud, the Kogui village of Mutanyi and three river crossings. Camp by mid-afternoon.',
    sleepPlaceId: 'cp-trek',
  },
  {
    day: 18,
    areaId: 'ciudad-perdida',
    title: 'Trek day 3 — 1 200 steps',
    brief:
      'Wade the Buritaca, then the mossy staircase up to Teyuna: 169 terraces at 1 200 m with mist pouring off them. Back down to sleep.',
    sleepPlaceId: 'cp-trek',
  },
  {
    day: 19,
    areaId: 'ciudad-perdida',
    title: 'Trek day 4 — walk out, up to Minca',
    brief:
      'Long descent to El Mamey, the best cold beer of your life, jeep back to Santa Marta. Pick up your bags and take the colectivo up to Minca for three nights of recovery.',
    connectionIds: ['t-smr-minca'],
    routeIds: ['road-perdida-smr', 'road-smr-minca'],
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 20,
    areaId: 'minca',
    title: 'Waterfall pools and a water-powered mill',
    brief:
      'Yoga at 07:00, Pozo Azul before the crowd, uphill to Finca La Victoria for the 1892 Pelton wheel, then Cascada Marinka. Trout by the river.',
    routeIds: ['hike-minca-cascadas'],
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 21,
    areaId: 'minca',
    title: 'Rest, or Cerro Kennedy',
    brief:
      'A rest day for trek legs. If you still have energy, the 03:00 jeep to Cerro Kennedy for sunrise at 3 080 m; otherwise birds at dawn and a hammock.',
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 22,
    areaId: 'tayrona',
    title: 'To the gates of Tayrona',
    brief:
      'Colectivo down to Santa Marta and the Palomino bus to El Zaino (~2.5 h). Sleep at a lodge by the gate so you are first in tomorrow. Tayrona should have reopened on the 16th — check.',
    connectionIds: ['t-smr-zaino'],
    routeIds: ['road-smr-minca', 'road-smr-tayrona'],
    sleepPlaceId: 'tay-lodge',
  },
  {
    day: 23,
    areaId: 'tayrona',
    title: 'Into Tayrona, hammock on a rock',
    brief:
      'Through the gate at 08:00. Walk the coast, snorkel La Piscina — the only safe swim — and claim a mirador hammock at Cabo San Juan before 14:00.',
    routeIds: ['hike-tayrona-coast'],
    sleepPlaceId: 'tay-hammock',
  },
  {
    day: 24,
    areaId: 'tayrona',
    title: 'Pueblito, a waterfall, and east',
    brief:
      'Boulder staircase up to Pueblito at 07:00, out to Calabazo, then off the bus at Quebrada Valencia for three waterfalls before carrying on to Palomino.',
    connectionIds: ['t-valencia', 'c-tayrona-palomino'],
    routeIds: ['hike-pueblito', 'hike-quebrada-valencia', 'road-tayrona-palomino'],
    sleepPlaceId: 'pal-cabana',
  },
  {
    day: 25,
    areaId: 'tayrona',
    title: 'Float the Río Palomino',
    brief:
      'Mototaxi upriver with an inner tube at 09:00, two hours drifting through jungle to the sea with the snow peaks behind you. Afternoon of nothing.',
    sleepPlaceId: 'pal-cabana',
  },
  {
    day: 26,
    areaId: 'tayrona',
    title: 'Palomino: nothing scheduled',
    brief:
      'Beach, hammock, surf lesson or yoga. A Kogui community visit if you want one, arranged through the community.',
    sleepPlaceId: 'pal-cabana',
  },
  {
    day: 27,
    areaId: 'tayrona',
    title: 'Last Caribbean day',
    brief:
      'Last swim, last sunset. Book the driver to the airport with your hotel and pack tonight.',
    sleepPlaceId: 'pal-cabana',
  },
  {
    day: 28,
    areaId: 'tayrona',
    title: 'Palomino → Santa Marta → Bogotá → home',
    brief:
      'Driver at 08:30 to Santa Marta airport (~2 h), a flight around 11:00–13:00 to Bogotá, land ~7 h before the 22:00 flight home. Collect your bags at El Dorado and re-check them for the international flight.',
    connectionIds: ['a-pal-smr', 'c-smr-bog'],
    routeIds: ['road-palomino-smr-airport', 'air-smr-bog'],
  },
]

export const TOTAL_DAYS = DAYS.length

/**
 * [day, placeId, start?, end?, note?, budgetOverride?, status?]
 * The budget override exists so a multi-day item — the trek, a 4-night finca —
 * is only charged to the budget once instead of on every day it appears.
 * Status 'idea' marks an alternative rather than a commitment.
 */
type Seed = [number, string, string?, string?, string?, number?, ('planned' | 'idea')?]

const SEEDS: Seed[] = [
  // ── Bogotá ──
  [1, 'bog-hostel', '20:30', undefined, 'Evening landing. Official taxi rank or Uber.'],
  [1, 'bog-ajiaco', '21:00', '22:00', 'Only if you are hungry and something is open', 0, 'idea'],
  [2, 'bog-monserrate', '06:00', '08:30', 'Walk up — free. Funicular down if the knees complain.'],
  [2, 'bog-paloquemao', '09:30', '11:00', 'Caldo de costilla for breakfast'],
  [2, 'bog-oro', '11:30', '13:30', 'Offering Room last · closed Mondays (today is a Friday)'],
  [2, 'bog-candelaria', '15:00', '18:00', 'Graffiti tour + chicha at Chorro de Quevedo'],
  [2, 'bog-ajiaco', '13:45', '14:45'],
  [2, 'bog-tejo', '19:00', '21:00', 'Gunpowder and beer'],
  [2, 'bog-chorrera', '07:00', '17:00', 'ALTERNATIVE: a 590 m waterfall instead of the city', undefined, 'idea'],

  // ── Eje Cafetero ──
  [3, 'sal-hostel', '15:00', undefined, '4 nights. Bus from Pereira drops at the plaza.'],
  [3, 'sal-trucha', '18:30', '20:00'],
  [4, 'sal-yoga', '07:30', '09:00'],
  [4, 'sal-coffee', '09:30', '13:00', 'Optional if coffee is not your thing'],
  [4, 'sal-filandia', '15:00', '20:00', 'Dinner at Helena Adentro'],
  [5, 'sal-cocora', '06:30', '13:30', 'ANTICLOCKWISE. First Willys at 06:30. Monday = quiet.'],
  [5, 'sal-tejo', '19:00', '21:00'],
  [6, 'sal-santa-rita', '07:30', '10:30', 'Swim under the middle fall'],
  [6, 'sal-termales', '15:00', '21:00', 'Buy the BALNEARIO ticket, not Hotel Termales'],
  [4, 'sal-horse', '14:00', '17:00', 'Instead of Filandia if you want to move', undefined, 'idea'],
  [6, 'sal-balsaje', '08:00', '13:00', 'ALTERNATIVE to Santa Rita', undefined, 'idea'],
  [6, 'sal-barbas', '06:00', '10:00', 'Swap for Santa Rita if you want howler monkeys instead', undefined, 'idea'],

  // ── Medellín ──
  [7, 'mde-hostel', '12:00', undefined, '2 nights in Laureles'],
  [7, 'mde-salsa', '19:00', '23:00'],
  [8, 'mde-comuna13', '09:00', '13:00', 'Casa Kolacho or Zippy — book direct'],
  [8, 'mde-arvi', '14:00', '18:30', 'Line L does not run on Mondays (today is a Thursday)'],
  [8, 'mde-metrocable', '18:30', '19:30', 'Ride line K back down as the lights come on', 0],
  [8, 'mde-food', '20:00', '21:30'],
  [8, 'mde-realcity', '09:30', '13:30', 'ALTERNATIVE morning: the centre instead of Comuna 13', undefined, 'idea'],
  [8, 'gua-penol', '08:00', '18:00', 'Dropped on purpose — here only if you change your mind', undefined, 'idea'],

  // ── Cartagena & the Carnival ──
  [9, 'ctg-hostel', '15:00', undefined],
  [9, 'ctg-walled', '17:00', '19:00', 'Beer from the shop, not Café del Mar'],
  [9, 'ctg-getsemani', '20:00', '23:00', 'If you still have energy', undefined, 'idea'],
  [10, 'baq-stay', '10:00', undefined, '2 nights. BOOK NOW — Carnival.'],
  [10, 'baq-batalla', '11:00', '18:00', 'Palco by 11:00. Cornstarch-proof clothes.'],
  [10, 'baq-arepa', '19:00', '20:00'],
  [11, 'baq-museo', '09:00', '10:30', 'Slow morning, if it is open', undefined, 'idea'],
  [11, 'baq-parada', '11:00', '17:00'],
  [11, 'baq-puerto-colombia', '17:30', '19:30', 'Sunset at the pier, if you still have legs', undefined, 'idea'],
  [11, 'baq-arepa', '18:00', '19:00', undefined, 0],
  [12, 'ctg-food', '11:00', '14:00', 'Cooking class with a market visit (Bazurto is best at dawn)'],
  [12, 'ctg-lux', '15:00', undefined, '★ THE SPLURGE'],
  [12, 'ctg-getsemani', '20:00', '23:00'],
  [12, 'ctg-salsa', '18:00', '19:30', 'Champeta class', undefined, 'idea'],
  [12, 'ctg-palenque', '08:00', '14:00', 'ALTERNATIVE to the cooking class — needs an early van back', undefined, 'idea'],
  [12, 'ctg-playa-blanca', '08:00', '15:00', 'Fallback beach day if plans change', undefined, 'idea'],
  [12, 'ctg-sanfelipe', '16:00', '17:30', 'Late afternoon, when it cools', undefined, 'idea'],

  // ── Islas del Rosario ──
  [13, 'ros-posada', '10:00', undefined, '2 nights. CASH for everything.'],
  [13, 'ros-snorkel', '11:00', '14:00'],
  [13, 'ros-biolum', '19:30', '21:30', 'Close to new moon — good timing'],
  [14, 'ros-hammock-day', '08:00', '16:00'],
  [14, 'ros-kayak', '16:00', '18:00'],
  [14, 'ros-dive', '08:00', '12:00', 'Try-dive or two tanks if you want one', undefined, 'idea'],

  // ── Santa Marta ──
  [15, 'smr-hostel', '19:00', undefined, 'Pack ≤6 kg for the trek. Leave the rest at the operator office.'],

  // ── Ciudad Perdida ──
  [16, 'cp-trek', '09:00', '17:00', 'Jeep + 8 km to the first camp. Full package price charged here.'],
  [16, 'cp-river', '16:30', '17:30'],
  [17, 'cp-trek', '06:30', '15:00', '15 km. The long day.', 0],
  [17, 'cp-mutanyi', '11:00', '12:00', 'Ask before every photo'],
  [18, 'cp-trek', '05:30', '16:00', undefined, 0],
  [18, 'cp-teyuna', '07:00', '10:00', 'Ask the guide to go up before the other groups'],
  [19, 'cp-trek', '06:00', '13:00', 'Walk out', 0],
  [19, 'minca-finca', '17:00', undefined, '3 nights. Mototaxi up before dark.'],
  [19, 'minca-lazyc', '19:00', '20:30'],

  // ── Minca ──
  [20, 'minca-yoga', '07:00', '08:30'],
  [20, 'minca-pozoazul', '08:45', '11:00', 'Free, and empty before 09:00'],
  [20, 'minca-victoria', '13:00', '15:30'],
  [20, 'minca-marinka', '16:00', '18:00'],
  [21, 'minca-birds', '06:00', '09:00', 'Gentle — trek legs'],
  [21, 'minca-cacao', '15:00', '17:00'],
  [21, 'minca-kennedy', '03:30', '12:00', 'Only if the legs have recovered', undefined, 'idea'],
  [21, 'minca-escondida', '09:00', '13:00', 'Short, easy alternative', undefined, 'idea'],

  // ── Tayrona & Palomino ──
  [22, 'tay-lodge', '13:00', undefined, 'Check the 2027 reopening date and buy the entrance online'],
  [23, 'tay-coast', '08:00', '12:00', 'First through the gate'],
  [23, 'tay-arrecifes', '09:15', '09:45', 'Look, do not swim'],
  [23, 'tay-piscina', '12:00', '14:00', 'The only safe swim in the park'],
  [23, 'tay-hammock', '14:00', undefined, 'Mirador hut. CASH.'],
  [23, 'tay-cabo-beach', '15:30', '18:00', 'Swim once the day-trippers leave'],
  [24, 'tay-pueblito', '07:00', '11:30', 'Exit via Calabazo — no backtracking'],
  [24, 'tay-valencia', '12:30', '15:00', 'Get off the bus, swim, get back on'],
  [24, 'pal-cabana', '16:30', undefined, '4 nights'],
  [24, 'pal-fish', '18:30', '20:00'],
  [25, 'pal-yoga', '07:00', '08:30'],
  [25, 'pal-tubing', '09:00', '13:00'],
  [25, 'pal-beach', '17:00', '18:30', 'Sunset — snow peaks if it is clear'],
  [26, 'pal-surf', '08:00', '10:00'],
  [26, 'pal-costeno', '11:00', '17:00', 'A half day at the surf camp down the coast', undefined, 'idea'],
  [26, 'pal-kogui', '14:00', '18:00', 'Arrange through the community, not an agency', undefined, 'idea'],
  [26, 'smr-taganga-dive', '07:00', '15:00', 'A long day trip back west, only if you miss the water', undefined, 'idea'],
  [27, 'pal-beach', '06:00', '07:30', 'Sunrise for the snow peaks', 0],
  [27, 'pal-fish', '18:30', '20:00', 'Last dinner on the coast'],
]
export const SEED_ITEMS: ItineraryItem[] = SEEDS.map(
  ([day, placeId, start, end, note, budget, status], i) => ({
    id: `s${i}-d${day}-${placeId}`,
    placeId,
    day,
    start,
    end,
    note,
    budget,
    status: status ?? 'planned',
  }),
)

/**
 * Costs that are not tied to a single place or connection.
 * Ground and air transport inside Colombia is priced per connection in
 * transport.ts, so it is deliberately absent here.
 */
export const BUDGET_EXTRAS = [
  { id: 'x-intl', label: 'International flights, BCN ⇄ BOG (booked — log the real price in Money)', category: 'travel' as const, amount: 1800 },
  { id: 'x-insurance', label: 'Travel + adventure insurance (2 pax, 4 weeks, covers trekking & diving)', category: 'travel' as const, amount: 260 },
  { id: 'x-food', label: `Unlisted meals & drinks (~${DAYS.length} days × 30 USD for two)`, category: 'eat' as const, amount: DAYS.length * 30 },
  { id: 'x-sim', label: 'Claro eSIM ×2, cash withdrawal fees', category: 'travel' as const, amount: 60 },
  { id: 'x-misc', label: 'Laundry, tips, sunscreen, the third michelada', category: 'travel' as const, amount: 180 },
  { id: 'x-buffer', label: 'Contingency — weather, re-routes, one bad decision', category: 'travel' as const, amount: 600 },
]
