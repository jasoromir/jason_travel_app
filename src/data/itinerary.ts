import type { DaySpec, ItineraryItem } from './types'

export const TRIP_NAME = 'Ruta Salvaje'
export const TRIP_SUBTITLE = 'Colombia · 24 days'
export const TRAVELLERS = ['Jason', 'Novia'] as const
/**
 * Default departure date — change it in Settings, everything re-dates itself.
 * Mid-January is the driest stretch on the Caribbean coast and in the Sierra,
 * it dodges the Colombian holiday peak (20 Dec – 10 Jan, when prices double),
 * and Ciudad Perdida is open (the trail closes every September).
 */
export const DEFAULT_START = '2027-01-11'

export const DAYS: DaySpec[] = [
  {
    day: 1,
    areaId: 'bogota',
    title: 'Land at 2 640 m',
    brief:
      'Arrive, drop bags in La Candelaria, and do absolutely nothing strenuous — altitude sickness is real and it ruins day 2. Slow walk through the old town, ajiaco, early night.',
    sleepPlaceId: 'bog-hostel',
  },
  {
    day: 2,
    areaId: 'bogota',
    title: 'Fruit, gold, graffiti',
    brief:
      'Paloquemao market at first light for fruits you have never heard of, the Museo del Oro when it opens, then the graffiti tour through La Candelaria and chicha at Chorro de Quevedo.',
    sleepPlaceId: 'bog-hostel',
  },
  {
    day: 3,
    areaId: 'bogota',
    title: 'Monserrate at dawn → the Caribbean',
    brief:
      'Up the mountain at 05:30 while the savanna is still clear, cable car down, pack, afternoon flight to Santa Marta, colectivo straight up to Minca. Two climates in one day.',
    routeIds: ['fly-bog-smr', 'road-smr-minca'],
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 4,
    areaId: 'minca',
    title: 'Cloud forest reset',
    brief:
      'Yoga on the deck at 07:00, walk down to Pozo Azul before the crowd, uphill to Finca La Victoria for the water-powered coffee mill, trout by the river. Hammock by 19:00.',
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 5,
    areaId: 'minca',
    title: 'Cerro Kennedy, 3 080 m',
    brief:
      'Alarm at 02:15. Jeep to La Tagua, walk three hours in the dark, sunrise over Pico Colón and 5 700 m of snow. Back down by noon, sleep in the afternoon, pack the trek bag tonight.',
    sleepPlaceId: 'minca-finca',
  },
  {
    day: 6,
    areaId: 'ciudad-perdida',
    title: 'Trek day 1 — into the Sierra',
    brief:
      'Operator jeep at 09:00 to El Mamey. Lunch, then 8 km and 700 m of climbing to Campamento Adán. River swim before dinner. No signal from here.',
    routeIds: ['road-minca-mamey', 'trek-ciudad-perdida'],
    sleepPlaceId: 'cp-trek',
  },
  {
    day: 7,
    areaId: 'ciudad-perdida',
    title: 'Trek day 2 — the long one',
    brief:
      '15 km, endless mud, the Kogui village of Mutanyi, and three river crossings. Camp Mumake by mid-afternoon. Frogs all night.',
    sleepPlaceId: 'cp-trek',
  },
  {
    day: 8,
    areaId: 'ciudad-perdida',
    title: 'Trek day 3 — 1 200 steps',
    brief:
      'Wade the Buritaca, then the mossy staircase up through the trees to Teyuna. 169 terraces at 1 200 m with mist pouring off them. Back down to Paraíso to sleep.',
    sleepPlaceId: 'cp-trek',
  },
  {
    day: 9,
    areaId: 'ciudad-perdida',
    title: 'Trek day 4 — walk out',
    brief:
      'Long descent to El Mamey, the best cold beer of your life, jeep back to Santa Marta. Shower. Sleep in a bed.',
    routeIds: ['road-perdida-smr'],
    sleepPlaceId: 'smr-hostel',
  },
  {
    day: 10,
    areaId: 'santa-marta',
    title: 'Recovery, laundry, tanks',
    brief:
      'Deliberately soft. Everything into the laundry by weight, then Taganga in the morning for a two-tank dive if the legs allow. Ceviche on the Camellín at sunset.',
    sleepPlaceId: 'smr-hostel',
  },
  {
    day: 11,
    areaId: 'tayrona',
    title: 'Into Tayrona, hammock on a rock',
    brief:
      'First bus from the Mercado at 06:00 to be at El Zaino for opening. Walk the coast, snorkel La Piscina, claim a mirador hammock at Cabo San Juan before 14:00.',
    routeIds: ['road-smr-tayrona', 'hike-tayrona-coast'],
    sleepPlaceId: 'tay-hammock',
  },
  {
    day: 12,
    areaId: 'tayrona',
    title: 'Pueblito and out east',
    brief:
      'Boulder staircase up to Pueblito Chairama, terraces with nobody on them, then down to Calabazo and a bus east to Palomino. Cabaña, beach, whole fried snapper.',
    routeIds: ['hike-pueblito', 'road-tayrona-palomino'],
    sleepPlaceId: 'pal-cabana',
  },
  {
    day: 13,
    areaId: 'tayrona',
    title: 'Float the Río Palomino',
    brief:
      'Mototaxi upriver with an inner tube at 09:00, two hours of drifting through jungle to the sea. Afternoon of nothing. Last Caribbean sunset on this coast.',
    sleepPlaceId: 'pal-cabana',
  },
  {
    day: 14,
    areaId: 'cartagena',
    title: 'West to the walled city',
    brief:
      'Door-to-door van at 07:00, six and a half hours along the coast. Drop bags in Getsemaní, then the ramparts at golden hour with shop-bought beer.',
    routeIds: ['road-palomino-cartagena'],
    sleepPlaceId: 'ctg-hostel',
  },
  {
    day: 15,
    areaId: 'cartagena',
    title: 'Bazurto, and one soft bed',
    brief:
      'Mercado Bazurto with a guide at 07:00 — the real eating in this city. Siesta through the heat, check into the splurge, plunge pool, then Getsemaní after dark.',
    sleepPlaceId: 'ctg-lux',
  },
  {
    day: 16,
    areaId: 'san-bernardo',
    title: 'Two hours south to the reef',
    brief:
      'Fast launch from Bodeguita at 08:00. Múcura by 10:30. Snorkel the drop-off off the beach, then the bioluminescent lagoon after dark — the strangest twenty minutes of the trip.',
    routeIds: ['boat-cartagena-mucura'],
    sleepPlaceId: 'sb-posada',
  },
  {
    day: 17,
    areaId: 'san-bernardo',
    title: 'A day of deliberately nothing',
    brief:
      'Scheduled uselessness. Hammock, book, sea, repeat. One short boat over to Santa Cruz del Islote in the afternoon with a community guide.',
    sleepPlaceId: 'sb-posada',
  },
  {
    day: 18,
    areaId: 'medellin',
    title: 'Islands → eternal spring',
    brief:
      'Boat back at 08:00, taxi to Rafael Núñez, fly to Rionegro, down into the valley. Laureles by evening. Bandeja paisa, once, properly.',
    routeIds: ['boat-mucura-cartagena', 'fly-ctg-mde'],
    sleepPlaceId: 'mde-hostel',
  },
  {
    day: 19,
    areaId: 'medellin',
    title: 'Comuna 13 and the cable car',
    brief:
      'Metro to San Javier for a 09:00 tour with someone who grew up on that hillside. Afternoon off, then the metrocable up to Arví as the valley lights come on.',
    sleepPlaceId: 'mde-hostel',
  },
  {
    day: 20,
    areaId: 'medellin',
    title: 'East to the lake district',
    brief:
      'Bus from Terminal del Norte to Guatapé. Zócalos in the late afternoon once the day-trippers have gone, cabin on the water, kayak at the dock for tomorrow.',
    routeIds: ['road-mde-guatape'],
    sleepPlaceId: 'gua-stay',
  },
  {
    day: 21,
    areaId: 'eje-cafetero',
    title: 'A rock, then a long road south',
    brief:
      'Kayak at 06:30, 740 steps up the Piedra at 07:30 while it is empty, then the long haul to the coffee country. Fly Medellín→Pereira if the eight-hour bus sounds like a punishment.',
    routeIds: ['hike-penol', 'road-guatape-salento'],
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 22,
    areaId: 'eje-cafetero',
    title: 'Valle de Cocora',
    brief:
      'First Willys jeep at 06:30. Anticlockwise loop: cloud forest and hanging bridges first, hot chocolate with cheese at Acaime, then down through 60-metre wax palms. Trout and tejo in the evening.',
    routeIds: ['hike-cocora'],
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 23,
    areaId: 'eje-cafetero',
    title: 'Pick your own coffee',
    brief:
      'Four hours on a family finca: basket on the hip, pulp, dry, roast, cup. Afternoon in Filandia — the mirador tower and dinner at Helena Adentro.',
    sleepPlaceId: 'sal-hostel',
  },
  {
    day: 24,
    areaId: 'eje-cafetero',
    title: 'Hot springs, then home',
    brief:
      'Closing yoga on the deck at 07:00. Termales de Santa Rosa on the way to the airport — 70 °C water under a 170 m waterfall. Fly Pereira→Bogotá, then long-haul home.',
    routeIds: ['road-salento-pereira', 'fly-pei-bog'],
  },
]

/**
 * [day, placeId, start?, end?, note?, budgetOverride?]
 * The override exists so a multi-day item — the trek, a 3-night finca — is
 * only charged to the budget once instead of on every day it appears.
 */
type Seed = [number, string, string?, string?, string?, number?]

const SEEDS: Seed[] = [
  // D1
  [1, 'bog-hostel', '15:00', undefined, 'Check in, sleep off the flight'],
  [1, 'bog-candelaria', '16:30', '19:00', 'Gentle. No hills today.'],
  [1, 'bog-ajiaco', '19:15', '20:15'],
  // D2
  [2, 'bog-paloquemao', '06:30', '08:30', 'Caldo de costilla for breakfast'],
  [2, 'bog-oro', '09:30', '12:00', 'Offering Room last'],
  [2, 'bog-candelaria', '14:00', '17:00', 'Graffiti tour + chicha'],
  [2, 'bog-usaquen', '17:30', '19:30', 'Only if it is a Sunday'],
  // D3
  [3, 'bog-monserrate', '05:30', '09:00', 'Walk up, funicular down'],
  [3, 'minca-finca', '18:30', undefined, 'Arrive by mototaxi before dark'],
  // D4
  [4, 'minca-yoga', '07:00', '08:30'],
  [4, 'minca-pozoazul', '09:00', '11:30', 'Before the reggaeton arrives'],
  [4, 'minca-victoria', '13:00', '15:30'],
  [4, 'minca-lazyc', '18:00', '19:30'],
  // D5
  [5, 'minca-kennedy', '02:30', '11:30', 'Jeep to La Tagua, walk the last 3 h'],
  [5, 'cp-trek', '19:00', '20:00', 'Pack ≤6 kg. Operator briefing by phone.', 0],
  // D6–D9 — the trek is charged once, on day 6
  [6, 'cp-trek', '09:00', '17:00', 'Jeep + 8 km to Camp Adán. All-inclusive price charged here.'],
  [6, 'cp-river', '16:30', '17:30'],
  [7, 'cp-trek', '06:30', '15:00', '15 km. The long day.', 0],
  [7, 'cp-mutanyi', '11:00', '12:00', 'Ask before every photo'],
  [8, 'cp-trek', '05:30', '16:00', undefined, 0],
  [8, 'cp-teyuna', '07:00', '10:00', 'Ask the guide to go up first'],
  [9, 'cp-trek', '06:00', '13:00', 'Walk out', 0],
  [9, 'smr-hostel', '17:00', undefined, 'Laundry in, AC on'],
  // D10
  [10, 'smr-taganga-dive', '08:00', '13:00', 'Only if the legs cooperate'],
  [10, 'smr-ceviche', '17:30', '19:30'],
  // D11
  [11, 'tay-coast', '08:00', '12:00', 'First bus 06:00 from Mercado'],
  [11, 'tay-piscina', '12:00', '14:00', 'The only safe swim'],
  [11, 'tay-hammock', '14:00', undefined, 'Mirador hut. Cash.'],
  // D12
  [12, 'tay-pueblito', '07:00', '11:30', 'Exit via Calabazo'],
  [12, 'pal-cabana', '15:00', undefined],
  [12, 'pal-fish', '18:30', '20:00'],
  // D13
  [13, 'pal-tubing', '09:00', '13:00'],
  // D14
  [14, 'ctg-hostel', '14:30', undefined],
  [14, 'ctg-walled', '17:00', '19:00', 'Beer from the shop, not Café del Mar'],
  // D15
  [15, 'ctg-food', '07:00', '11:00', 'Bazurto with a guide'],
  [15, 'ctg-lux', '15:00', undefined, '★ THE SPLURGE'],
  [15, 'ctg-getsemani', '20:00', '23:00'],
  // D16
  [16, 'sb-posada', '10:30', undefined, 'Bring all the cash you need'],
  [16, 'sb-snorkel', '11:30', '14:30'],
  [16, 'sb-biolum', '19:30', '21:30', 'Check the moon phase!'],
  // D17
  [17, 'sb-hammock-day', '08:00', '15:00'],
  [17, 'sb-islote', '15:30', '17:30'],
  // D18
  [18, 'mde-hostel', '18:00', undefined],
  [18, 'mde-food', '19:30', '21:00'],
  // D19
  [19, 'mde-comuna13', '09:00', '13:00'],
  [19, 'mde-metrocable', '17:00', '19:30'],
  // D20
  [20, 'gua-stay', '14:00', undefined],
  [20, 'gua-zocalos', '16:30', '18:30'],
  // D21
  [21, 'gua-kayak', '06:30', '08:00'],
  [21, 'gua-penol', '08:15', '10:00'],
  [21, 'sal-hostel', '19:00', undefined],
  // D22
  [22, 'sal-cocora', '06:30', '13:30', 'ANTICLOCKWISE'],
  [22, 'sal-trucha', '14:30', '16:00'],
  [22, 'sal-tejo', '19:00', '21:00'],
  // D23
  [23, 'sal-coffee', '08:00', '12:00'],
  [23, 'sal-filandia', '15:00', '20:00', 'Dinner at Helena Adentro'],
  // D24
  [24, 'sal-yoga', '07:00', '08:30'],
  [24, 'sal-termales', '10:30', '14:30', 'On the way to Pereira'],
]

export const SEED_ITEMS: ItineraryItem[] = SEEDS.map(([day, placeId, start, end, note, budget], i) => ({
  id: `s${i}-d${day}-${placeId}`,
  placeId,
  day,
  start,
  end,
  note,
  budget,
  status: 'planned',
}))

/** Costs that are not tied to a single place. */
export const BUDGET_EXTRAS = [
  { id: 'x-intl', label: 'International flights (2 pax, return)', category: 'travel' as const, amount: 1500 },
  { id: 'x-dom', label: 'Domestic flights: BOG→SMR, CTG→MDE, PEI→BOG (2 pax)', category: 'travel' as const, amount: 480 },
  { id: 'x-ground', label: 'Buses, vans, colectivos, mototaxis, boats', category: 'travel' as const, amount: 420 },
  { id: 'x-insurance', label: 'Travel + adventure insurance (2 pax, 4 weeks)', category: 'travel' as const, amount: 260 },
  { id: 'x-food', label: 'Unlisted meals & drinks (~24 days × 30 USD for two)', category: 'eat' as const, amount: 720 },
  { id: 'x-sim', label: 'Claro eSIM ×2, cash withdrawal fees', category: 'travel' as const, amount: 60 },
  { id: 'x-buffer', label: 'Contingency — 10 % (weather, re-routes, one bad decision)', category: 'travel' as const, amount: 640 },
]
