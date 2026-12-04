import type { Area } from './types'

/**
 * West to the coffee country, north to Antioquia, out to the Caribbean for the
 * Barranquilla carnival and the Rosario reef, then east along the Sierra: the
 * Lost City while Tayrona is closed (1–15 Feb), Tayrona once it reopens, and
 * four horizontal days in Palomino before flying out of Santa Marta.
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
    name: 'Medellín',
    short: 'Medellín',
    tagline: 'Eternal spring, vertical barrios',
    region: 'Antioquia · 1 495 m',
    color: '#e0763a',
    center: [-75.42, 6.24],
    zoom: 9.6,
    days: [7, 8],
    basecamp: 'Laureles',
    wiki: 'Medellín',
    intro:
      'The city that rebuilt itself with escalators and cable cars. Two nights, one full day: Comuna 13 with someone who grew up in it, the metrocable up into cloud forest at 2 500 m, and a salsa class in Laureles. Guatapé and El Peñol are left out on purpose — they are still here as ideas if you change your mind.',
    highlights: [
      'Comuna 13 — the escalators and the murals are free, the guide is the cost',
      'Parque Arví: 1 760 ha of cloud forest reached by public transport',
      'A salsa class in Laureles, then out dancing',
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
    days: [9, 12],
    basecamp: 'Getsemaní ⇄ Barranquilla (El Prado)',
    wiki: 'Cartagena,_Colombia',
    intro:
      'Fly in from Medellín for one evening on the walls, then two hours up the coast to Barranquilla for the Carnival — the Batalla de Flores on Saturday 6 Feb and the Gran Parada on Sunday, both UNESCO-listed and both covered in cornstarch. Back to Cartagena on Monday for Getsemaní, a market and one good dinner before the boat to the islands.',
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
    tagline: 'Two nights on the reef, plankton after dark',
    region: 'Parque Nacional Corales del Rosario',
    color: '#3fbfd0',
    center: [-75.75, 10.18],
    zoom: 12.2,
    days: [13, 14],
    basecamp: 'Eco-posada on Isla Grande',
    wiki: 'Islas_del_Rosario',
    intro:
      'An hour by launch from Cartagena into a national park of 27 coral islands. Sleep over and it changes completely: the day boats leave at 15:00, the water goes flat, and after dark the Enea lagoon on Isla Grande lights up blue every time you move. One full day here with nothing booked at all.',
    highlights: [
      'Bioluminescent plankton in the Enea lagoon on Isla Grande',
      'Snorkelling straight off the posada, kayak through the mangroves',
      'A full day of hammock, book and sea — the 10th has nothing scheduled',
    ],
  },
  {
    id: 'santa-marta',
    name: 'Santa Marta & Taganga',
    short: 'Santa Marta',
    tagline: 'One night to repack for the Sierra',
    region: 'Magdalena · Caribbean',
    color: '#3ba9c4',
    center: [-74.19, 11.25],
    zoom: 12.2,
    days: [15, 15],
    basecamp: 'Santa Marta centro',
    wiki: 'Santa_Marta',
    intro:
      'One night on the way in from Cartagena: arrive in the evening, sort the trek bag, leave everything else at the operator office. Taganga diving and Playa Cristal are here as ideas for the Palomino days.',
    highlights: [
      'Two-tank dive out of Taganga for the price of a pizza in Europe',
      'Playa Cristal — the clearest water in the whole Tayrona sector',
      'Sunset on the Camellín with a michelada',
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
    days: [16, 19],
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
    id: 'minca',
    name: 'Minca & the Sierra foothills',
    short: 'Minca',
    tagline: 'Cloud forest, coffee, waterfall pools',
    region: 'Sierra Nevada · 600–3 080 m',
    color: '#38a37f',
    center: [-74.09, 11.12],
    zoom: 11.4,
    days: [20, 21],
    basecamp: 'Minca village / finca above town',
    wiki: 'Minca,_Magdalena',
    intro:
      'The recovery stop after the trek: a 45-minute colectivo from Santa Marta and suddenly you are in cloud forest with 400 bird species and coffee drying on concrete patios. Three natural pools within walking distance, a 19th-century water-powered mill, and the hardest, best sunrise in northern Colombia.',
    highlights: [
      'Cerro Kennedy at 3 am: 3 080 m, and 5 700 m of snow 45 km away',
      'Pozo Azul before 09:00 — free, cold, empty',
      'Finca La Victoria: an 1892 Pelton wheel still driving the wet mill',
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
    days: [22, 28],
    basecamp: 'Eco-lodge at El Zaino → Cabo San Juan → Palomino',
    wiki: 'Tayrona_National_Natural_Park',
    intro:
      'Tayrona is closed 1–15 February, so it comes after the trek. A night at a lodge by the El Zaino gate to be first in at 08:00, a night in a hammock on the rock at Cabo San Juan, out through Pueblito with a waterfall swim on the way east, then four horizontal days in Palomino. On the last morning a taxi takes you to Santa Marta airport for the midday flight to Bogotá and the 22:00 flight home.',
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
