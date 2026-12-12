import type { Area } from './types'

/**
 * West to the coffee country, the night bus to Medellín, a flight to the
 * Barranquilla Carnival, three nights on the Rosario reef, five in Minca while
 * Tayrona is closed (1–15 Feb), Tayrona once it reopens, and five horizontal
 * days in Palomino before flying out of Santa Marta.
 */
export const AREAS: Area[] = [
  {
    id: 'bogota',
    name: 'Bogotá & the Altiplano',
    short: 'Bogotá',
    tagline: 'Cold mountain capital, gold and gunpowder',
    region: 'Cundinamarca · 2 640 m',
    color: '#d9a13c',
    center: [-73.98, 4.75],
    zoom: 8.4,
    days: [1, 2],
    basecamp: 'La Candelaria / Chapinero',
    wiki: 'Bogotá',
    intro:
      'Land high and cold, on purpose. You arrive in the evening and get one full day: walk up Monserrate at dawn to let the altitude settle, eat your way through Paloquemao, stand in front of the Muisca raft that started the whole El Dorado delusion, and finish with gunpowder and beer at tejo.',
    highlights: [
      'Museo del Oro — the Muisca raft, in person',
      'Monserrate on foot at dawn: free, 500 m up, whole savanna below',
      'La Chorrera — the tallest waterfall in Colombia, 590 m, two hours away',
    ],
  },
  {
    id: 'eje-cafetero',
    name: 'Eje Cafetero & Cocora',
    short: 'Eje Cafetero',
    tagline: 'Wax palms, thermals, first coffee',
    region: 'Quindío / Risaralda · 1 900–2 900 m',
    color: '#f0c877',
    center: [-75.56, 4.7],
    zoom: 10.2,
    days: [3, 6],
    basecamp: 'Salento / finca on the Boquía road',
    wiki: 'Salento,_Quindío',
    intro:
      'Start soft and green while your lungs are still adjusting. The tallest palms on earth standing in mist at 2 800 m, a working coffee farm where you pick and roast your own, waterfalls you can swim under, and hot springs at the foot of a 170 m fall.',
    highlights: [
      'Valle de Cocora anticlockwise — cloud forest first, palms last',
      'Cascada Santa Rita: three falls and a cold pool, 40 min from Salento',
      'Termales de Santa Rosa: 70 °C water under a waterfall, evening session',
    ],
  },
  {
    id: 'medellin',
    name: 'Medellín & Guatapé',
    short: 'Medellín',
    tagline: 'Eternal spring, vertical barrios',
    region: 'Antioquia · 1 495 m',
    color: '#e0763a',
    center: [-75.42, 6.24],
    zoom: 9.6,
    days: [7, 9],
    basecamp: 'Laureles · day trip to Guatapé',
    wiki: 'Medellín',
    intro:
      'You roll in on the night bus at dawn and get three full days: Comuna 13 with someone who grew up there and the metrocable into cloud forest, a whole day out at Guatapé — 740 steps up El Peñol, the painted village, a boat on the lake — and a last day for the centre, a salsa class and whatever you liked most, before an evening flight to the Carnival.',
    highlights: [
      'Comuna 13 — the escalators and the murals are free, the guide is the cost',
      '740 steps up La Piedra del Peñol, and the zócalos of Guatapé',
      'A salsa class in Laureles, then out dancing on La 70',
    ],
  },
  {
    id: 'cartagena',
    name: 'Cartagena & the Barranquilla Carnival',
    short: 'Cartagena',
    tagline: 'Walled city, then the biggest party in Colombia',
    region: 'Bolívar / Atlántico · Caribbean',
    color: '#d2607f',
    center: [-75.17, 10.72],
    zoom: 8.6,
    days: [10, 12],
    basecamp: 'Barranquilla (El Prado) → Getsemaní',
    wiki: 'Cartagena,_Colombia',
    intro:
      'An evening flight from Medellín lands you in Barranquilla the night before the Carnival — no rush on parade day. Saturday is the Batalla de Flores, Sunday the Gran Parada, both UNESCO-listed and both covered in cornstarch. Monday morning, two hours down the coast to Cartagena for one soft bed in Getsemaní before the boat to the islands.',
    highlights: [
      'Batalla de Flores, Sat 6 Feb — floats, cumbia, a whole city in costume',
      'Getsemaní at night: champeta, murals, Plaza de la Trinidad',
      'Mercado Bazurto or a cooking class — the real eating on this coast',
    ],
  },
  {
    id: 'rosario',
    name: 'Islas del Rosario',
    short: 'Rosario',
    tagline: 'Three nights on the reef, plankton after dark',
    region: 'Parque Nacional Corales del Rosario',
    color: '#3fbfd0',
    center: [-75.75, 10.18],
    zoom: 12.2,
    days: [13, 15],
    basecamp: 'Eco-posada on Isla Grande',
    wiki: 'Islas_del_Rosario',
    intro:
      'An hour by launch from Cartagena into a national park of 27 coral islands. Sleep over and it changes completely: the day boats leave at 15:00, the water goes flat, and after dark the Enea lagoon on Isla Grande lights up blue every time you move. Two full days here: one with nothing booked at all, one for a dive, the mangroves or the other islands.',
    highlights: [
      'Bioluminescent plankton in the Enea lagoon on Isla Grande',
      'Snorkelling straight off the posada, kayak through the mangroves',
      'A full day of hammock, book and sea — the 10th has nothing scheduled',
    ],
  },
  {
    id: 'minca',
    name: 'Minca & the Sierra foothills',
    short: 'Minca',
    tagline: 'Cloud forest, coffee, waterfall pools',
    region: 'Sierra Nevada · 600–3 080 m',
    color: '#38a37f',
    center: [-74.09, 11.12],
    zoom: 11.4,
    days: [16, 20],
    basecamp: 'Finca above Minca village (5 nights)',
    wiki: 'Minca,_Magdalena',
    intro:
      'Five nights in the cloud forest above Santa Marta instead of the Lost City trek: waterfall pools, a 19th-century coffee mill, cacao, 400 bird species, the 3 am push up Cerro Kennedy for sunrise over the snow peaks, and easy day trips down to the coast — diving in Taganga or the calm bays of Playa Cristal and Bahía Concha.',
    highlights: [
      'Cerro Kennedy at 3 am: 3 080 m, and 5 700 m of snow 45 km away',
      'Pozo Azul and Marinka — waterfall pools within walking distance',
      'A day down at the coast: two-tank dive in Taganga or snorkelling Playa Cristal',
    ],
  },
  {
    id: 'tayrona',
    name: 'Tayrona & Palomino',
    short: 'Tayrona',
    tagline: 'Jungle, reef, river, waterfalls',
    region: 'Magdalena / La Guajira',
    color: '#2f9e6f',
    center: [-73.78, 11.29],
    zoom: 10,
    days: [21, 28],
    basecamp: 'Eco-lodge at El Zaino → Cabo San Juan → Palomino',
    wiki: 'Tayrona_National_Natural_Park',
    intro:
      'Tayrona is usually closed 1–15 February, so it comes after Minca: a night at a lodge by the El Zaino gate on the 17th, first in at 08:00 on the 18th, a night in a hammock on the rock at Cabo San Juan, out through Pueblito with a waterfall swim on the way east, then five horizontal days in Palomino. On the last morning a taxi takes you to Santa Marta airport for the midday flight to Bogotá and the 22:00 flight home.',
    highlights: [
      'La Piscina — a reef-walled lagoon and the only truly safe swim in the park',
      'Pueblito Chairama: stone terraces, and the exit to Calabazo',
      'Quebrada Valencia: three waterfalls and a jumping pool, 5 000 COP',
    ],
  },
]

export const AREA_MAP: Record<string, Area> = Object.fromEntries(AREAS.map((a) => [a.id, a]))
export const areaColor = (id: string) => AREA_MAP[id]?.color ?? '#9aa198'
export const areaName = (id: string) => AREA_MAP[id]?.name ?? id
export const areaIndex = (id: string) => AREAS.findIndex((a) => a.id === id)
