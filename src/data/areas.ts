import type { Area } from './types'

/**
 * South-to-north, finishing on the reef.
 * Bogotá → coffee cordillera → Antioquia → Sierra Nevada → Caribbean → islands.
 * One internal flight at each end of the country so we never repeat a road, and
 * the last four days are deliberately horizontal.
 */
export const AREAS: Area[] = [
  {
    id: 'bogota',
    name: 'Bogotá & the Altiplano',
    short: 'Bogotá',
    tagline: 'Cold mountain capital, gold and salt',
    region: 'Cundinamarca · 2 640 m',
    color: '#d9a13c',
    center: [-73.98, 4.75],
    zoom: 8.4,
    days: [1, 3],
    basecamp: 'La Candelaria / Chapinero',
    wiki: 'Bogotá',
    intro:
      'Land high and cold, on purpose. Three days to let the altitude settle, eat your way through Paloquemao, stand in front of the Muisca raft that started the whole El Dorado delusion, then walk into a mountain that was hollowed out into a cathedral.',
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
    days: [4, 7],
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
    days: [8, 10],
    basecamp: 'Laureles → Guatapé',
    wiki: 'Medellín',
    intro:
      'The city that rebuilt itself with escalators and cable cars. Do Comuna 13 with someone who grew up in it, ride the metrocable into cloud forest at 2 500 m, then take the bus east to a lake district with a 220-metre granite monolith stuck in the middle of it.',
    highlights: [
      'Comuna 13 — the escalators and the murals are free, the guide is the cost',
      'Parque Arví: 1 760 ha of cloud forest reached by public transport',
      '740 steps up La Piedra del Peñol, at 07:30, alone',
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
    days: [11, 13],
    basecamp: 'Minca village / finca above town',
    wiki: 'Minca,_Magdalena',
    intro:
      'A 45-minute mototaxi from Santa Marta and suddenly you are in cloud forest with 400 bird species and coffee drying on concrete patios. Three natural pools within walking distance, a 19th-century water-powered mill, and the hardest, best sunrise in northern Colombia.',
    highlights: [
      'Cerro Kennedy at 3 am: 3 080 m, and 5 700 m of snow 45 km away',
      'Pozo Azul before 09:00 — free, cold, empty',
      'Finca La Victoria: an 1892 Pelton wheel still driving the wet mill',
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
    days: [14, 17],
    basecamp: 'Trek camps (Adán, Mumake, Paraíso)',
    wiki: 'Ciudad_Perdida',
    intro:
      'The centrepiece. Teyuna was built 650 years before Machu Picchu and is still tended by Wiwa, Kogui and Arhuaco mamos who consider the whole massif a living body. Four days, ~46 km, river crossings, no signal, and a final stone staircase through the trees that you will not forget.',
    highlights: [
      'The 1 200 mossy steps and the 169 terraces at the top',
      'A river swimming hole below every camp, every afternoon',
      'Mutanyi: a working Kogui village on the trail, not an exhibit',
    ],
  },
  {
    id: 'santa-marta',
    name: 'Santa Marta & Taganga',
    short: 'Santa Marta',
    tagline: 'Laundry, ceviche, first tanks',
    region: 'Magdalena · Caribbean',
    color: '#3ba9c4',
    center: [-74.19, 11.25],
    zoom: 12.2,
    days: [18, 18],
    basecamp: 'Santa Marta centro',
    wiki: 'Santa_Marta',
    intro:
      'A deliberate soft day after the trek: wash everything, sleep in, and if the legs allow, drop into Taganga for the cheapest two-tank dive in the Caribbean.',
    highlights: [
      'Two-tank dive out of Taganga for the price of a pizza in Europe',
      'Playa Cristal — the clearest water in the whole Tayrona sector',
      'Sunset on the Camellín with a michelada',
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
    days: [19, 21],
    basecamp: 'Cabo San Juan hammocks → Palomino',
    wiki: 'Tayrona_National_Natural_Park',
    intro:
      'Three days of the best coastline in the country. Walk the jungle trail into the park, sleep in a hammock on a rock between two bays, climb to a Tayrona village nobody visits, swim under a three-tier waterfall on the way east, then float a Sierra river to the sea.',
    highlights: [
      'La Piscina — a reef-walled lagoon and the only truly safe swim in the park',
      'Pueblito Chairama: stone terraces, and the exit to Calabazo',
      'Quebrada Valencia: three waterfalls and a jumping pool, 5 000 COP',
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
    days: [22, 23],
    basecamp: 'Getsemaní',
    wiki: 'Cartagena,_Colombia',
    intro:
      'Bougainvillea, 11 km of colonial wall, and the best street food on the coast. This is where the trip spends its one deliberate luxury night — a converted colonial house with a plunge pool on the roof — before disappearing offshore.',
    highlights: [
      'Getsemaní at night: champeta, murals, plaza de la Trinidad',
      'Mercado Bazurto with a guide — the real eating in this city',
      'The one splurge: rooftop plunge pool, air conditioning, real towels',
    ],
  },
  {
    id: 'san-bernardo',
    name: 'Islas de San Bernardo',
    short: 'San Bernardo',
    tagline: 'The finale: reef, glowing water, nothing',
    region: 'Golfo de Morrosquillo',
    color: '#3fbfd0',
    center: [-75.855, 9.785],
    zoom: 12.4,
    days: [24, 26],
    basecamp: 'Isla Múcura / Tintipán posada',
    wiki: 'San_Bernardo_Islands',
    intro:
      'The trip ends horizontal. Skip Islas del Rosario and its day-tripper armada — two hours further south the San Bernardo archipelago has better coral, a mangrove lagoon that glows when you swim at night, and posadas where dinner is whatever the boat brought in. Three nights, no plans, one buffer morning before the flight home.',
    highlights: [
      'Night swim in the bioluminescent lagoon on Tintipán',
      'Snorkelling the Múcura drop-off straight off the beach',
      'Santa Cruz del Islote — the most densely populated island on earth',
    ],
  },
]

export const AREA_MAP: Record<string, Area> = Object.fromEntries(AREAS.map((a) => [a.id, a]))
export const areaColor = (id: string) => AREA_MAP[id]?.color ?? '#9aa198'
export const areaName = (id: string) => AREA_MAP[id]?.name ?? id
export const areaIndex = (id: string) => AREAS.findIndex((a) => a.id === id)
