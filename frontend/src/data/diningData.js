
/* =========================================================
   HALF LIGHT — DINING COLLECTION
   Shared accommodation-independent dining data
   ========================================================= */


/* =========================================================
   SHARED CULINARY COLLECTION
   ========================================================= */

import { cuisineHighlights } from "./cuisinesData.js";


/* =========================================================
   VENUE PHOTOGRAPHY
   ========================================================= */

import emberVenue from "../assets/images/dining/venues/ember-dining.png";
import saltHouseVenue from "../assets/images/dining/venues/the-salt-house.png";
import flameVenue from "../assets/images/dining/venues/flame-and-tide.png";
import afterglowVenue from "../assets/images/dining/venues/afterglow-bar.png";
import driftVenue from "../assets/images/dining/venues/drift-cafe.png";
import privateVenue from "../assets/images/dining/venues/a-table-for-you.png";


/* =========================================================
   CULINARY PHOTOGRAPHY
   ========================================================= */

import emberFood from "../assets/images/dining/culinary/ember-culinary.png";
import saltHouseFood from "../assets/images/dining/culinary/salt-house-culinary.png";
import flameFood from "../assets/images/dining/culinary/flame-and-tide-culinary.png";
import afterglowFood from "../assets/images/dining/culinary/afterglow-bar-culinary.png";
import driftFood from "../assets/images/dining/culinary/drift-cafe-culinary.png";
import privateFood from "../assets/images/dining/culinary/a-table-for-you-culinary.png";


/* =========================================================
   DINING EXPERIENCES
   ========================================================= */

export const diningExperiences = [

  /* =======================================================
     01 — EMBER DINING
     ======================================================= */

  {
    id: "ember-dining",
    number: "01",

    name: "Ember Dining",
    shortName: "Ember",

    category: "Signature multi-cuisine dining",

    headline: "A world of flavours, one table.",

    description:
      "Island favourites and international classics, thoughtfully brought together in our signature all-day restaurant.",

    longDescription:
      "At the heart of the Half Light dining experience, Ember brings together the warmth of Sri Lankan hospitality and flavours from around the world. Discover familiar favourites, explore something different and enjoy the pleasure of a generous table.",

    setting: "Signature restaurant",
    experience: "Multi-cuisine dining",

    /*
       Derived from the centralized cuisine collection.
       Automatically includes all ten culinary traditions.
    */

    highlights: cuisineHighlights,

    venue: emberVenue,
    culinary: emberFood,

    venueAlt:
      "Ember Dining restaurant interior with refined seating and buffet stations",

    culinaryAlt:
      "A curated selection of Sri Lankan, Indian, Chinese, Italian and Continental dishes",
  },


  /* =======================================================
     02 — THE SALT HOUSE
     ======================================================= */

  {
    id: "the-salt-house",
    number: "02",

    name: "The Salt House",
    shortName: "Salt House",

    category: "Oceanfront seafood restaurant",

    headline: "From the ocean to your table.",

    description:
      "Fresh seafood and Mediterranean-inspired flavours, enjoyed against an uninterrupted ocean horizon.",

    longDescription:
      "An open coastal setting where the ocean becomes part of the dining experience. Seafood specialities and Mediterranean-inspired preparations complement the natural character of the surroundings.",

    setting: "Oceanfront restaurant",
    experience: "Seafood dining",

    highlights: [
      "Coastal seafood",
      "Grilled fish and shellfish",
      "Mediterranean-inspired flavours",
    ],

    venue: saltHouseVenue,
    culinary: saltHouseFood,

    venueAlt:
      "Open-sided oceanfront seafood restaurant with marine-blue seating",

    culinaryAlt:
      "A refined selection of grilled lobster, prawns, fish and coastal seafood specialities",
  },


  /* =======================================================
     03 — FLAME & TIDE
     ======================================================= */

  {
    id: "flame-and-tide",
    number: "03",

    name: "Flame & Tide",
    shortName: "Flame & Tide",

    category: "Live grill and barbecue",

    headline: "Good company. Open flames.",

    description:
      "Open-fire cooking, smoky flavours and generous sharing plates in a relaxed beachfront pavilion.",

    longDescription:
      "A more relaxed expression of coastal dining. Flame & Tide celebrates the character of open-fire cooking, with grilled favourites and sharing-style dishes in a setting made for conversation.",

    setting: "Beachfront pavilion",
    experience: "Live grill & barbecue",

    highlights: [
      "Charcoal-grilled favourites",
      "Barbecue specialities",
      "Sharing plates",
    ],

    venue: flameVenue,
    culinary: flameFood,

    venueAlt:
      "Contemporary beachfront barbecue and live-grill dining pavilion",

    culinaryAlt:
      "Charcoal-grilled steak, barbecue chicken, skewers and roasted vegetables",
  },


  /* =======================================================
     04 — THE AFTERGLOW BAR
     ======================================================= */

  {
    id: "afterglow-bar",
    number: "04",

    name: "The Afterglow Bar",
    shortName: "Afterglow",

    category: "Seaside bar and lounge",

    headline: "When the evening finds its rhythm.",

    description:
      "Signature drinks, premium spirits and considered small plates in sophisticated ocean-facing surroundings.",

    longDescription:
      "As daylight gives way to evening, discover a different rhythm of hospitality. A refined lounge atmosphere, thoughtfully prepared beverages and small plates create a setting for lingering conversations.",

    setting: "Ocean-facing lounge",
    experience: "Drinks & small plates",

    highlights: [
      "Signature cocktails",
      "Alcohol-free creations",
      "Gourmet small plates",
    ],

    venue: afterglowVenue,
    culinary: afterglowFood,

    venueAlt:
      "The Afterglow Bar with marble counters, high-top cocktail tables and lounge seating",

    culinaryAlt:
      "Cocktails, mocktails, premium spirits and gourmet bar snacks",
  },


  /* =======================================================
     05 — DRIFT CAFÉ
     ======================================================= */

  {
    id: "drift-cafe",
    number: "05",

    name: "Drift Café",
    shortName: "Drift",

    category: "Boutique poolside café",

    headline: "A little something in between.",

    description:
      "Speciality coffee, refreshing beverages, freshly prepared light bites and a little sweet indulgence.",

    longDescription:
      "Take a moment between swims, discoveries and conversations. Drift Café brings together speciality coffee, refreshing drinks and light café favourites in an informal poolside setting.",

    setting: "Poolside café",
    experience: "Coffee & casual dining",

    highlights: [
      "Speciality coffee",
      "Pastries and desserts",
      "Fresh light bites",
    ],

    venue: driftVenue,
    culinary: driftFood,

    venueAlt:
      "Drift Café interior with berry-coloured seating and a teal coffee counter",

    culinaryAlt:
      "Coffee, smoothies, pastries, desserts, sandwiches and fresh salads",
  },


  /* =======================================================
     06 — A TABLE FOR YOU
     ======================================================= */

  {
    id: "a-table-for-you",
    number: "06",

    name: "A Table for You",
    shortName: "Private dining",

    category: "Private coastal dining",

    headline: "Some moments deserve their own table.",

    description:
      "Personalised menus and intimate beachfront settings, thoughtfully arranged for your most meaningful moments.",

    longDescription:
      "For celebrations, meaningful milestones or simply time spent together, A Table for You offers a more personal expression of the Half Light dining experience. Intimate coastal surroundings provide the setting for a thoughtfully arranged occasion.",

    setting: "Private beachfront setting",
    experience: "Personalised dining",

    highlights: [
      "Intimate dining settings",
      "Personalised menu concepts",
      "Special occasions",
    ],

    venue: privateVenue,
    culinary: privateFood,

    venueAlt:
      "Individually arranged private dining cabanas along a moonlit beach",

    culinaryAlt:
      "An elegant multi-course fine-dining selection featuring seafood, steak and desserts",
  },

];


/* =========================================================
   DINING PAGE CHAPTERS
   ========================================================= */

export const diningChapters = [

  {
    id: "signature-dining",
    number: "01",

    title: "Our signature table",
    accent: "A world of flavours.",

    description:
      `${cuisineHighlights.length === 10 ? "Ten" : cuisineHighlights.length} culinary traditions brought together in one distinctive setting.`,

    layout: "featured",

    venues: [
      "ember-dining",
    ],
  },

  {
    id: "coastal-dining",
    number: "02",

    title: "By the water",
    accent: "Naturally coastal.",

    description:
      "Ocean-inspired flavours, open-fire cooking and life beside the sea.",

    layout: "paired",

    venues: [
      "the-salt-house",
      "flame-and-tide",
    ],
  },

  {
    id: "casual-dining",
    number: "03",

    title: "Between moments",
    accent: "Find your rhythm.",

    description:
      "From your first coffee to conversations that linger into the evening.",

    layout: "alternating",

    venues: [
      "drift-cafe",
      "afterglow-bar",
    ],
  },

  {
    id: "private-dining",
    number: "04",

    title: "Something personal",
    accent: "Just for you.",

    description:
      "A more intimate expression of coastal hospitality.",

    layout: "private",

    venues: [
      "a-table-for-you",
    ],
  },

];


/* =========================================================
   DINING COLLECTION HELPERS
   ========================================================= */

export function getDiningExperience(id) {
  return diningExperiences.find(
    (experience) => experience.id === id
  );
}
