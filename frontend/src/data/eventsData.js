
/* =========================================================
   HALF LIGHT — THE ART OF GATHERING
   Shared event experience collection
   ========================================================= */

import weddingsImage from "../assets/images/events/weddings-by-the-sea.png";
import ballroomImage from "../assets/images/events/grand-ballroom.png";
import celebrationsImage from "../assets/images/events/private-celebrations.png";
import corporateImage from "../assets/images/events/corporate-events.png";
import openAirImage from "../assets/images/events/open-air-gatherings.png";


export const eventExperiences = [
  {
    id: "weddings-by-the-sea",
    number: "01",

    name: "Weddings by the Sea",
    shortName: "Weddings",

    category: "Destination weddings",

    tagline:
      "Begin forever beside the ocean.",

    description:
      "An extraordinary oceanfront setting for the beginning of your forever.",

    longDescription:
      "Exchange your promises against the ocean horizon, surrounded by the people who matter most. A contemporary glass pavilion brings the beauty of the coastline into a setting designed for intimate and meaningful celebrations.",

    setting: "Oceanfront glass pavilion",
    atmosphere: "Romantic & architectural",

    occasions: [
      "Wedding ceremonies",
      "Wedding receptions",
      "Engagement celebrations",
      "Vow renewals",
    ],

    arrangements: [
      "Ceremony aisle",
      "Reception dining",
      "Intimate celebrations",
    ],

    highlights: [
      "Panoramic ocean backdrop",
      "Elegant glass architecture",
      "Sculptural crystal chandeliers",
    ],

    image: weddingsImage,

    alt:
      "Oceanfront glass wedding pavilion with a sapphire aisle, colourful floral arrangements and crystal chandeliers",

    position: "50% 50%",

    palette: {
      light: {
        background: "#E8E9E8",
        surface: "#F5F4EF",
        text: "#263D4E",
        muted: "#5F7079",
        accent: "#496B88",
      },

      dark: {
        background: "#192D3C",
        surface: "#223B4D",
        text: "#F7EFE2",
        muted: "#BFCBD3",
        accent: "#D5B985",
      },
    },
  },

  {
    id: "grand-ballroom",
    number: "02",

    name: "The Grand Ballroom",
    shortName: "Ballroom",

    category: "Grand occasions",

    tagline:
      "Extraordinary occasions deserve extraordinary settings.",

    description:
      "An elegant architectural setting for grand receptions, gala evenings and unforgettable celebrations.",

    longDescription:
      "Refined architectural details, petrol teal seating and sculptural lighting create an elegant backdrop for occasions with a sense of grandeur. A polished central dance floor brings guests together at the heart of the celebration.",

    setting: "Indoor ballroom",
    atmosphere: "Grand & sophisticated",

    occasions: [
      "Grand receptions",
      "Gala evenings",
      "Formal banquets",
      "Award ceremonies",
    ],

    arrangements: [
      "Banquet dining",
      "Reception seating",
      "Dance-floor arrangement",
    ],

    highlights: [
      "Sculptural crystal lighting",
      "Refined banquet interiors",
      "Central dance floor",
    ],

    image: ballroomImage,

    alt:
      "Grand ballroom with petrol teal seating, sculptural crystal chandeliers, banquet tables and a polished dance floor",

    position: "50% 50%",

    palette: {
      light: {
        background: "#E1EAE5",
        surface: "#EFF4EE",
        text: "#23433F",
        muted: "#566E66",
        accent: "#486F65",
      },

      dark: {
        background: "#183331",
        surface: "#244541",
        text: "#F4EDDD",
        muted: "#BBD0C3",
        accent: "#E0C08B",
      },
    },
  },

  {
    id: "private-celebrations",
    number: "03",

    name: "Private Celebrations",
    shortName: "Private",

    category: "Personal milestones",

    tagline:
      "Make the moment entirely yours.",

    description:
      "A sophisticated coastal setting for personal milestones and moments worth sharing.",

    longDescription:
      "Some occasions call for something more personal. An intimate oceanfront terrace, expressive raspberry tones and thoughtfully arranged surroundings create a memorable setting for celebrations shared with your closest people.",

    setting: "Oceanfront celebration terrace",
    atmosphere: "Intimate & expressive",

    occasions: [
      "Birthday celebrations",
      "Anniversaries",
      "Family gatherings",
      "Private dinners",
    ],

    arrangements: [
      "Intimate group dining",
      "Relaxed reception",
      "Personal celebration setting",
    ],

    highlights: [
      "Open-sided coastal architecture",
      "Distinctive raspberry interiors",
      "Intimate ocean-facing setting",
    ],

    image: celebrationsImage,

    alt:
      "Open-sided oceanfront celebration terrace with raspberry seating and elegant evening arrangements",

    position: "50% 50%",

    palette: {
      light: {
        background: "#EFE3E5",
        surface: "#F8EFF0",
        text: "#51343D",
        muted: "#785F68",
        accent: "#925466",
      },

      dark: {
        background: "#35242D",
        surface: "#47313C",
        text: "#F8EDE6",
        muted: "#D5BBC6",
        accent: "#E3B4AE",
      },
    },
  },

  {
    id: "corporate-events",
    number: "04",

    name: "Corporate & Business",
    shortName: "Corporate",

    category: "Professional gatherings",

    tagline:
      "Bring meaningful ideas together.",

    description:
      "Considered surroundings for professional gatherings, productive conversations and new perspectives.",

    longDescription:
      "Step away from the everyday working environment and bring your team together in a considered coastal setting. Contemporary auditorium-style architecture creates a focused atmosphere for presentations, discussions and professional gatherings.",

    setting: "Contemporary conference auditorium",
    atmosphere: "Focused & refined",

    occasions: [
      "Conferences",
      "Business presentations",
      "Professional gatherings",
      "Corporate retreats",
    ],

    arrangements: [
      "Auditorium seating",
      "Presentation-led events",
      "Professional discussions",
    ],

    highlights: [
      "Tiered auditorium seating",
      "Cognac-toned interiors",
      "Dedicated presentation setting",
    ],

    image: corporateImage,

    alt:
      "Contemporary corporate conference auditorium with tiered cognac leather seating and presentation facilities",

    position: "50% 50%",

    palette: {
      light: {
        background: "#EBE3D8",
        surface: "#F6EFE5",
        text: "#49392D",
        muted: "#796A5D",
        accent: "#89633D",
      },

      dark: {
        background: "#302820",
        surface: "#42372B",
        text: "#F7EDDD",
        muted: "#D0C0AC",
        accent: "#D9B681",
      },
    },
  },

  {
    id: "open-air-gatherings",
    number: "05",

    name: "Open-Air Gatherings",
    shortName: "Open-Air",

    category: "Celebrations under the sky",

    tagline:
      "Come together beneath the stars.",

    description:
      "An open beachfront setting for memorable evenings, meaningful connections and celebrations by the sea.",

    longDescription:
      "As the sun disappears beyond the ocean, the beach becomes a different kind of gathering place. Warm lighting, open skies and the natural rhythm of the coast create an atmospheric setting for relaxed celebrations and shared evenings.",

    setting: "Open beachfront event space",
    atmosphere: "Atmospheric & relaxed",

    occasions: [
      "Beachfront celebrations",
      "Social gatherings",
      "Outdoor receptions",
      "Evening entertainment",
    ],

    arrangements: [
      "Cocktail-style gathering",
      "Relaxed lounge seating",
      "Performance-led occasion",
    ],

    highlights: [
      "Open coastal surroundings",
      "Warm ambient lighting",
      "Beachfront performance setting",
    ],

    image: openAirImage,

    alt:
      "Moonlit sandy beachfront event venue with fire pits, cocktail tables, curved seating and an illuminated performance stage",

    position: "50% 50%",

    palette: {
      light: {
        background: "#E1E8EC",
        surface: "#EFF3F4",
        text: "#284553",
        muted: "#5A717D",
        accent: "#4F778B",
      },

      dark: {
        background: "#192B38",
        surface: "#243C4B",
        text: "#F6EEE0",
        muted: "#B9CBD5",
        accent: "#E3BF89",
      },
    },
  },
];


/* =========================================================
   EVENT PAGE CONTENT
   ========================================================= */

export const eventCollection = {
  title: "The Art of Gathering",

  eyebrow: "Gatherings & Events",

  description:
    "From intimate celebrations to extraordinary occasions, discover coastal settings that bring people together and make every moment feel entirely your own.",

  total: eventExperiences.length,
};


/* =========================================================
   EVENT ENQUIRY OPTIONS
   ========================================================= */

export const eventOccasions = [
  "Wedding or reception",
  "Engagement celebration",
  "Birthday or anniversary",
  "Family gathering",
  "Corporate gathering",
  "Conference or business event",
  "Gala or formal banquet",
  "Outdoor celebration",
  "Other occasion",
];


export const eventSettings = [
  "Indoor",
  "Outdoor",
  "Oceanfront",
  "Open to suggestions",
];


/* =========================================================
   COLLECTION HELPERS
   ========================================================= */

export function getEventExperience(id) {
  return eventExperiences.find(
    (experience) => experience.id === id
  );
}


export default eventExperiences;
