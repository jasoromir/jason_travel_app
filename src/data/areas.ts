import type { Area } from './types'

/**
 * Nine chapters, north-then-south, one internal flight at each end of the
 * Caribbean stretch so we never repeat a road.
 */
export const AREAS: Area[] = [
  {
    id: 'bogota',
    name: 'Bogotá & the Altiplano',
    short: 'Bogotá',
    tagline: 'Cold mountain capital, gold and salt',
    region: 'Andes · 2 640 m',
    color: '#d9a13c',
    center: [-73.98, 4.75],
    zoom: 8.4,
    days: [1, 3],
    basecamp: 'La Candelaria / Chapinero',
    intro:
      'Land high and cold, on purpose. Two days to let the altitude settle, eat your way through Paloquemao, stand in front of the Muisca raft that started the whole El Dorado delusion, then walk into a mountain that was hollowed out into a cathedral.',
    highlights: [
      'Museo del Oro — the Muisca raft, in person',
      'Monserrate at dawn, before the crowds and the cloud',
      'Laguna de Guatavita: the actual sacred lake behind El Dorado',
    ],
  },
  {
    id: 'minca',
    name: 'Minca & the Sierra foothills',
    short: 'Minca',
    tagline: 'Cloud forest, coffee, hammock time',
    region: 'Sierra Nevada · 600–3 000 m',
    color: '#38a37f',
    center: [-74.09, 11.12],
    zoom: 11.4,
    days: [4, 5],
    basecamp: 'Minca village / finca above town',
    intro:
      'A 45-minute mototaxi from Santa Marta and suddenly you are in cloud forest with 400 bird species and coffee drying on concrete patios. This is the warm-up for the Sierra and the best cheap yoga-and-waterfall combination on the coast.',
    highlights: [
      'Cerro Kennedy at 3 am for sunrise over the snow peaks',
      'Finca La Victoria — 19th-century water-powered coffee mill',
      'Pozo Azul before 9 am, entirely to yourselves',
    ],
  },
  {
    id: 'ciudad-perdida',
    name: 'Ciudad Perdida',
    short: 'Ciudad Perdida',
    tagline: 'Four days into the Sierra, 1 200 steps up',
    region: 'Sierra Nevada de Santa Marta',
    color: '#a67cc9',
    center: [-73.895, 11.055],
    zoom: 11.2,
    days: [6, 9],
    basecamp: 'Trek camps (Adán, Mumake, Paraíso)',
    intro:
      'The centrepiece. Teyuna was built 650 years before Machu Picchu and is still tended by Wiwa, Kogui and Arhuaco mamos who consider the whole massif a living body. Four days, ~46 km, river crossings, no signal, and a final stone staircase through the trees that you will not forget.',
    highlights: [
      'The 1 200 mossy steps and the terraces at the top',
      'Sleeping in open-sided camps with the river underneath',
      'A mamo blessing at the Kogui village of Mutanyi',
    ],
  },
  {
    id: 'santa-marta',
    name: 'Santa Marta & Taganga',
    short: 'Santa Marta',
    tagline: 'Laundry, ceviche, first tanks',
    region: 'Caribbean coast',
    color: '#3ba9c4',
    center: [-74.19, 11.25],
    zoom: 12.2,
    days: [10, 10],
    basecamp: 'Santa Marta centro',
    intro:
      'A deliberate soft day after the trek: wash everything, sleep in, and if the legs allow, drop into Taganga for the cheapest two-tank dive in the Caribbean.',
    highlights: [
      'Two-tank dive out of Taganga for the price of a pizza in Europe',
      'Sunset on the Camellín with a michelada',
      'Quinta de San Pedro Alejandrino — where Bolívar died',
    ],
  },
  {
    id: 'tayrona',
    name: 'Tayrona & Palomino',
    short: 'Tayrona',
    tagline: 'Jungle meets reef meets river',
    region: 'Magdalena / La Guajira',
    color: '#2f9e6f',
    center: [-73.78, 11.29],
    zoom: 10,
    days: [11, 13],
    basecamp: 'Cabo San Juan hammocks → Palomino',
    intro:
      'Walk the coastal trail into the park, sleep in a hammock on a rock between two bays, then drift east to Palomino where a Sierra river runs straight into the sea and you can float down it on a tractor tube.',
    highlights: [
      'Hammock #47 in the mirador hut at Cabo San Juan',
      'Pueblito Chairama — Tayrona terraces with nobody there',
      'Tubing the Río Palomino with the snow peaks behind you',
    ],
  },
  {
    id: 'cartagena',
    name: 'Cartagena de Indias',
    short: 'Cartagena',
    tagline: 'Walled city, one soft bed',
    region: 'Bolívar · Caribbean',
    color: '#d2607f',
    center: [-75.548, 10.423],
    zoom: 13.6,
    days: [14, 15],
    basecamp: 'Getsemaní',
    intro:
      'Bougainvillea, 11 km of colonial wall, and the best street food on the coast. This is where the trip spends its one deliberate luxury night — a converted colonial house with a plunge pool on the roof.',
    highlights: [
      'Getsemaní at night: champeta, murals, plaza de la Trinidad',
      'Sunset on the wall at Café del Mar (bring your own beer instead)',
      'The one splurge: rooftop plunge pool, air conditioning, real towels',
    ],
  },
  {
    id: 'san-bernardo',
    name: 'Islas de San Bernardo',
    short: 'San Bernardo',
    tagline: 'Reef, bioluminescence, nothing else',
    region: 'Golfo de Morrosquillo',
    color: '#3fbfd0',
    center: [-75.855, 9.785],
    zoom: 12.4,
    days: [16, 17],
    basecamp: 'Isla Múcura / Tintipán posada',
    intro:
      'Skip Islas del Rosario and its day-tripper armada. Two hours further south the San Bernardo archipelago has better coral, a mangrove lagoon that glows when you swim at night, and posadas where dinner is whatever the boat brought in.',
    highlights: [
      'Night swim in the bioluminescent lagoon on Tintipán',
      'Snorkelling the Múcura drop-off straight off the beach',
      'Santa Cruz del Islote — the most densely populated island on earth',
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
    days: [18, 20],
    basecamp: 'Laureles → Guatapé',
    intro:
      'The city that rebuilt itself with escalators and cable cars. Do Comuna 13 with someone who grew up in it, ride the metrocable over the valley at dusk, then take the bus east to a lake district with a 220-metre granite monolith stuck in the middle of it.',
    highlights: [
      'Comuna 13 with a local guide — graffiti as public memory',
      '740 steps up La Piedra del Peñol',
      'Zócalos of Guatapé: painted skirting boards as village archive',
    ],
  },
  {
    id: 'eje-cafetero',
    name: 'Eje Cafetero & Cocora',
    short: 'Eje Cafetero',
    tagline: 'Wax palms, thermals, last coffee',
    region: 'Quindío / Risaralda',
    color: '#f0c877',
    center: [-75.56, 4.7],
    zoom: 10.2,
    days: [21, 24],
    basecamp: 'Salento / finca outside Filandia',
    intro:
      'Finish soft and green. The world\'s tallest palms standing in mist at 2 800 m, a working coffee farm where you pick and roast your own, hot springs under a waterfall, and one last night of good sleep before the flight home.',
    highlights: [
      'Valle de Cocora anticlockwise loop — cloud forest first, palms last',
      'Termales de Santa Rosa: 70 °C water under a 170 m waterfall',
      'Filandia mirador at golden hour, no tour buses',
    ],
  },
]

export const AREA_MAP: Record<string, Area> = Object.fromEntries(AREAS.map((a) => [a.id, a]))
export const areaColor = (id: string) => AREA_MAP[id]?.color ?? '#9aa198'
export const areaName = (id: string) => AREA_MAP[id]?.name ?? id
