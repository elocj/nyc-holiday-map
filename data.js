// Trip data. Coordinates were geocoded once (Nominatim / OpenStreetMap,
// cross-checked with the US Census geocoder) and are hard-coded here.

// Free CARTO basemap key (https://carto.com/basemaps/apikey/). Empty = use
// standard OpenStreetMap tiles instead of CARTO Voyager.
const CARTO_KEY = "";

// HOME: a nearby intersection (public site).
const HOME = {
  name: "Home base",
  addr: "29th St & 38th Ave, Long Island City, NY 11101",
  lat: 40.7546055,
  lon: -73.9335642,
};

// Places, keyed by id. `addr` is the full address used in Google Maps links.
const PLACES = {
  ewr: { name: "Newark Airport (EWR)", addr: "Newark Liberty International Airport, Newark, NJ 07114", lat: 40.689064, lon: -74.177255 },
  hansang: { name: "Hansang", addr: "217 Broad Ave, Palisades Park, NJ 07650", lat: 40.846163, lon: -73.999211 },
  soothr: { name: "Soothr LIC", addr: "25-20 43rd Ave, Long Island City, NY 11101", lat: 40.748362, lon: -73.941925 },
  gantry: { name: "Gantry Plaza State Park", addr: "4-09 47th Rd, Long Island City, NY 11101", lat: 40.746347, lon: -73.958003 },
  hmart: { name: "H Mart Long Island City", addr: "48-18 Northern Blvd, Long Island City, NY 11101", lat: 40.753561, lon: -73.914271 },
  naibrother: { name: "Nai Brother", addr: "27-17 42nd Rd, Long Island City, NY 11101", lat: 40.7493, lon: -73.94001 },
  nypl: { name: "NYPL Schwarzman Building", addr: "476 5th Ave, New York, NY 10018", lat: 40.753344, lon: -73.982152 },
  bryant: { name: "Bryant Park Winter Village", addr: "Bryant Park, New York, NY 10018", lat: 40.753751, lon: -73.983543 },
  moma: { name: "MoMA + Design Store", addr: "11 W 53rd St, New York, NY 10019", lat: 40.761612, lon: -73.977499 },
  nubiani: { name: "Nubiani Midtown East", addr: "243 E 58th St, New York, NY 10022", lat: 40.760417, lon: -73.965086 },
  essabagel: { name: "Ess-a-Bagel", addr: "108 W 32nd St, New York, NY 10001", lat: 40.748632, lon: -73.989349 },
  morgan: { name: "The Morgan Library & Museum", addr: "225 Madison Ave, New York, NY 10016", lat: 40.749268, lon: -73.981465 },
  belasco: { name: "Belasco Theatre", addr: "111 W 44th St, New York, NY 10036", lat: 40.756644, lon: -73.983801 },
  bonjuk: { name: "Bonjuk", addr: "153-02 Northern Blvd, Flushing, NY 11354", lat: 40.764633, lon: -73.811921 },
  tangram: { name: "Tangram", addr: "133-33 39th Ave, Flushing, NY 11354", lat: 40.759437, lon: -73.833802 },
  nanxiang: { name: "Nan Xiang Soup Dumplings", addr: "39-16 Prince St, Flushing, NY 11354", lat: 40.759462, lon: -73.832438 },
  mango: { name: "Mango Mango", addr: "136-28 39th Ave, Flushing, NY 11354", lat: 40.76035, lon: -73.829261 },
  joes: { name: "Joe's Pizza", addr: "216 Bedford Ave, Brooklyn, NY 11249", lat: 40.716873, lon: -73.958923 },
  domino: { name: "Domino Park", addr: "15 River St, Brooklyn, NY 11249", lat: 40.714106, lon: -73.968275 },
  tonchin: { name: "Tonchin Brooklyn", addr: "109 N 3rd St, Brooklyn, NY 11249", lat: 40.716827, lon: -73.961732 },
  luger: { name: "Peter Luger", addr: "178 Broadway, Brooklyn, NY 11211", lat: 40.709866, lon: -73.962556 },
  cp72: { name: "Central Park entrance (5th Ave & E 72nd St)", addr: "5th Ave & E 72nd St, New York, NY 10021", lat: 40.772279, lon: -73.96662 },
  bethesda: { name: "Bethesda Terrace", addr: "Bethesda Terrace, Central Park, New York, NY", lat: 40.774326, lon: -73.970833 },
  realreal: { name: "The RealReal", addr: "870 Madison Ave, New York, NY 10021", lat: 40.770861, lon: -73.966296 },
  michaels: { name: "Michael's", addr: "1125 Madison Ave, New York, NY 10028", lat: 40.779665, lon: -73.9595 },
  laboutique: { name: "La Boutique", addr: "1132 Madison Ave, New York, NY 10028", lat: 40.779777, lon: -73.959875 },
  designerrevival: { name: "Designer Revival", addr: "324 E 81st St, New York, NY 10028", lat: 40.774309, lon: -73.953492 },
  bergdorf: { name: "Bergdorf Goodman", addr: "754 5th Ave, New York, NY 10019", lat: 40.763591, lon: -73.973738 },
  saks: { name: "Saks Fifth Avenue", addr: "611 5th Ave, New York, NY 10022", lat: 40.758023, lon: -73.97695 },
  jerseygardens: { name: "The Mills at Jersey Gardens", addr: "651 Kapkowski Rd, Elizabeth, NJ 07201", lat: 40.660072, lon: -74.171527 },
  gsp: { name: "Westfield Garden State Plaza", addr: "1 Garden State Plaza Blvd, Paramus, NJ 07652", lat: 40.917799, lon: -74.076078 },
  dongwon: { name: "Dongwon Sushi & Tuna", addr: "452 Broad Ave, Palisades Park, NJ 07650", lat: 40.852342, lon: -73.994631 },
  fireworks: { name: "Central Park fireworks (near Bethesda Fountain)", addr: "Bethesda Fountain, Central Park, New York, NY", lat: 40.774326, lon: -73.970833 },
};

// Stops in visit order. `place: "home"` uses HOME. Options:
//   optional: true      -> dashed pin
//   noPin: true         -> list-only note (no pin, skipped in directions)
//   alternatives: {...} -> switchable choice (see Dec 30)
// `mode`: "driving" or "transit" (transit = no car; per-stop transit links).
const DAYS = [
  {
    id: "dec-22", dow: "Tue", date: "Dec 22", title: "Arrival", mode: "driving",
    transport: "Car from noon",
    stops: [
      { place: "ewr", time: "Late morning", notes: "Arrival." },
      { place: "hansang", time: "Lunch", notes: "Takes reservations — not booked." },
      { place: "home", time: "Afternoon", notes: "Drop bags and rest." },
      { place: "soothr", time: "Dinner" },
      { place: "gantry", time: "After dinner", notes: "Skyline views." },
      { place: "home", time: "End of day" },
    ],
  },
  {
    id: "dec-23", dow: "Wed", date: "Dec 23", title: "Errands", mode: "driving",
    transport: "Car until noon; Uber to dinner",
    stops: [
      { place: "home", time: "Morning" },
      { noPin: true, name: "Breakfast spot", time: "Morning", notes: "TBD." },
      { place: "hmart", time: "Morning", notes: "Quick grocery run. Open 9 AM–10 PM." },
      { place: "home", time: "Before noon", notes: "Drop off the car." },
      { place: "naibrother", time: "Dinner", notes: "Sichuan fish soup and hot pots. Open 11 AM–10 PM. Not booked. Uber there and back." },
      { place: "home", time: "End of day" },
    ],
  },
  {
    id: "dec-24", dow: "Thu", date: "Dec 24", title: "Christmas Eve", mode: "transit",
    transport: "No car — transit",
    dayNotes: ["Short hours today."],
    stops: [
      { place: "home", time: "Morning" },
      { place: "nypl", time: "10:00 AM", notes: "Opens at 10; closes 1 PM today." },
      { place: "bryant", time: "Late morning", notes: "Open 11 AM–8 PM." },
      { place: "moma", time: "By 1:30 PM", notes: "Closes 3 PM today. Design Store for the Snoopy stop." },
      { place: "nubiani", time: "Dinner (time TBD)", notes: "Not booked." },
      { place: "home", time: "End of day" },
    ],
  },
  {
    id: "dec-25", dow: "Fri", date: "Dec 25", title: "Christmas at home", mode: "none",
    transport: "No car",
    dayNotes: ["The Met, Ellis and Liberty Islands, and NYBG are closed today."],
    stops: [
      { place: "home", time: "All day", notes: "Day in." },
    ],
  },
  {
    id: "dec-26", dow: "Sat", date: "Dec 26", title: "Broadway", mode: "transit",
    transport: "No car — transit",
    stops: [
      { place: "home", time: "Morning" },
      { place: "essabagel", optional: true, time: "Late morning", notes: "Optional. Check hours — may close 5 PM on weekends." },
      { place: "morgan", time: "Afternoon", notes: "$25." },
      { place: "belasco", time: "7:00 PM", notes: "“Happy Ending.” From about $65, not booked. The 2 PM matinee is the alternative." },
      { place: "home", time: "After the show" },
    ],
  },
  {
    id: "dec-27", dow: "Sun", date: "Dec 27", title: "Flushing food day", mode: "driving",
    transport: "Car",
    dayNotes: ["Tong Sam Gyup Goo Yi is off today — kept floating."],
    stops: [
      { place: "home", time: "Late morning" },
      { place: "bonjuk", time: "Lunch", notes: "Korean porridge. Open 8 AM–10:30 PM." },
      { place: "tangram", time: "Afternoon", notes: "MUJI, Miniso, food hall." },
      { place: "nanxiang", time: "Dinner", notes: "Walk-in only." },
      { place: "mango", time: "Dessert", notes: "Sit-down. Open until 10 PM." },
      { place: "home", time: "End of day" },
    ],
  },
  {
    id: "dec-28", dow: "Mon", date: "Dec 28", title: "Williamsburg", mode: "driving",
    transport: "Car",
    stops: [
      { place: "home", time: "Morning" },
      { place: "joes", time: "First stop", notes: "Then walk Bedford Ave." },
      { place: "domino", time: "Afternoon", notes: "River views." },
      { place: "tonchin", optional: true, time: "Opens 12:30 PM", notes: "Optional: shared small ramen." },
      { place: "luger", time: "Dinner", notes: "CASH OR US DEBIT ONLY — no credit cards. Not booked." },
      { place: "home", time: "End of day" },
    ],
  },
  {
    id: "dec-29", dow: "Tue", date: "Dec 29", title: "Central Park + Madison Ave resale", mode: "driving",
    transport: "Car",
    stops: [
      { place: "home", time: "Morning" },
      { place: "cp72", time: "Drop-off", notes: "Flat 10-minute walk to Bethesda." },
      { place: "bethesda", time: "Morning", notes: "Fountain is covered for restoration; the terrace and arcade are the view." },
      { place: "realreal", time: "" },
      { place: "michaels", time: "" },
      { place: "laboutique", time: "", notes: "2nd floor." },
      { place: "designerrevival", time: "" },
      { place: "bergdorf", time: "" },
      { place: "saks", time: "" },
      { place: "home", time: "End of day" },
    ],
  },
  {
    id: "dec-30", dow: "Wed", date: "Dec 30", title: "New Jersey", mode: "driving",
    transport: "Car",
    stops: [
      { place: "home", time: "Morning" },
      {
        alternatives: {
          label: "Outlet",
          default: "A",
          options: {
            A: { place: "jerseygardens", time: "Day", notes: "Outlet option A." },
            B: { place: "gsp", time: "Day", notes: "Outlet option B." },
          },
        },
      },
      { place: "dongwon", time: "Dinner", notes: "Reservations recommended — not booked." },
      { place: "home", time: "End of day" },
    ],
  },
  {
    id: "dec-31", dow: "Thu", date: "Dec 31", title: "New Year's Eve", mode: "transit",
    transport: "Transit only if going out (not the car)",
    dayNotes: ["Dinner in, then the countdown."],
    stops: [
      { place: "home", time: "Evening", notes: "Dinner in, then the countdown." },
      { place: "fireworks", optional: true, time: "Midnight", notes: "Optional bonus. Transit, not the car." },
      { place: "home", time: "After midnight" },
    ],
  },
  {
    id: "jan-1", dow: "Fri", date: "Jan 1", title: "Departure", mode: "driving",
    transport: "Car",
    stops: [
      { place: "home", time: "Slow morning" },
      { place: "ewr", time: "Return flight (time TBD)" },
    ],
  },
];
