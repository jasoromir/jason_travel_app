import type { DaySpec, ItineraryItem } from './types'

export const TRIP_NAME = 'Ruta Salvaje'
export const TRIP_SUBTITLE = 'Colombia · 28 days'
export const TRAVELLERS = ['Jason', 'Novia'] as const
/**
 * Booked: land in Bogotá Thu 28 Jan 2027 (evening), fly home from Bogotá
 * Wed 24 Feb 2027 at 22:00. Change it in Settings and everything re-dates.
 * The route is built around three fixed dates: the Barranquilla Carnival
 * (Batalla de Flores Sat 6 Feb), Tayrona's yearly closure (usually 1–15 Feb —
 * confirm the 2027 dates) and the 22:00 flight home on 24 Feb.
 */
export const DEFAULT_START = '2027-01-28'

/**
 * Bogotá → coffee country → night bus → Medellín & Guatapé → Barranquilla Carnival → Cartagena →
 * Rosario → five nights in Minca while Tayrona is closed → Tayrona → Palomino → home.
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
      'Monserrate on foot at dawn, Paloquemao for breakfast and fruit you have never heard of, the Museo del Oro, the graffiti tour through La Candelaria, and tejo with beer to finish.',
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
    title: 'Coffee and hot springs (Sunday)',
    brief:
      'Cocora is packed on Sundays, so today is the slow one: yoga, a few hours on a family coffee finca (skip it if coffee bores you), then the evening session at the Termales de Santa Rosa — volcanic pools under a 170 m waterfall.',
    connectionIds: ['t-salento-termales'],
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 5,
    areaId: 'eje-cafetero',
    title: 'Valle de Cocora',
    brief:
      'First Willys jeep at 06:30 on a Monday, when the valley is quiet. Anticlockwise loop: cloud forest and hanging bridges first, hot chocolate at Acaime, then down through 60-metre wax palms. Tejo in the evening.',
    connectionIds: ['t-salento-cocora'],
    routeIds: ['hike-cocora'],
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 6,
    areaId: 'eje-cafetero',
    title: 'Waterfall, Filandia, night bus',
    brief:
      'Cascada Santa Rita in the morning, check out, the afternoon and dinner in Filandia, then the bus to Pereira and the overnight bus to Medellín (~22:30 → ~05:30). Jumper on — the AC is arctic.',
    connectionIds: ['c-eje-mde'],
    routeIds: ['hike-santa-rita', 'road-salento-medellin'],
  },
  {
    day: 7,
    areaId: 'medellin',
    title: 'Dawn in Medellín, Comuna 13',
    brief:
      'Off the bus at first light, breakfast and a nap in Laureles. Comuna 13 with a local guide in the afternoon, then the metrocable over the valley as the lights come on.',
    connectionIds: ['t-mde-comuna13'],
    sleepPlaceId: 'mde-hostel',
  },
  {
    day: 8,
    areaId: 'medellin',
    title: 'Day trip: Guatapé & El Peñol',
    brief:
      'Early bus from Terminal del Norte (~2 h). 740 steps up La Piedra del Peñol before the queues, a boat among the islands, lunch and the painted zócalos of Guatapé, back to Medellín by evening — salsa class in Laureles if you still have legs.',
    connectionIds: ['c-mde-guatape', 't-guatape-penol'],
    routeIds: ['road-mde-guatape', 'hike-penol'],
    sleepPlaceId: 'mde-hostel',
  },
  {
    day: 9,
    areaId: 'medellin',
    title: 'Medellín, then fly to the Carnival',
    brief:
      'Real City walking tour of the centre and Plaza Botero, or the metrocable up to Parque Arví. Afternoon free, then the evening flight from Rionegro to Barranquilla.',
    connectionIds: ['t-mde-arvi', 'c-mde-baq'],
    routeIds: ['local-mde-airport', 'air-mde-baq'],
    sleepPlaceId: 'baq-stay',
  },
  {
    day: 10,
    areaId: 'cartagena',
    title: 'Carnival: Batalla de Flores',
    brief:
      'You are already in Barranquilla. Slow breakfast, then be in your palco by 11:00 for the Batalla de Flores — floats, marimondas, cumbia and a city covered in cornstarch. Arepa de huevo in the evening.',
    sleepPlaceId: 'baq-stay',
  },
  {
    day: 11,
    areaId: 'cartagena',
    title: 'Carnival: Gran Parada de Tradición',
    brief:
      'Slow morning (the Carnival museum, if open), then the Gran Parada: hundreds of traditional dance groups from all over the coast, no floats. The soul of the Carnival.',
    sleepPlaceId: 'baq-stay',
  },
  {
    day: 12,
    areaId: 'cartagena',
    title: 'To Cartagena, one soft bed',
    brief:
      'Van down the coast in the morning (~2 h). A cooking class or a walk on the walls, check into the splurge, plunge pool on the roof, then Getsemaní after dark.',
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
    areaId: 'rosario',
    title: 'Dive, or the other islands',
    brief:
      'The extra island day: a try-dive or two tanks, a boat trip around the archipelago, or simply more of yesterday. Last plankton swim tonight.',
    sleepPlaceId: 'ros-posada',
  },
  {
    day: 16,
    areaId: 'minca',
    title: 'Islands to the cloud forest',
    brief:
      'The long one: earliest boat back, the van along the coast to Santa Marta (~4.5 h), and a taxi up to Minca for five nights. Dinner at the finca and an early night.',
    connectionIds: ['c-rosario-smr'],
    routeIds: ['boat-rosario-ctg', 'road-ctg-smr', 'road-smr-minca'],
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 17,
    areaId: 'minca',
    title: 'Waterfall pools and a water-powered mill',
    brief:
      'Yoga at 07:00, Pozo Azul before the crowd, uphill to Finca La Victoria for the 1892 Pelton wheel, then Cascada Marinka. Trout by the river.',
    routeIds: ['hike-minca-cascadas'],
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 18,
    areaId: 'minca',
    title: 'Cerro Kennedy at sunrise',
    brief:
      'Alarm at 03:00, jeep to La Tagua, three hours walking in the dark for sunrise at 3 080 m over Pico Colón. Back by noon, sleep in the afternoon. (Too much? Swap for Cascada Escondida.)',
    connectionIds: ['t-minca-tagua'],
    routeIds: ['hike-cerro-kennedy'],
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 19,
    areaId: 'minca',
    title: 'Birds, cacao and Los Pinos',
    brief:
      'A gentle day: birding at dawn, a cacao tour where you make your own chocolate, and Los Pinos viewpoint for sunset over Santa Marta and the sea.',
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 20,
    areaId: 'minca',
    title: 'A day down at the coast',
    brief:
      'Down to the sea for the day: a two-tank dive out of Taganga, or a boat to Playa Cristal for the clearest snorkelling in the area. Back up to Minca for the last night.',
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 21,
    areaId: 'tayrona',
    title: 'To the gates of Tayrona',
    brief:
      'Colectivo down to Santa Marta and the Palomino bus to El Zaino (~2.5 h). Sleep at a lodge by the gate so you are first in tomorrow. Tayrona usually reopens on the 16th — check.',
    connectionIds: ['t-smr-zaino'],
    routeIds: ['road-smr-minca', 'road-smr-tayrona'],
    sleepPlaceId: 'tay-lodge',
  },
  {
    day: 22,
    areaId: 'tayrona',
    title: 'Into Tayrona, hammock on a rock',
    brief:
      'Through the gate at 08:00. Walk the coast, snorkel La Piscina — the only safe swim — and claim a mirador hammock at Cabo San Juan before 14:00.',
    routeIds: ['hike-tayrona-coast'],
    sleepPlaceId: 'tay-hammock',
  },
  {
    day: 23,
    areaId: 'tayrona',
    title: 'Pueblito, a waterfall, and east',
    brief:
      'Boulder staircase up to Pueblito at 07:00, out to Calabazo, then off the bus at Quebrada Valencia for three waterfalls before carrying on to Palomino.',
    connectionIds: ['t-valencia', 'c-tayrona-palomino'],
    routeIds: ['hike-pueblito', 'hike-quebrada-valencia', 'road-tayrona-palomino'],
    sleepPlaceId: 'pal-cabana',
  },
  {
    day: 24,
    areaId: 'tayrona',
    title: 'Float the Río Palomino',
    brief:
      'Mototaxi upriver with an inner tube at 09:00, two hours drifting through jungle to the sea with the snow peaks behind you. Afternoon of nothing.',
    sleepPlaceId: 'pal-cabana',
  },
  {
    day: 25,
    areaId: 'tayrona',
    title: 'Palomino: surf and yoga',
    brief:
      'Beach yoga in the morning, a beginner surf lesson, and the sunset at the river mouth.',
    sleepPlaceId: 'pal-cabana',
  },
  {
    day: 26,
    areaId: 'tayrona',
    title: 'Palomino: nothing scheduled',
    brief:
      'Beach and hammock. A half day at Costeño Beach, or a Kogui community visit arranged through the community, if you want one.',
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
 * The budget override exists so a multi-day item — a 5-night finca —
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
  [2, 'bog-ajiaco', '13:45', '14:45'],
  [2, 'bog-candelaria', '15:00', '18:00', 'Graffiti tour + chicha at Chorro de Quevedo'],
  [2, 'bog-tejo', '19:00', '21:00', 'Gunpowder and beer'],
  [2, 'bog-chorrera', '07:00', '17:00', 'ALTERNATIVE: a 590 m waterfall instead of the city', undefined, 'idea'],

  // ── Eje Cafetero ──
  [3, 'sal-hostel', '15:00', undefined, '3 nights. Bus from Pereira drops at the plaza.'],
  [3, 'sal-trucha', '18:30', '20:00'],
  [4, 'sal-yoga', '07:30', '09:00'],
  [4, 'sal-coffee', '09:30', '13:00', 'Optional if coffee is not your thing'],
  [4, 'sal-termales', '15:00', '21:00', 'Buy the BALNEARIO ticket, not Hotel Termales'],
  [4, 'sal-horse', '14:00', '17:00', 'Instead of the termales if you want to move', undefined, 'idea'],
  [5, 'sal-cocora', '06:30', '13:30', 'ANTICLOCKWISE. First Willys at 06:30. Monday = quiet.'],
  [5, 'sal-tejo', '19:00', '21:00'],
  [6, 'sal-santa-rita', '07:30', '10:30', 'Swim under the middle fall, then check out'],
  [6, 'sal-filandia', '13:00', '19:30', 'Bags with you. Dinner at Helena Adentro.'],
  [6, 'sal-balsaje', '08:00', '13:00', 'ALTERNATIVE morning to Santa Rita', undefined, 'idea'],

  // ── Medellín & Guatapé ──
  [7, 'mde-hostel', '07:00', undefined, '2 nights in Laureles. Ask for early check-in or bag drop.'],
  [7, 'mde-comuna13', '14:00', '17:30', 'Casa Kolacho or Zippy — book direct'],
  [7, 'mde-metrocable', '18:00', '19:00', 'Ride line J or K at dusk', 0],
  [7, 'mde-food', '20:00', '21:30'],
  [8, 'gua-penol', '09:00', '10:30', '740 steps before the queues'],
  [8, 'gua-boat', '11:00', '12:00'],
  [8, 'gua-zocalos', '12:30', '15:30', 'Lunch on the plaza'],
  [8, 'gua-quad', '13:00', '15:00', 'Instead of the village afternoon', undefined, 'idea'],
  [8, 'mde-salsa', '20:00', '22:30', 'Back by ~18:30; class at 20:00'],
  [9, 'mde-realcity', '09:30', '13:30', 'Book online'],
  [9, 'mde-arvi', '09:00', '13:00', 'ALTERNATIVE: cloud forest instead of the centre', undefined, 'idea'],
  [9, 'mde-paragliding', '08:00', '12:00', 'ALTERNATIVE: fly over the valley', undefined, 'idea'],
  [9, 'baq-stay', '21:30', undefined, '3 nights. BOOK NOW — Carnival.'],

  // ── Barranquilla Carnival & Cartagena ──
  [10, 'baq-batalla', '11:00', '18:00', 'Palco by 11:00. Cornstarch-proof clothes.'],
  [10, 'baq-arepa', '19:00', '20:00'],
  [11, 'baq-museo', '09:00', '10:30', 'Slow morning, if it is open', undefined, 'idea'],
  [11, 'baq-parada', '11:00', '17:00'],
  [11, 'baq-arepa', '18:00', '19:00', undefined, 0],
  [11, 'baq-puerto-colombia', '17:30', '19:30', 'Sunset at the pier, if you still have legs', undefined, 'idea'],
  [12, 'ctg-walled', '11:00', '13:00', 'Walls and old town before the heat peaks'],
  [12, 'ctg-food', '13:30', '16:00', 'Cooking class with a market visit'],
  [12, 'ctg-lux', '16:00', undefined, '★ THE SPLURGE'],
  [12, 'ctg-getsemani', '20:00', '23:00'],
  [12, 'ctg-salsa', '18:00', '19:30', 'Champeta class', undefined, 'idea'],
  [12, 'ctg-sanfelipe', '16:30', '17:30', 'Late afternoon, when it cools', undefined, 'idea'],

  // ── Islas del Rosario ──
  [13, 'ros-posada', '10:00', undefined, '3 nights. CASH for everything.'],
  [13, 'ros-snorkel', '11:00', '14:00'],
  [13, 'ros-biolum', '19:30', '21:30', 'Close to new moon — good timing'],
  [14, 'ros-hammock-day', '08:00', '16:00'],
  [14, 'ros-kayak', '16:00', '18:00'],
  [15, 'ros-dive', '08:00', '12:00', 'Try-dive or two tanks'],
  [15, 'ros-oceanario', '13:30', '17:00', 'Or another lazy afternoon', undefined, 'idea'],
  [15, 'ros-biolum', '19:30', '21:00', 'One more time', 0],

  // ── Minca ──
  [16, 'minca-finca', '19:00', undefined, '5 nights. Taxi up from Santa Marta.'],
  [17, 'minca-yoga', '07:00', '08:30'],
  [17, 'minca-pozoazul', '08:45', '11:00', 'Free, and empty before 09:00'],
  [17, 'minca-victoria', '13:00', '15:30'],
  [17, 'minca-marinka', '16:00', '18:00'],
  [17, 'minca-lazyc', '19:00', '20:30'],
  [18, 'minca-kennedy', '03:30', '12:00', 'Jeep to La Tagua booked the night before'],
  [18, 'minca-escondida', '09:00', '13:00', 'Easier alternative to Cerro Kennedy', undefined, 'idea'],
  [19, 'minca-birds', '06:00', '09:00'],
  [19, 'minca-cacao', '11:00', '13:00'],
  [19, 'minca-lospinos', '16:30', '19:00', 'Mototaxi up, torch for the way down'],
  [19, 'minca-bike', '08:00', '12:00', 'Downhill to the coast instead of birds', undefined, 'idea'],
  [20, 'smr-taganga-dive', '07:30', '14:00', 'Two tanks — book the day before'],
  [20, 'smr-playa-cristal', '08:00', '15:00', 'ALTERNATIVE: snorkel the clearest bay', undefined, 'idea'],
  [20, 'smr-ceviche', '15:00', '17:00', 'On the Camellín before going back up'],

  // ── Tayrona & Palomino ──
  [21, 'tay-lodge', '13:00', undefined, 'Check the reopening date and buy the entrance online'],
  [22, 'tay-coast', '08:00', '12:00', 'First through the gate'],
  [22, 'tay-arrecifes', '09:15', '09:45', 'Look, do not swim'],
  [22, 'tay-piscina', '12:00', '14:00', 'The only safe swim in the park'],
  [22, 'tay-hammock', '14:00', undefined, 'Mirador hut. CASH.'],
  [22, 'tay-cabo-beach', '15:30', '18:00', 'Swim once the day-trippers leave'],
  [23, 'tay-pueblito', '07:00', '11:30', 'Exit via Calabazo — no backtracking'],
  [23, 'tay-valencia', '12:30', '15:00', 'Get off the bus, swim, get back on'],
  [23, 'pal-cabana', '16:30', undefined, '5 nights'],
  [23, 'pal-fish', '18:30', '20:00'],
  [24, 'pal-tubing', '09:00', '13:00'],
  [24, 'pal-beach', '17:00', '18:30', 'Sunset — snow peaks if it is clear'],
  [25, 'pal-yoga', '07:00', '08:30'],
  [25, 'pal-surf', '09:00', '11:00'],
  [26, 'pal-costeno', '11:00', '17:00', 'A half day at the surf camp down the coast', undefined, 'idea'],
  [26, 'pal-kogui', '14:00', '18:00', 'Arrange through the community, not an agency', undefined, 'idea'],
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
