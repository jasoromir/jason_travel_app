export interface CheckGroup {
  id: string
  title: string
  note?: string
  items: { key: string; label: string; detail?: string }[]
}

export const PREP: CheckGroup[] = [
  {
    id: 'book',
    title: 'Book early or lose it',
    note: 'These are the only things on the trip that genuinely sell out.',
    items: [
      { key: 'b-carnival', label: 'Barranquilla stay (3 nights, 5–8 Feb) + Carnival palco seats', detail: 'Sells out months ahead; prices 2–4×. Palcos from the official Carnaval de Barranquilla sellers.' },
      { key: 'b-mde-baq', label: 'Flight Medellín → Barranquilla, Fri 5 Feb evening', detail: 'Carnival weekend — book first. Pick one leaving ~18:00–20:00.' },
      { key: 'b-ros', label: 'Islas del Rosario posada, 9–12 Feb (3 nights)', detail: 'With boat transfers. Ask for the EARLIEST return boat on the 12th.' },
      { key: 'b-minca', label: 'Minca finca, 12–17 Feb (5 nights)', detail: 'Ask them to arrange the Cerro Kennedy jeep and a Taganga dive.' },
      { key: 'b-dom', label: 'Domestic flights ×3', detail: 'BOG→PEI (30 Jan), MDE→BAQ (5 Feb evening), SMR→BOG (24 Feb, ~11:00–13:00, Avianca/LATAM with a checked bag).' },
      { key: 'b-nightbus', label: 'Night bus Pereira → Medellín, Tue 2 Feb', detail: 'Buy a day or two ahead in Salento/Pereira, or online (Flota Occidental, Expreso Bolivariano, Rápido Ochoa).' },
      { key: 'b-lux', label: 'The Cartagena splurge night (8 Feb)', detail: 'Getsemaní boutique casas book out 6+ weeks ahead.' },
      { key: 'b-tay', label: 'Tayrona: confirm the 2027 reopening, buy the entrance online', detail: 'Usually closed 1–15 Feb. You arrive on the 17th. Book the Cabo San Juan hammock for the 18th.' },
      { key: 'b-c13', label: 'Comuna 13 local guide (3 Feb, afternoon)', detail: 'Casa Kolacho or Zippy — book direct, not through a hostel desk.' },
      { key: 'b-driver', label: 'Driver Palomino → SMR airport, 24 Feb 08:30', detail: 'Ask the Palomino hotel a few days before.' },
    ],
  },
  {
    id: 'health',
    title: 'Health & admin',
    items: [
      { key: 'h-yf', label: 'Yellow fever vaccination', detail: 'Recommended for Tayrona, the Sierra, Chocó and Amazonas. Some parks ask for the card.' },
      { key: 'h-typ', label: 'Typhoid + hep A, tetanus up to date' },
      { key: 'h-ins', label: 'Insurance that actually covers trekking & diving', detail: 'Most standard policies exclude anything above 2 500 m and all scuba. Check the wording.' },
      { key: 'h-alt', label: 'Altitude plan for Bogotá', detail: 'No alcohol night 1, no hills day 1, hydrate. Coca tea genuinely helps.' },
      { key: 'h-dive', label: 'Dive certification cards / logbook' },
      { key: 'h-copy', label: 'Passport scans in cloud + printed copy' },
      { key: 'h-meds', label: 'Ibuprofen, rehydration salts, loperamide, blister kit' },
      { key: 'h-repel', label: '30–50 % DEET (sandflies in Tayrona are brutal)' },
    ],
  },
  {
    id: 'pack',
    title: 'Pack (the trek dictates everything)',
    note: 'You will carry your own bag for 46 km. Under 6 kg for the trek portion.',
    items: [
      { key: 'p-shoes', label: 'Trail runners + river sandals', detail: 'Boots are the classic mistake on Ciudad Perdida — you cross rivers all day.' },
      { key: 'p-quick', label: 'Quick-dry everything, zero cotton' },
      { key: 'p-rain', label: 'Real rain shell + dry bags' },
      { key: 'p-fleece', label: 'One warm layer', detail: 'Bogotá is 10 °C at night; Cerro Kennedy and Cocora are colder.' },
      { key: 'p-torch', label: 'Head torch ×2 + spare batteries', detail: 'Power cuts in Minca nightly, no power at all on the islands after 22:00.' },
      { key: 'p-mask', label: 'Own snorkel mask', detail: 'Rentals leak. You will use it in Rosario and Tayrona.' },
      { key: 'p-towel', label: 'Two microfibre towels' },
      { key: 'p-reef', label: 'Reef-safe sunscreen', detail: 'Required on the bioluminescence swim — no sunscreen or repellent in that water at all.' },
      { key: 'p-cash', label: 'USD cash reserve + two cards on different networks' },
      { key: 'p-water', label: 'Filter bottle or Steripen', detail: 'Tap water is fine in Bogotá and Medellín, not on the coast.' },
      { key: 'p-yoga', label: 'Travel yoga mat or just use theirs', detail: 'Every finca has mats. Skip it, save 900 g.' },
      { key: 'p-pack', label: '35–40 L pack + a 15 L daypack' },
    ],
  },
  {
    id: 'phone',
    title: 'Phone & offline',
    items: [
      { key: 'f-esim', label: 'Claro eSIM ×2', detail: 'Best coastal and Sierra coverage. ~10 USD for 20 GB/month.' },
      { key: 'f-maps', label: 'Download offline maps', detail: 'Organic Maps: all of Colombia is ~700 MB. Do this before you leave.' },
      { key: 'f-app', label: 'Add this app to your home screen', detail: 'Share → Add to Home Screen. It works with no signal once loaded.' },
      { key: 'f-export', label: 'Export the plan JSON as a backup', detail: 'Settings → Export. Send it to each other so both phones have the same plan.' },
      { key: 'f-wa', label: 'WhatsApp is how Colombia books everything' },
    ],
  },
]

export const PRACTICAL: { title: string; body: string }[] = [
  {
    title: 'Money',
    body: 'Colombian peso. Expect roughly 4 000–4 300 COP to the dollar. Cards are widely taken in cities, useless on the islands and in Minca. Withdraw from Bancolombia or Davivienda ATMs inside branches; decline the "with conversion" option. Carry small notes — nobody can change a 50 000 for a 3 000 juice.',
  },
  {
    title: 'Safety, honestly',
    body: 'The whole route here is well travelled and the risk is ordinary opportunistic theft, not drama. "No dar papaya" — do not give anyone the opportunity. Phone away on the street, Cabify or InDriver instead of hailing at night, nothing in your lap on a bus. Never leave a drink unattended; scopolamine is real. The Darién and rural Cauca/Catatumbo are genuinely off-limits — none of this itinerary goes near them.',
  },
  {
    title: 'Weather',
    body: 'Two dry seasons: Dec–Mar (best, and matches this plan) and Jul–Aug. On the Caribbean coast it rains hard for an hour in the afternoon and then stops. The Sierra can rain any month. Bogotá is 10–19 °C all year; the coast 28–33 °C and humid. Cocora clouds over by 13:00, so start at dawn.',
  },
  {
    title: 'Altitude',
    body: 'Bogotá is 2 640 m and it will flatten you if you arrive and immediately climb Monserrate. Day 1 is deliberately flat. Monserrate is scheduled for day 3, once you have acclimatised. Cerro Kennedy (3 080 m) and Cocora (2 860 m) are fine after that.',
  },
  {
    title: 'Language',
    body: 'Outside Cartagena and El Poblado, assume no English. Colombian Spanish is famously clear and slow — this is the best country on the continent to practise in. Learn "¿me regala…?" (the local way to order anything) and "¡qué chimba!".',
  },
  {
    title: 'Respect',
    body: 'The Sierra Nevada is not scenery: the Kogui, Wiwa, Arhuaco and Kankuamo consider it the heart of the world and themselves responsible for its balance. Ask before photographing people, do not hand things to children, do not touch offerings, and accept it when a site is closed for ceremony. Same rules for the Wayúu in La Guajira and the Misak in Cauca.',
  },
]
