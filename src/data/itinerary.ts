import type { DaySpec, ItineraryItem } from './types'

export const TRIP_NAME = 'Ruta Salvaje'
export const TRIP_SUBTITLE = 'Colombia · 26 days'
export const TRAVELLERS = ['Jason', 'Novia'] as const
/**
 * Default departure date — change it in Settings, everything re-dates itself.
 * Mid-January is the driest stretch on the Caribbean coast and in the Sierra,
 * it dodges the Colombian holiday peak (20 Dec – 10 Jan, when prices double),
 * and Ciudad Perdida is open (the trail closes every September).
 */
export const DEFAULT_START = '2027-01-11'

/**
 * South to north, finishing horizontal.
 * Altitude first while the lungs are fresh, the trek in the middle, and the
 * last three days on a reef with nothing scheduled.
 */
export const DAYS: DaySpec[] = [
  {
    day: 1,
    areaId: 'bogota',
    title: 'Land at 2 640 m',
    brief:
      'Arrive, drop bags in La Candelaria, and do absolutely nothing strenuous — altitude sickness is real and it ruins day 2. Slow walk through the old town, ajiaco, early night.',
    connectionIds: ['a-bog-in'],
    sleepPlaceId: 'bog-hostel',
  },
  {
    day: 2,
    areaId: 'bogota',
    title: 'A hill, a market, and 55 000 gold objects',
    brief:
      'Quebrada La Vieja at 05:30 to acclimatise properly (free, and every Bogotano does it), Paloquemao for breakfast and fruit you have never heard of, the Museo del Oro when it opens, then the graffiti tour through La Candelaria.',
    sleepPlaceId: 'bog-hostel',
  },
  {
    day: 3,
    areaId: 'bogota',
    title: 'Monserrate at dawn, then salt',
    brief:
      'Up the mountain on foot at 05:30 while the savanna is still clear — the path is free, only the cable car costs. Then north to the salt cathedral, 180 m underground. If you would rather have waterfalls than salt, swap in La Chorrera.',
    connectionIds: ['t-bog-monserrate', 't-bog-zipaquira'],
    sleepPlaceId: 'bog-hostel',
  },
  {
    day: 4,
    areaId: 'eje-cafetero',
    title: 'South-west to the coffee cordillera',
    brief:
      'Morning flight to Pereira, bus to Salento, and you are on a bamboo balcony by mid-afternoon with coffee plants to the fence. Trout for dinner on Calle Real.',
    connectionIds: ['c-bog-eje', 'a-pei-in'],
    routeIds: ['air-bog-pei', 'road-pei-salento'],
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 5,
    areaId: 'eje-cafetero',
    title: 'Valle de Cocora',
    brief:
      'First Willys jeep at 06:30. Anticlockwise loop: seven hanging bridges and cloud forest first, hot chocolate with cheese at Acaime, then down through 60-metre wax palms in better light than anyone walking the other way. Tejo and beer in the evening.',
    connectionIds: ['t-salento-cocora'],
    routeIds: ['hike-cocora'],
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 6,
    areaId: 'eje-cafetero',
    title: 'Pick your own coffee',
    brief:
      'Yoga on the deck, then four hours on a family finca with a basket on your hip: pulp, dry, roast, cup. Afternoon in Filandia — the mirador tower and dinner at Helena Adentro.',
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 7,
    areaId: 'eje-cafetero',
    title: 'A waterfall, then 70 °C water',
    brief:
      'Cascada Santa Rita in the morning: three falls and a pool cold enough to hurt. Then the long haul to Termales de Santa Rosa for the evening session — volcanic pools at the foot of a 170 m waterfall, in the dark, in steam.',
    connectionIds: ['t-salento-termales'],
    routeIds: ['hike-santa-rita'],
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 8,
    areaId: 'medellin',
    title: 'North to eternal spring',
    brief:
      'Bus over the Cauca valley to Medellín (or the 45-minute flight into the in-city airport if the bus sounds like a punishment). Laureles by evening. Bandeja paisa, once, properly.',
    connectionIds: ['c-eje-mde'],
    routeIds: ['road-salento-medellin'],
    sleepPlaceId: 'mde-hostel',
  },
  {
    day: 9,
    areaId: 'medellin',
    title: 'Comuna 13, then cloud forest',
    brief:
      'Metro to San Javier for a 09:00 tour with someone who grew up on that hillside. Then the metrocables up and over the ridge into Parque Arví — 1 760 hectares of cloud forest reached on a metro ticket — and back down as the valley lights come on.',
    connectionIds: ['t-mde-comuna13', 't-mde-arvi'],
    routeIds: ['hike-arvi'],
    sleepPlaceId: 'mde-hostel',
  },
  {
    day: 10,
    areaId: 'medellin',
    title: 'East to the lake district',
    brief:
      'Bus from Terminal del Norte to Guatapé. Zócalos in the late afternoon once the day-trippers have gone, cabin on the water, kayak at the dock for tomorrow.',
    connectionIds: ['c-mde-guatape'],
    routeIds: ['road-mde-guatape'],
    sleepPlaceId: 'gua-stay',
  },
  {
    day: 11,
    areaId: 'minca',
    title: 'A rock at dawn, the Sierra by dusk',
    brief:
      'Kayak on glass at 06:30, 740 steps up La Piedra at 07:30 while it is empty, then straight to Rionegro airport — which is closer to Guatapé than Medellín is — and fly to the Caribbean. Mototaxi up to Minca before dark.',
    connectionIds: ['t-guatape-penol', 'c-mde-smr', 'a-smr-in'],
    routeIds: ['hike-penol', 'road-guatape-rionegro', 'air-mde-smr', 'road-smr-minca'],
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 12,
    areaId: 'minca',
    title: 'Waterfall pools and a water-powered mill',
    brief:
      'Yoga at 07:00, down to Pozo Azul before the crowd (free, two stacked pools, a rope swing), uphill to Finca La Victoria for the 1892 Pelton wheel, then Cascada Marinka and a hammock over the drop. Trout by the river.',
    routeIds: ['hike-minca-cascadas'],
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 13,
    areaId: 'minca',
    title: 'Cerro Kennedy, 3 080 m',
    brief:
      'Alarm at 03:00. Jeep to La Tagua, walk three hours in the dark, sunrise over Pico Colón and 5 700 m of snow 45 km away. Back down by noon, sleep in the afternoon, pack the trek bag tonight — under 6 kg.',
    connectionIds: ['t-minca-tagua'],
    routeIds: ['hike-cerro-kennedy'],
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 14,
    areaId: 'ciudad-perdida',
    title: 'Trek day 1 — into the Sierra',
    brief:
      'Operator jeep at 09:00 to El Mamey. Lunch, then 8 km and 700 m of climbing to Campamento Adán. River swim before dinner. No signal from here.',
    connectionIds: ['t-smr-mamey'],
    routeIds: ['road-minca-mamey', 'trek-ciudad-perdida'],
    sleepPlaceId: 'cp-trek',
  },
  {
    day: 15,
    areaId: 'ciudad-perdida',
    title: 'Trek day 2 — the long one',
    brief:
      '15 km, endless mud, the Kogui village of Mutanyi, and three river crossings. Camp Mumake by mid-afternoon. Frogs all night.',
    sleepPlaceId: 'cp-trek',
  },
  {
    day: 16,
    areaId: 'ciudad-perdida',
    title: 'Trek day 3 — 1 200 steps',
    brief:
      'Wade the Buritaca, then the mossy staircase up through the trees to Teyuna. 169 terraces at 1 200 m with mist pouring off them. Back down to Paraíso to sleep.',
    sleepPlaceId: 'cp-trek',
  },
  {
    day: 17,
    areaId: 'ciudad-perdida',
    title: 'Trek day 4 — walk out',
    brief:
      'Long descent to El Mamey, the best cold beer of your life, jeep back to Santa Marta. Shower. Sleep in a bed with a fan.',
    routeIds: ['road-perdida-smr'],
    sleepPlaceId: 'smr-hostel',
  },
  {
    day: 18,
    areaId: 'santa-marta',
    title: 'Recovery, laundry, tanks',
    brief:
      'Deliberately soft. Everything into the laundry by weight, then Taganga in the morning for a two-tank dive if the legs allow. Ceviche on the Camellín at sunset. If the legs refuse, Playa Cristal is horizontal and 20 m of visibility.',
    sleepPlaceId: 'smr-hostel',
  },
  {
    day: 19,
    areaId: 'tayrona',
    title: 'Into Tayrona, hammock on a rock',
    brief:
      'First bus from the Mercado at 06:00 to be at El Zaino for the 08:00 opening. Walk the coast, snorkel La Piscina — the only safe swim in the park — and claim a mirador hammock at Cabo San Juan before 14:00.',
    connectionIds: ['t-smr-zaino'],
    routeIds: ['road-smr-tayrona', 'hike-tayrona-coast'],
    sleepPlaceId: 'tay-hammock',
  },
  {
    day: 20,
    areaId: 'tayrona',
    title: 'Pueblito, a waterfall, and east',
    brief:
      'Boulder staircase up to Pueblito Chairama at 07:00 — already covered by your wristband and almost empty. Out to Calabazo, then get off the bus at Quebrada Valencia and swim under three waterfalls for 5 000 COP before carrying on to Palomino.',
    connectionIds: ['t-valencia', 'c-tayrona-palomino'],
    routeIds: ['hike-pueblito', 'hike-quebrada-valencia', 'road-tayrona-palomino'],
    sleepPlaceId: 'pal-cabana',
  },
  {
    day: 21,
    areaId: 'tayrona',
    title: 'Float the Río Palomino',
    brief:
      'Mototaxi upriver with an inner tube at 09:00, two hours of drifting through jungle to the sea with the snow peaks behind you. Afternoon of nothing. Last Caribbean sunset on this coast.',
    sleepPlaceId: 'pal-cabana',
  },
  {
    day: 22,
    areaId: 'cartagena',
    title: 'West to the walled city',
    brief:
      'Door-to-door van at 07:00, six and a half hours along the coast. Drop bags in Getsemaní, then the ramparts at golden hour with shop-bought beer instead of Café del Mar prices.',
    connectionIds: ['c-palomino-cartagena'],
    routeIds: ['road-palomino-cartagena'],
    sleepPlaceId: 'ctg-hostel',
  },
  {
    day: 23,
    areaId: 'cartagena',
    title: 'Bazurto, and one soft bed',
    brief:
      'Mercado Bazurto with a guide at 07:00 — the real eating in this city. Siesta through the heat, check into the splurge, plunge pool on the roof, then Getsemaní after dark.',
    sleepPlaceId: 'ctg-lux',
  },
  {
    day: 24,
    areaId: 'san-bernardo',
    title: 'Two hours south to the reef',
    brief:
      'Fast launch from Bodeguita at 08:30. Múcura by 10:30. Snorkel the drop-off straight off the beach, then the bioluminescent lagoon after dark — the strangest twenty minutes of the trip.',
    connectionIds: ['c-cartagena-islands'],
    routeIds: ['boat-cartagena-mucura'],
    sleepPlaceId: 'sb-posada',
  },
  {
    day: 25,
    areaId: 'san-bernardo',
    title: 'A day of deliberately nothing',
    brief:
      'Scheduled uselessness, and the reason the islands are at the end rather than the middle. Hammock, book, sea, repeat. One short boat to Santa Cruz del Islote in the afternoon with a community guide.',
    sleepPlaceId: 'sb-posada',
  },
  {
    day: 26,
    areaId: 'san-bernardo',
    title: 'Last swim, then home',
    brief:
      'One more snorkel at 06:30, then the morning launch back to Cartagena. The airport is inside the city, fifteen minutes from the dock — which is exactly why this buffer day exists. Long-haul home.',
    connectionIds: ['c-islands-out'],
    routeIds: ['boat-mucura-cartagena', 'local-ctg-airport'],
  },
]

export const TOTAL_DAYS = DAYS.length

/**
 * [day, placeId, start?, end?, note?, budgetOverride?, status?]
 * The budget override exists so a multi-day item — the trek, a 3-night finca —
 * is only charged to the budget once instead of on every day it appears.
 * Status 'idea' marks an alternative rather than a commitment.
 */
type Seed = [number, string, string?, string?, string?, number?, ('planned' | 'idea')?]

const SEEDS: Seed[] = [
  // ── Bogotá ──
  [1, 'bog-hostel', '15:00', undefined, 'Check in, sleep off the flight'],
  [1, 'bog-candelaria', '16:30', '19:00', 'Gentle. No hills today — the altitude will find you.'],
  [1, 'bog-ajiaco', '19:15', '20:15'],
  [2, 'bog-lavieja', '05:30', '07:30', 'Free, guarded, and the best acclimatisation there is'],
  [2, 'bog-paloquemao', '08:00', '09:30', 'Caldo de costilla for breakfast'],
  [2, 'bog-oro', '10:30', '13:00', 'Offering Room last'],
  [2, 'bog-candelaria', '15:00', '18:00', 'Graffiti tour + chicha at Chorro de Quevedo'],
  [2, 'bog-usaquen', '18:30', '20:00', 'Only if it is a Sunday', 0, 'idea'],
  [3, 'bog-monserrate', '05:30', '09:00', 'Walk up — free. Funicular down only if the knees complain.'],
  [3, 'bog-zipaquira', '11:00', '16:00', 'Turistren steam train instead of the bus if it is a weekend'],
  [3, 'bog-chorrera', '07:00', '17:00', 'ALTERNATIVE to Zipaquirá: 590 m waterfall instead of salt', undefined, 'idea'],
  [3, 'bog-guatavita', '11:00', '17:00', 'Only with a private driver, combined with Zipaquirá', undefined, 'idea'],

  // ── Eje Cafetero ──
  [4, 'sal-hostel', '16:00', undefined, 'Bus from Pereira drops at the plaza'],
  [4, 'sal-trucha', '18:30', '20:00'],
  [5, 'sal-cocora', '06:30', '13:30', 'ANTICLOCKWISE. First Willys at 06:30.'],
  [5, 'sal-tejo', '19:00', '21:00'],
  [6, 'sal-yoga', '07:00', '08:30'],
  [6, 'sal-coffee', '09:00', '13:00'],
  [6, 'sal-filandia', '15:00', '20:00', 'Dinner at Helena Adentro'],
  [7, 'sal-santa-rita', '07:30', '10:30', 'Swim under the middle fall'],
  [7, 'sal-termales', '15:00', '21:00', 'Buy the BALNEARIO ticket, not Hotel Termales'],
  [7, 'sal-barbas', '06:00', '10:00', 'Swap for Santa Rita if you want howler monkeys instead', undefined, 'idea'],

  // ── Medellín ──
  [8, 'mde-hostel', '18:00', undefined],
  [8, 'mde-food', '19:30', '21:00'],
  [9, 'mde-comuna13', '09:00', '13:00', 'Casa Kolacho or Zippy — book direct'],
  [9, 'mde-arvi', '14:00', '18:30', 'Line L does not run on Mondays'],
  [9, 'mde-metrocable', '18:30', '19:30', 'Ride line K back down as the lights come on', 0],
  [10, 'gua-stay', '14:00', undefined],
  [10, 'gua-zocalos', '16:30', '18:30'],
  [11, 'gua-kayak', '06:30', '08:00'],
  [11, 'gua-penol', '08:15', '10:00', '740 steps before the queues'],

  // ── Minca ──
  [11, 'minca-finca', '19:00', undefined, 'Mototaxi up before dark'],
  [12, 'minca-yoga', '07:00', '08:30'],
  [12, 'minca-pozoazul', '08:45', '11:00', 'Free, and empty before 09:00'],
  [12, 'minca-victoria', '13:00', '15:30'],
  [12, 'minca-marinka', '16:00', '18:00'],
  [12, 'minca-lazyc', '19:00', '20:30'],
  [13, 'minca-kennedy', '03:30', '12:00', 'Jeep to La Tagua booked last night'],
  [13, 'minca-escondida', '07:00', '12:00', 'Swap for Cerro Kennedy if the weather is closed in', undefined, 'idea'],
  [13, 'cp-trek', '19:00', '20:00', 'Pack ≤6 kg. Leave the rest at the operator office.', 0],

  // ── Ciudad Perdida ──
  [14, 'cp-trek', '09:00', '17:00', 'Jeep + 8 km to Camp Adán. Full package price charged here.'],
  [14, 'cp-river', '16:30', '17:30'],
  [15, 'cp-trek', '06:30', '15:00', '15 km. The long day.', 0],
  [15, 'cp-mutanyi', '11:00', '12:00', 'Ask before every photo'],
  [16, 'cp-trek', '05:30', '16:00', undefined, 0],
  [16, 'cp-teyuna', '07:00', '10:00', 'Ask the guide to go up before the other groups'],
  [17, 'cp-trek', '06:00', '13:00', 'Walk out', 0],
  [17, 'smr-hostel', '17:00', undefined, 'Laundry in, AC on'],

  // ── Santa Marta ──
  [18, 'smr-taganga-dive', '08:00', '13:00', 'Only if the legs cooperate'],
  [18, 'smr-ceviche', '17:30', '19:30'],
  [18, 'smr-playa-cristal', '09:00', '15:00', 'Alternative to the dive: horizontal, 20 m visibility', undefined, 'idea'],
  [18, 'smr-quinta', '15:00', '17:00', 'If you want shade and history', undefined, 'idea'],

  // ── Tayrona ──
  [19, 'tay-coast', '08:00', '12:00', 'First bus 06:00 from Mercado Público'],
  [19, 'tay-piscina', '12:00', '14:00', 'The only safe swim in the park'],
  [19, 'tay-hammock', '14:00', undefined, 'Mirador hut. CASH.'],
  [20, 'tay-pueblito', '07:00', '11:30', 'Exit via Calabazo — no backtracking'],
  [20, 'tay-valencia', '12:30', '15:00', 'Get off the bus, swim, get back on'],
  [20, 'pal-cabana', '16:30', undefined],
  [20, 'pal-fish', '18:30', '20:00'],
  [21, 'pal-tubing', '09:00', '13:00'],
  [21, 'pal-kogui', '14:00', '18:00', 'Arrange through the community, not an agency', undefined, 'idea'],

  // ── Cartagena ──
  [22, 'ctg-hostel', '14:30', undefined],
  [22, 'ctg-walled', '17:00', '19:00', 'Beer from the shop, not Café del Mar'],
  [23, 'ctg-food', '07:00', '11:00', 'Bazurto with a guide'],
  [23, 'ctg-lux', '15:00', undefined, '★ THE SPLURGE'],
  [23, 'ctg-getsemani', '20:00', '23:00'],
  [23, 'ctg-sanfelipe', '08:00', '09:30', 'Only at 08:00 — after that you cook', undefined, 'idea'],

  // ── Islands ──
  [24, 'sb-posada', '10:30', undefined, 'Bring all the cash you need for three days'],
  [24, 'sb-snorkel', '11:30', '14:30'],
  [24, 'sb-biolum', '19:30', '21:30', 'CHECK THE MOON PHASE before locking these dates'],
  [25, 'sb-hammock-day', '08:00', '15:00'],
  [25, 'sb-islote', '15:30', '17:30'],
  [25, 'sb-dive', '08:00', '13:00', 'Two tanks on reef with nobody on it', undefined, 'idea'],
  [26, 'sb-snorkel', '06:30', '08:00', 'One last time', 0],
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
  { id: 'x-intl', label: 'International flights (2 pax, return into BOG / out of CTG)', category: 'travel' as const, amount: 1560 },
  { id: 'x-insurance', label: 'Travel + adventure insurance (2 pax, 4 weeks, covers trekking & diving)', category: 'travel' as const, amount: 260 },
  { id: 'x-food', label: `Unlisted meals & drinks (~${DAYS.length} days × 30 USD for two)`, category: 'eat' as const, amount: DAYS.length * 30 },
  { id: 'x-sim', label: 'Claro eSIM ×2, cash withdrawal fees', category: 'travel' as const, amount: 60 },
  { id: 'x-misc', label: 'Laundry, tips, sunscreen, the third michelada', category: 'travel' as const, amount: 180 },
  { id: 'x-buffer', label: 'Contingency — weather, re-routes, one bad decision', category: 'travel' as const, amount: 600 },
]
