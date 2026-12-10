
import dayPassImage from "../assets/images/offers/day-pass.png";
import romanticImage from "../assets/images/offers/romantic-escape.png";
import familyImage from "../assets/images/offers/family-getaway.png";
import weekendImage from "../assets/images/offers/weekend-retreat.png";
import seasonalImage from "../assets/images/offers/seasonal-offer.png";
import specialImage from "../assets/images/offers/special-package.png";

/* =========================================================
   HALF LIGHT — THE ESCAPE COLLECTION

   Package concepts for the public offers catalogue.

   Commercial rates, confirmed inclusions and validity
   periods must be supplied before activating reservations.
   ========================================================= */

export const offerCollection = {
  eyebrow: "Offers & Escapes",

  title: "More reasons",

  accent: "to escape.",

  description:
    "Discover thoughtfully curated escapes, special experiences and more ways to make your time at Half Light entirely yours.",

  signature: "The Half Light Collection",
};


/* =========================================================
   01 — COLLECTION FILTERS
   ========================================================= */

export const offerFilters = [
  {
    id: "all",
    label: "All offers",
  },
  {
    id: "day",
    label: "Day experiences",
  },
  {
    id: "couples",
    label: "Couples",
  },
  {
    id: "family",
    label: "Families",
  },
  {
    id: "stay",
    label: "Stay packages",
  },
  {
    id: "seasonal",
    label: "Seasonal",
  },
  {
    id: "wellness",
    label: "Wellness",
  },
];


/* =========================================================
   02 — OFFER COLLECTION
   ========================================================= */

export const offers = [

  /* -------------------------------------------------------
     01 — DAY PASSES
     ------------------------------------------------------- */

  {
    id: "day-passes",

    number: "01",

    category: "Day Passes",

    name: "A Day by the Sea",

    tagline: "A little escape, without staying overnight.",

    description:
      "Leave the everyday behind and discover a slower rhythm beside the ocean. Spend time exploring Half Light's coastal leisure spaces and enjoy a refreshing change of scenery.",

    experience:
      "An opportunity to experience the hotel's relaxed coastal atmosphere without an overnight stay.",

    image: dayPassImage,

    alt:
      "Celadon upholstered sun loungers, tropical refreshments and ivory parasol beside Half Light's ocean-facing infinity pool.",

    position: "50% 50%",

    filters: ["day"],

    duration: "Day experience",

    audience: "Solo guests, couples and friends",

    location: "Pool & beachfront",

    highlights: [
      "Oceanfront relaxation",
      "Poolside leisure",
      "Coastal refreshments",
      "Time to unwind",
    ],

    price: null,

    priceUnit: "per guest",

    validity: null,

    bookingEnabled: false,

    destination: {
      label: "Explore our leisure facilities",
      to: "/facilities#infinity-pool",
    },

    palette: {
      light: {
        surface: "#e5ede5",
        text: "#234540",
        muted: "#506760",
        accent: "#315e54",
      },

      dark: {
        surface: "#203d3b",
        text: "#f1f3e9",
        muted: "#b9cec3",
        accent: "#a9cdbe",
      },
    },
  },


  /* -------------------------------------------------------
     02 — ROMANTIC ESCAPES
     ------------------------------------------------------- */

  {
    id: "romantic-escapes",

    number: "02",

    category: "Romantic Escapes",

    name: "Just the Two of You",

    tagline: "Make time for what matters most.",

    description:
      "Discover the quieter side of Half Light, where intimate settings, thoughtful hospitality and beautiful coastal surroundings create space for meaningful time together.",

    experience:
      "An intimate escape designed around shared moments, special occasions and time together.",

    image: romanticImage,

    alt:
      "An intimate candlelit dining table for two overlooking the Indian Ocean from a private timber and limestone terrace.",

    position: "50% 50%",

    filters: ["couples", "stay"],

    duration: "Flexible experience",

    audience: "Couples and special occasions",

    location: "Private coastal settings",

    highlights: [
      "Intimate dining possibilities",
      "Thoughtfully prepared settings",
      "Coastal accommodation options",
      "Meaningful shared experiences",
    ],

    price: null,

    priceUnit: "per couple",

    validity: null,

    bookingEnabled: false,

    destination: {
      label: "Discover private dining",
      to: "/dining#a-table-for-you",
    },

    palette: {
      light: {
        surface: "#f1e4e4",
        text: "#593740",
        muted: "#795e65",
        accent: "#873d51",
      },

      dark: {
        surface: "#402b35",
        text: "#f5e9e5",
        muted: "#d2b7be",
        accent: "#dfaaa9",
      },
    },
  },


  /* -------------------------------------------------------
     03 — FAMILY GETAWAYS
     ------------------------------------------------------- */

  {
    id: "family-getaways",

    number: "03",

    category: "Family Getaways",

    name: "Better Together",

    tagline: "Make memories across generations.",

    description:
      "Bring the whole family together for a coastal escape filled with shared discoveries, relaxed moments and experiences for different generations.",

    experience:
      "A family-oriented getaway shaped around spending time together, recreation and comfortable hospitality.",

    image: familyImage,

    alt:
      "A contemporary family recreation lounge with a chessboard, foosball table, comfortable seating and landscaped internal courtyard.",

    position: "50% 50%",

    filters: ["family", "stay"],

    duration: "Flexible stay",

    audience: "Families and small groups",

    location: "Guest leisure & recreation wing",

    highlights: [
      "Family-friendly accommodation options",
      "Shared recreational experiences",
      "Indoor leisure activities",
      "Time for all generations",
    ],

    price: null,

    priceUnit: "per family",

    validity: null,

    bookingEnabled: false,

    destination: {
      label: "Discover family experiences",
      to: "/facilities#little-tides",
    },

    palette: {
      light: {
        surface: "#e6ebed",
        text: "#2e495b",
        muted: "#586e79",
        accent: "#42657f",
      },

      dark: {
        surface: "#263a4b",
        text: "#edf1ef",
        muted: "#bbcbd8",
        accent: "#b1c9dc",
      },
    },
  },


  /* -------------------------------------------------------
     04 — WEEKEND RETREATS
     ------------------------------------------------------- */

  {
    id: "weekend-retreats",

    number: "04",

    category: "Weekend Retreats",

    name: "The Long Weekend",

    tagline: "A little longer away from it all.",

    description:
      "Wake slowly, rediscover the pleasure of unhurried mornings and settle into a comfortable coastal retreat. Make your weekend feel like something more.",

    experience:
      "A short accommodation-focused escape for guests seeking a refreshing change of scenery.",

    image: weekendImage,

    alt:
      "A warm coastal guest room with ivory bedding, a weekend travel bag, morning breakfast and softly illuminated balcony.",

    position: "50% 50%",

    filters: ["stay"],

    duration: "Weekend stay",

    audience: "Solo guests, couples and friends",

    location: "Coastal accommodation wing",

    highlights: [
      "Rooms and suites",
      "Unhurried mornings",
      "Coastal leisure possibilities",
      "Relaxed overnight hospitality",
    ],

    price: null,

    priceUnit: "per stay",

    validity: null,

    bookingEnabled: false,

    destination: {
      label: "Explore rooms & suites",
      to: "/rooms",
    },

    palette: {
      light: {
        surface: "#efe3d6",
        text: "#594236",
        muted: "#79675a",
        accent: "#98634c",
      },

      dark: {
        surface: "#41352d",
        text: "#f5eee4",
        muted: "#d3c1ad",
        accent: "#e5c28a",
      },
    },
  },


  /* -------------------------------------------------------
     05 — SEASONAL OFFERS
     ------------------------------------------------------- */

  {
    id: "seasonal-offers",

    number: "05",

    category: "Seasonal Offers",

    name: "A Season Worth Staying For",

    tagline: "Discover a different side of Half Light.",

    description:
      "From special holiday periods to beautifully prepared seasonal experiences, discover new reasons to return to the coast throughout the year.",

    experience:
      "Occasion-led hospitality concepts that can be developed into limited-period offers and festive experiences.",

    image: seasonalImage,

    alt:
      "An elegant open-air hotel celebration courtyard with suspended lanterns, berry and sapphire lounge furniture and a seasonal dessert station.",

    position: "50% 50%",

    filters: ["seasonal"],

    duration: "Season-dependent",

    audience: "Couples, families and friends",

    location: "Hospitality & entertainment spaces",

    highlights: [
      "Seasonal hospitality",
      "Festive dining possibilities",
      "Special occasion experiences",
      "Curated entertainment settings",
    ],

    price: null,

    priceUnit: "per package",

    validity: null,

    bookingEnabled: false,

    destination: {
      label: "Explore celebrations & events",
      to: "/events",
    },

    palette: {
      light: {
        surface: "#eee4eb",
        text: "#56354d",
        muted: "#765e72",
        accent: "#794666",
      },

      dark: {
        surface: "#392c41",
        text: "#f4ebf2",
        muted: "#cdbbd3",
        accent: "#d7b5cb",
      },
    },
  },


  /* -------------------------------------------------------
     06 — SPECIAL PACKAGES
     ------------------------------------------------------- */

  {
    id: "special-packages",

    number: "06",

    category: "Special Packages",

    name: "Something a Little More",

    tagline: "Make your escape entirely yours.",

    description:
      "Discover the pleasure of a more personal escape, bringing together the experiences that matter to you, from quiet wellness moments to distinctive coastal hospitality.",

    experience:
      "A curated package concept that can combine accommodation, relaxation, dining and selected guest experiences.",

    image: specialImage,

    alt:
      "A private wellness treatment suite with petrol-teal textiles, natural stone, botanical oils, timber privacy screens and a relaxation chaise.",

    position: "50% 50%",

    filters: ["wellness", "stay"],

    duration: "Tailored experience",

    audience: "Guests seeking a personal escape",

    location: "Wellness & selected hotel facilities",

    highlights: [
      "Wellness possibilities",
      "Personalized leisure experiences",
      "Dining and stay combinations",
      "Thoughtfully curated hospitality",
    ],

    price: null,

    priceUnit: "per package",

    validity: null,

    bookingEnabled: false,

    destination: {
      label: "Discover the Wellness Sanctuary",
      to: "/facilities#wellness-sanctuary",
    },

    palette: {
      light: {
        surface: "#e1e9e5",
        text: "#285454",
        muted: "#58706a",
        accent: "#427367",
      },

      dark: {
        surface: "#203c3e",
        text: "#f0eee4",
        muted: "#b6ccc4",
        accent: "#b8cdbb",
      },
    },
  },
];


/* =========================================================
   03 — SHARED HELPERS
   ========================================================= */

export function getOfferById(id) {
  return offers.find(
    (offer) => offer.id === id
  );
}


export function getOffersByFilter(filterId) {
  if (filterId === "all") {
    return offers;
  }

  return offers.filter(
    (offer) => offer.filters.includes(filterId)
  );
}


export default offers;
