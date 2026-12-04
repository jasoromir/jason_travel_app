/** Practical, offline reference for the Kit screen. */

export const EMERGENCY: { label: string; value: string; href?: string; note?: string }[] = [
  { label: 'Emergencies (police, ambulance, fire)', value: '123', href: 'tel:123', note: 'National line, free from any phone.' },
  {
    label: 'Embassy of Spain in Bogotá',
    value: 'exteriores.gob.es',
    href: 'https://www.exteriores.gob.es/Embajadas/bogota/es/Paginas/index.aspx',
    note: 'Phone numbers, emergency consular line and address.',
  },
  {
    label: 'Registro de Viajeros (Spanish government)',
    value: 'registroviajeros.exteriores.gob.es',
    href: 'https://registroviajeros.exteriores.gob.es/',
    note: 'Register the trip before you fly so the consulate can find you.',
  },
  { label: 'Travel insurance', value: 'Add your policy number in Bookings ↓', note: 'Keep the 24 h assistance number in your phone.' },
]

export const SLANG: { word: string; means: string; use?: string }[] = [
  { word: '¿Qué más?', means: 'How are you? — the standard greeting', use: '¿Qué más, parce, todo bien?' },
  { word: 'Parce / parcero', means: 'Mate, buddy (Medellín, but everywhere)' },
  { word: 'Chévere / bacano', means: 'Cool, great' },
  { word: '¿Me regala…?', means: 'Can I have…? — how you order anything; it does NOT mean free', use: '¿Me regala un tinto?' },
  { word: 'Tinto', means: 'A small black coffee — not red wine' },
  { word: 'A la orden', means: '"At your service" — what every vendor calls out' },
  { word: 'De una', means: 'Sure, let\'s do it, right away' },
  { word: 'Pola / fría', means: 'A beer / a cold one' },
  { word: 'Luca', means: '1 000 pesos — "diez lucas" = 10 000 COP' },
  { word: 'Plata', means: 'Money' },
  { word: 'Guayabo', means: 'Hangover' },
  { word: 'Rumbear', means: 'To go out partying' },
  { word: 'Mamado', means: 'Exhausted (very useful after the trek)' },
  { word: 'Ahorita', means: '"In a bit" — anywhere from now to never' },
  { word: 'No dar papaya', means: 'Don\'t make yourself an easy target — phone away, eyes open' },
  { word: '¡Qué chimba!', means: 'Awesome! (Medellín slang; crude origin — use with friends, not grandmas)' },
]

export const TIPS: { title: string; text: string }[] = [
  { title: 'Taxis', text: 'Use apps (Uber, DiDi, Cabify, inDrive) in cities, or official taxi ranks. Agree the price before getting into a taxi without a meter, especially on the coast.' },
  { title: 'Cash', text: 'Villages, islands, Tayrona and the trek run on cash. Use bank ATMs inside shops or malls (Bancolombia, Davivienda, BBVA) and take smaller notes — 50 000 COP bills are hard to break.' },
  { title: 'Water', text: 'Tap water is fine in Bogotá and Medellín. Bottled or filtered everywhere on the coast and in the Sierra.' },
  { title: 'Sun & bugs', text: 'Caribbean sun burns in 20 minutes. Reef-safe sunscreen, a hat, and DEET for the sandflies in Tayrona and Minca at dusk.' },
  { title: 'Phone', text: 'A local eSIM (Claro has the best coverage on the coast and in the Sierra). Download offline maps of every stop before the trip.' },
  { title: 'Tipping', text: 'Restaurants add a 10 % "servicio voluntario" — you can say no, but it is the norm. Tip guides on the trek and tours separately.' },
  { title: 'Heat', text: 'On the coast, do things before 11:00 and after 15:30. Siesta in between like everyone else.' },
]
