// ─────────────────────────────────────────────────────────────
// THE CONTENT OF THE DEMO. Edit texts, prices and photos here.
// Used by the page (what you see) AND by the AI (what it knows).
// ─────────────────────────────────────────────────────────────

export const BUSINESSES = {
  pizzeria: {
    id: 'pizzeria',
    label: 'Restaurant',
    emoji: '🍕',
    name: 'Forno Lucia',
    type: 'Neapolitan pizzeria',
    cardText: 'Table bookings, menu questions, allergies',
    welcome: "Hi! I'm the Forno Lucia assistant 🍕 Want to book a table, see the menu or ask anything?",
    chips: ['See the menu', 'Book a table', 'Do you have gluten-free?', 'Do you do takeaway?'],
    photos: {
      margherita: { title: 'Margherita', price: '€11', img: 'demo/img/margherita.svg' },
      diavola: { title: 'Diavola', price: '€13', img: 'demo/img/diavola.svg' },
      tartufo: { title: 'Tartufo', price: '€16', img: 'demo/img/tartufo.svg' },
    },
    bookingNeeds: 'day, time, number of people, name',
    escalate: 'groups of more than 8 people, complaints about an order, refunds, serious allergies or coeliac safety guarantees',
    facts: `- Address: Calle del Horno 8, Madrid (fictional).
- Open Tuesday to Sunday 13:00–16:00 and 20:00–23:30. Closed on Mondays.
- Menu: Margherita €11, Diavola (spicy salami) €13, Tartufo (truffle cream, mushrooms) €16, Quattro Formaggi €14, Burrata salad €10, Tiramisù €6.
- Gluten-free base +€2, made in the same kitchen (cross-contamination possible). Vegan cheese available on any pizza.
- Takeaway: order by phone, ready in 20 minutes, 10% off. Delivery only through Glovo.
- Tables for up to 8 people. Terrace with 6 tables (heated in winter).`,
  },

  hotel: {
    id: 'hotel',
    label: 'Hotel',
    emoji: '🏨',
    name: 'Casa Lumen',
    type: 'boutique hotel',
    cardText: 'Room bookings, stay questions, guest requests',
    welcome: 'Welcome to Casa Lumen! I can help you book a room or answer anything about your stay.',
    chips: ['See the rooms', 'Book a room', 'Can I bring my dog?', 'How do I get from the airport?'],
    photos: {
      classic: { title: 'Classic Double', price: '€120 / night', img: 'demo/img/classic.svg' },
      suite: { title: 'Junior Suite', price: '€180 / night', img: 'demo/img/suite.svg' },
      terrace: { title: 'Terrace Room', price: '€220 / night', img: 'demo/img/terrace.svg' },
    },
    bookingNeeds: 'check-in and check-out dates, number of guests, room type, name',
    escalate: 'cancelling or changing an existing booking, complaints, payment problems, group bookings of more than 3 rooms',
    facts: `- Address: Calle de la Luz 12, Madrid (fictional). 24 rooms.
- Rooms: Classic Double €120/night (2 guests), Junior Suite €180/night (up to 3 guests, sitting area), Terrace Room €220/night (2 guests, private terrace with city views).
- Check-in from 15:00, check-out until 12:00. Early check-in / late check-out €25, subject to availability.
- Breakfast 7:00–11:00, €18 per person, vegan and gluten-free options.
- Small dogs welcome, €20/night. Free Wi-Fi.
- Parking: partner garage 200 m away, €25/night.
- Free cancellation up to 48 h before arrival.
- Rooftop bar 18:00–00:00. Spa (sauna + massage) 10:00–21:00, massages from €60.
- Airport: 25 min by taxi (fixed fare ~€33) or Metro line 8.`,
  },

  salon: {
    id: 'salon',
    label: 'Hair salon',
    emoji: '💇',
    name: 'Estudio Nácar',
    type: 'hair salon',
    cardText: 'Appointments, services and prices, stylists',
    welcome: "Hi! I'm the Estudio Nácar assistant ✨ Shall I book you an appointment or show you our services?",
    chips: ['Services and prices', 'Book an appointment', 'Who does balayage?', 'See your work'],
    photos: {
      balayage: { title: 'Balayage', price: 'from €85', img: 'demo/img/balayage.svg' },
      bob: { title: 'Bob cut', price: '€38', img: 'demo/img/bob.svg' },
      copper: { title: 'Copper colour', price: 'from €55', img: 'demo/img/copper.svg' },
    },
    bookingNeeds: 'service, day, time, name (stylist optional)',
    escalate: 'complaints about a previous service, allergic reactions to products, bridal or event packages',
    facts: `- Address: Calle Nácar 3, Madrid (fictional).
- Open Tuesday to Saturday 10:00–20:00. Closed Sunday and Monday.
- Services: Women's cut €38 (45 min), Men's cut €22 (30 min), Balayage from €85 (about 2 h 30 min), Full colour from €55 (1 h 30 min), Keratin treatment from €120 (2 h).
- Stylists: Lucía (colour and balayage), Marco (cuts), Inés (treatments).
- Free cancellation up to 24 h before the appointment.
- A skin allergy test is recommended 48 h before a first colour service.`,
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
  { label: 'Dental clinic', word: 'a dental clinic', locked: true },
  { label: 'Real estate', word: 'a real estate agency', locked: true },
];

// Where "Book a call" sends people at the end of the demo (e.g. your Calendly link).
export const CALL_URL = 'https://calendly.com/';

// How many messages a visitor can send before the demo ends (keeps costs safe).
export const MAX_USER_MESSAGES = 12;
