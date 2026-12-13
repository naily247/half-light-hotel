const commonAmenities = [
  "WiFi",
  "Air Conditioning",
  "Private Bathroom",
  "Safe",
  "Toiletries",
  "Housekeeping",
];

export const accommodationCatalog = [
  {
    legacySlug: "the-standard",

    name: "The Cove",
    slug: "the-cove",

    description:
      "An intimate coastal retreat with earthy textures, handcrafted details and quiet comforts.",

    capacity: 2,
    bedType: "King bed",
    roomSize: 32,

    view: "Partial coastal view",
    hasBalcony: false,

    pricePerNight: 24000,
    currency: "LKR",

    amenities: [
      ...commonAmenities,
      "Smart TV",
      "Reading Corner",
      "Writing Desk",
    ],

    featured: false,
    displayOrder: 1,
    isActive: true,

    inventory: [
      "101", "102", "103", "104",
      "105", "106", "107", "108",
      "109", "110", "201", "202",
    ],
  },

  {
    legacySlug: "the-corner",

    name: "The Horizon",
    slug: "the-horizon",

    description:
      "A light-filled retreat with expansive ocean views and a private balcony made for slow mornings.",

    capacity: 2,
    bedType: "King bed",
    roomSize: 42,

    view: "Direct ocean view",
    hasBalcony: true,

    pricePerNight: 31500,
    currency: "LKR",

    amenities: [
      ...commonAmenities,
      "Private Balcony",
      "Ocean-facing Lounge",
      "Premium Coffee Station",
    ],

    featured: true,
    displayOrder: 2,
    isActive: true,

    inventory: [
      "203", "204", "205", "206",
      "207", "208", "209", "210",
    ],
  },

  {
    legacySlug: "the-studio",

    name: "The Haven",
    slug: "the-haven",

    description:
      "Rich timber, generous living spaces and two private bedrooms for memorable family escapes.",

    capacity: 4,
    bedType: "King + twins",
    roomSize: 85,

    view: "Coastal view",
    hasBalcony: true,

    pricePerNight: 42000,
    currency: "LKR",

    amenities: [
      ...commonAmenities,
      "Two Bedrooms",
      "Private Living Lounge",
      "Dining & Kitchenette",
      "Spacious Balcony",
    ],

    featured: true,
    displayOrder: 3,
    isActive: true,

    inventory: [
      "301", "302", "303",
      "304", "305", "306",
    ],
  },

  {
    legacySlug: "half-light-suite",

    name: "The Half Light Suite",
    slug: "half-light-suite",

    description:
      "An exclusive granite and glass residence with a panoramic terrace and private plunge pool.",

    capacity: 2,
    bedType: "Super king",
    roomSize: 145,

    view: "Panoramic ocean view",
    hasBalcony: false,

    pricePerNight: 58000,
    currency: "LKR",

    amenities: [
      ...commonAmenities,
      "Private Infinity Plunge Pool",
      "Panoramic Terrace",
      "Private Bar & Lounge",
      "Spa-style Bathroom",
    ],

    featured: true,
    displayOrder: 4,
    isActive: true,

    inventory: [
      "307", "308",
    ],
  },
];

export default accommodationCatalog;