// ─────────────────────────────────────────────────────────────
// WHAT THE PAGE SHOWS for each business. Edit texts, prices and photos here.
// What the AI KNOWS lives in api/_kb.js (Maria's knowledge bases).
// ─────────────────────────────────────────────────────────────

export const BUSINESSES = {
  pizzeria: {
    id: 'pizzeria',
    name: 'La Piccola Trattoria',
    logo: 'demo/logos/pizzeria.png',
    type: 'family Italian restaurant and pizzeria on the seafront in Cullera, Valencia',
    real: true, // a real business: the chat says it is a concept demo, not affiliated
    welcome: "Ciao! Welcome to La Piccola Trattoria, your Italian restaurant by the sea in Cullera 🍕 I can show you our pizzas, help you request a table or prepare a takeaway order. What do you fancy today?",
    chips: ['I want a table today', 'Show me the pizzas', 'Can I pay by card?', 'Any homemade desserts?'],
    // Product cards the assistant can show. Keys must match the [photos: …] ids in api/chat.js.
    photos: {
      funghi: { title: 'Pizza Funghi', price: '12,50 €', img: 'demo/img/funghi.jpg' },
      prosciutto: { title: 'Pizza Prosciutto Crudo', price: '14,50 €', img: 'demo/img/prosciutto.jpg' },
      chorizo: { title: 'Chorizo e Gorgonzola', price: '15,00 €', img: 'demo/img/chorizo.jpg' },
      trattoria: { title: 'La Piccola Trattoria', price: '15,50 €', img: 'demo/img/trattoria.jpg' },
      tiramisu: { title: 'Tiramisù', price: '7,50 €', img: 'demo/img/tiramisu.jpg' },
      pannacotta: { title: 'Panna Cotta', price: '7,50 €', img: 'demo/img/pannacotta.jpg' },
    },
    address: 'Avenida de Alicante, 2, 46400 Cullera, Valencia',
    // Takeaway menu for the order builder (prices from the knowledge base). Minimum online order: 20 €.
    minOrder: 20,
    menu: [
      { id: 'marguerita', name: 'Pizza Marguerita', price: 10.5, cat: 'pizza' },
      { id: 'napoli', name: 'Pizza Napoli', price: 12.5, cat: 'pizza' },
      { id: 'funghi', name: 'Pizza Funghi', price: 12.5, cat: 'pizza' },
      { id: 'cotto', name: 'Pizza Prosciutto Cotto', price: 13.5, cat: 'pizza' },
      { id: 'formaggi', name: 'Pizza 4 Formaggi', price: 14, cat: 'pizza' },
      { id: 'crudo', name: 'Pizza Prosciutto Crudo', price: 14.5, cat: 'pizza' },
      { id: 'chorizo', name: 'Pizza Chorizo e Gorgonzola', price: 15, cat: 'pizza' },
      { id: 'carbonara', name: 'Pizza Carbonara', price: 15.5, cat: 'pizza' },
      { id: 'trattoria', name: 'La Piccola Trattoria', price: 15.5, cat: 'pizza' },
      { id: 'mare', name: 'Pizza ai Frutti di Mare', price: 18.5, cat: 'pizza' },
      { id: 'calzone', name: 'Calzone', price: 14, cat: 'pizza' },
      { id: 'cesare', name: 'Insalata di Cesare', price: 12.5, cat: 'salad' },
      { id: 'insalata', name: 'Insalata La Piccola Trattoria', price: 13, cat: 'salad' },
      { id: 'mista', name: 'Insalata Mista', price: 12, cat: 'salad' },
      { id: 'caprese', name: 'Insalata Caprese', price: 16.5, cat: 'salad' },
      { id: 'semplice', name: 'Focaccia Semplice', price: 7, cat: 'starter' },
      { id: 'focaccia', name: 'Focaccia Tomate y Ajo', price: 8, cat: 'starter' },
      { id: 'lasagna', name: 'Lasagna Casereccia', price: 14.5, cat: 'pasta' },
      { id: 'tiramisu', name: 'Tiramisú', price: 7.5, cat: 'dessert' },
      { id: 'pannacotta', name: 'Panna Cotta', price: 7.5, cat: 'dessert' },
      { id: 'cheesecake', name: 'Cheesecake New York', price: 7.5, cat: 'dessert' },
      { id: 'nutella', name: 'Mascarpone con Nutella', price: 7.5, cat: 'dessert' },
    ],
    openDays: [0, 4, 5, 6], // Thu–Sun (closed Mon–Wed)
    times: ['13:30', '14:30', '20:30', '21:30'],
    bookingNeeds: 'for a table: 1) number of people, 2) date, 3) preferred time, 4) terrace or indoors. For a takeaway order: products and quantities, extras, pickup time (minimum online order 20 €)',
    escalate: 'allergies or intolerances, complaints, groups whose capacity must be checked, anything about drinks prices, payment methods or pets',
  },

  hotel: {
    id: 'hotel',
    name: 'Casa Lumen',
    type: 'boutique hotel in Madrid (fictional)',
    real: false,
    welcome: 'Welcome to Casa Lumen! I can help you book a room or answer anything about your stay.',
    chips: ['See the rooms', 'Book a room', 'Can I bring my dog?', 'How do I get from the airport?'],
    photos: {
      classic: { title: 'Classic Double', price: '€120 / night', img: 'demo/img/classic.svg' },
      suite: { title: 'Junior Suite', price: '€180 / night', img: 'demo/img/suite.svg' },
      terrace: { title: 'Terrace Room', price: '€220 / night', img: 'demo/img/terrace.svg' },
    },
    openDays: [0, 1, 2, 3, 4, 5, 6],
    times: ['Check-in 15:00', 'Check-in 18:00', 'Late check-in'],
    bookingNeeds: '1) number of guests, 2) check-in date, 3) number of nights, 4) room type',
    escalate: 'cancelling or changing an existing booking, complaints, payment problems, group bookings of more than 3 rooms',
  },

  salon: {
    id: 'salon',
    name: 'José Luis Estilistas',
    logo: 'demo/logos/salon.png',
    type: 'hair salon in Cullera, Valencia',
    real: true,
    welcome: "Hi! Welcome to José Luis Estilistas, your hair salon in Cullera ✨ I can tell you about our cuts and colour services, help with a change of look or request an appointment. How can we help you today?",
    chips: ['What services do you offer?', 'Request an appointment', 'I want a change of look', 'Are you open on Saturdays?'],
    photos: {},
    address: 'Carrer de La Marina, 16, 46400 Cullera, Valencia',
    openDays: [2, 3, 4, 5, 6], // Tue–Sat (closed Sun–Mon)
    times: ['10:00', '12:00', '17:00', '18:30'],
    bookingNeeds: '1) service, 2) preferred day, 3) preferred time, 4) preferred stylist (optional)',
    escalate: 'prices (there is no public price list: give the phone), allergies to dyes or products, scalp problems, bridal or event styling, cancellations',
  },

  dental: {
    id: 'dental',
    name: 'HC Clínica Dental',
    logo: 'demo/logos/dental.png',
    type: 'family dental clinic in Cullera, Valencia',
    real: true,
    welcome: "Hello! Welcome to HC Clínica Dental in Cullera 🦷 I can help you with information about our treatments, opening hours, financing and requesting an appointment. Your first visit is free. How can I help?",
    chips: ['Is the first visit free?', 'How much is an implant?', 'Do you do Invisalign?', 'I have a toothache'],
    photos: {},
    address: 'Carrer Agustín Oliver, 6, 46400 Cullera, Valencia',
    openDays: [1, 2, 3, 4, 5], // Mon–Fri (weekend hours not published)
    times: ['10:00', '12:30', '16:00', '17:30'],
    bookingNeeds: '1) general reason for the visit, 2) new or existing patient, 3) preferred day, 4) preferred time slot',
    escalate: 'pain, swelling, trauma or any urgency (give the emergency numbers; for breathing or swallowing difficulty or severe bleeding: call 112), clinical questions or diagnoses, medication, financing approval',
  },
};

// The arc selector, in order. `business` = playable; `locked` = coming soon.
// `word` completes the sentence "I run …" above the arc. The demo starts on `start: true`.
export const WHEEL = [
  { label: 'Gym', word: 'a gym', locked: true },
  { label: 'Fashion store', word: 'a fashion store', locked: true },
  { label: 'Hotel', word: 'a hotel', business: 'hotel', icon: 'hotel' },
  { label: 'Pizzeria', word: 'a pizzeria', business: 'pizzeria', icon: 'pizza', start: true },
  { label: 'Hair salon', word: 'a hair salon', business: 'salon', icon: 'salon' },
  { label: 'Dental clinic', word: 'a dental clinic', business: 'dental', icon: 'tooth' },
  { label: 'Real estate', word: 'a real estate agency', locked: true },
];

// Special days the assistant and the calendar know about (month-day)
export const SPECIAL_DAYS = {
  '12-06': { en: 'Constitution Day', es: 'Día de la Constitución' },
  '12-08': { en: 'Immaculate Conception (bank holiday)', es: 'la Inmaculada (festivo)' },
  '12-24': { en: 'Christmas Eve', es: 'Nochebuena' },
  '12-25': { en: 'Christmas Day', es: 'Navidad' },
  '12-31': { en: "New Year's Eve", es: 'Nochevieja' },
  '01-01': { en: "New Year's Day", es: 'Año Nuevo' },
  '01-05': { en: 'Three Kings Eve', es: 'la noche de Reyes' },
  '01-06': { en: 'Three Kings Day', es: 'el día de Reyes' },
  '02-14': { en: "Valentine's Day", es: 'San Valentín' },
  '03-19': { en: 'San José (Fallas, bank holiday)', es: 'San José (Fallas, festivo)' },
};

// Where "Book a call" sends people at the end of the demo (e.g. your Calendly link).
export const CALL_URL = 'https://calendly.com/';

// How many messages a visitor can send before the demo ends (keeps costs safe).
export const MAX_USER_MESSAGES = 12;
