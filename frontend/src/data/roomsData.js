import coveImage from "../assets/images/rooms/the-cove.png";
import horizonImage from "../assets/images/rooms/the-horizon.png";
import havenImage from "../assets/images/rooms/the-haven.png";
import suiteImage from "../assets/images/rooms/half-light-signature-suite.png";

/* =========================================================
   HALF LIGHT — ACCOMMODATION COLLECTION

   Shared data for:
   - Homepage RoomShowcase
   - Rooms & Suites overview
   - Individual room details

   Room specifications represent the current hotel concept.
   Rates and availability will be supplied by the backend.
   ========================================================= */

export const rooms = [
  {
    id: "the-cove",
    number: "01",

    name: "The Cove",
    shortName: "Cove",
    category: "Deluxe Room",

    headline: "A little closer to calm.",

    description:
      "An intimate coastal retreat with earthy textures, handcrafted details and quiet comforts.",

    longDescription:
      "Warm terracotta tones, natural timber and thoughtful details create a welcoming retreat for slower mornings and restful evenings. The Cove brings together everyday comfort and the relaxed character of life along the coast.",

    guests: "2 guests",
    capacity: 2,

    size: "32 m²",
    area: 32,

    bed: "King bed",
    view: "Partial coastal view",

    features: [
      "Air conditioning",
      "Smart TV",
      "Reading corner",
      "Writing desk",
    ],

    signatureFeatures: [
      "Intimate coastal retreat",
      "King-size bedding",
      "Dedicated reading corner",
    ],

    image: coveImage,

    alt:
      "The Cove deluxe room with terracotta textiles, king bed, timber furniture and partial coastal views",
  },

  {
    id: "the-horizon",
    number: "02",

    name: "The Horizon",
    shortName: "Horizon",
    category: "Ocean View Room",

    headline: "Wake up to the water.",

    description:
      "A light-filled retreat with expansive ocean views and a private balcony made for slow mornings.",

    longDescription:
      "Ocean-inspired blues, soft ivory tones and open views bring the coastline into your everyday stay. Enjoy a quiet morning on your private balcony or settle into the ocean-facing lounge as the day gives way to evening.",

    guests: "2 guests",
    capacity: 2,

    size: "42 m²",
    area: 42,

    bed: "King bed",
    view: "Direct ocean view",

    features: [
      "Private balcony",
      "Ocean-facing lounge",
      "Air conditioning",
      "Premium coffee station",
    ],

    signatureFeatures: [
      "Direct ocean views",
      "Private furnished balcony",
      "Ocean-facing lounge",
    ],

    image: horizonImage,

    alt:
      "The Horizon ocean view room with blue and ivory interiors and a private furnished balcony overlooking the ocean",
  },

  {
    id: "the-haven",
    number: "03",

    name: "The Haven",
    shortName: "Haven",
    category: "Premium Family Suite",

    headline: "More room for togetherness.",

    description:
      "Rich timber, generous living spaces and two private bedrooms for memorable family escapes.",

    longDescription:
      "Designed around the pleasure of spending time together, The Haven balances shared living spaces with the privacy of two bedrooms. Rich timber, soft whites and burgundy accents create a distinctive setting for an unhurried family escape.",

    guests: "4 guests",
    capacity: 4,

    size: "85 m²",
    area: 85,

    bed: "King + twins",
    view: "Coastal view",

    features: [
      "Two bedrooms",
      "Private living lounge",
      "Dining & kitchenette",
      "Spacious balcony",
      "Air conditioning",
    ],

    signatureFeatures: [
      "Two private bedrooms",
      "Separate living and dining spaces",
      "Family accommodation",
    ],

    image: havenImage,

    alt:
      "The Haven family suite with timber architecture, white seating, burgundy accents and a coastal balcony",
  },

  {
    id: "half-light-suite",
    number: "04",

    name: "The Half Light Suite",
    shortName: "Signature",
    category: "Signature Coastal Suite",

    headline: "The coast, entirely yours.",

    description:
      "An exclusive granite and glass residence with a panoramic terrace and private plunge pool.",

    longDescription:
      "Dark granite, expansive glazing and a refined architectural language distinguish our signature coastal residence. Generous living spaces open towards a panoramic terrace, creating a private setting for experiencing the coastline from first light to afterglow.",

    guests: "2 guests",
    capacity: 2,

    size: "145 m²",
    area: 145,

    bed: "Super king",
    view: "Panoramic ocean view",

    features: [
      "Private infinity plunge pool",
      "Panoramic terrace",
      "Private bar & lounge",
      "Spa-style bathroom",
      "Air conditioning",
    ],

    signatureFeatures: [
      "Private infinity plunge pool",
      "Panoramic oceanfront terrace",
      "Private bar and lounge",
    ],

    image: suiteImage,

    alt:
      "The Half Light signature suite with granite, glass architecture, private terrace and ocean-facing infinity plunge pool",
  },
];

export function getRoomById(roomId) {
  return rooms.find(
    (room) => room.id === roomId
  );
}