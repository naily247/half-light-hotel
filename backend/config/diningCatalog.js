export const diningCatalog = [
  {
    name: "Ember Dining",
    slug: "ember-dining",

    category: "Multi-cuisine Restaurant",

    description:
      "Island favourites and international classics, thoughtfully brought together in our signature all-day restaurant.",

    openingTime: "06:30",
    closingTime: "22:30",

    reservationDuration: 90,

    displayOrder: 1,

    tableCapacities: [
      2, 2, 2, 2,
      4, 4, 4, 4,
      6, 6, 8, 12,
    ],
  },

  {
    name: "The Salt House",
    slug: "the-salt-house",

    category: "Oceanfront Seafood Restaurant",

    description:
      "Fresh seafood and Mediterranean-inspired flavours, enjoyed against an uninterrupted ocean horizon.",

    openingTime: "12:00",
    closingTime: "22:30",

    reservationDuration: 120,

    displayOrder: 2,

    tableCapacities: [
      2, 2, 2,
      4, 4, 4,
      6, 6,
    ],
  },

  {
    name: "Flame & Tide",
    slug: "flame-and-tide",

    category: "Live Grill & Barbecue",

    description:
      "Open-fire cooking, smoky flavours and generous sharing plates in a relaxed beachfront pavilion.",

    openingTime: "16:00",
    closingTime: "23:00",

    reservationDuration: 120,

    displayOrder: 3,

    tableCapacities: [
      2, 2,
      4, 4, 4,
      6, 8, 12,
    ],
  },

  {
    name: "The Afterglow Bar",
    slug: "afterglow-bar",

    category: "Bar & Lounge",

    description:
      "Signature drinks and considered small plates in sophisticated ocean-facing surroundings.",

    openingTime: "15:00",
    closingTime: "23:30",

    reservationDuration: 90,

    displayOrder: 4,

    tableCapacities: [
      2, 2, 2,
      4, 4, 6,
    ],
  },

  {
    name: "Drift Café",
    slug: "drift-cafe",

    category: "Café",

    description:
      "A relaxed coastal café for coffee, light bites and unhurried conversations.",

    openingTime: "07:00",
    closingTime: "20:00",

    reservationDuration: 60,

    displayOrder: 5,

    tableCapacities: [
      2, 2, 2, 2,
      4, 4,
    ],
  },

  {
    name: "A Table for You",
    slug: "a-table-for-you",

    category: "Private Dining",

    description:
      "Personalized private dining experiences for intimate celebrations and special moments.",

    openingTime: "12:00",
    closingTime: "23:00",

    reservationDuration: 180,

    displayOrder: 6,

    tableCapacities: [
      2, 6,
    ],
  },
];

export const facilityCatalog = [
  {
    name: "Infinity Pool",
    slug: "infinity-pool",

    category: "Recreation",

    description:
      "Ocean-facing swimming and relaxation.",

    acceptsRequests: false,
    displayOrder: 1,
  },

  {
    name: "Wellness Sanctuary",
    slug: "wellness-sanctuary",

    category: "Wellness",

    description:
      "A setting for restorative wellness experiences.",

    acceptsRequests: true,
    displayOrder: 2,
  },

  {
    name: "Beach Retreat",
    slug: "beach-retreat",

    category: "Recreation",

    description:
      "Relaxation and leisure along the coastline.",

    acceptsRequests: false,
    displayOrder: 3,
  },

  {
    name: "Fitness Studio",
    slug: "fitness-studio",

    category: "Fitness",

    description:
      "A dedicated space for exercise and fitness.",

    acceptsRequests: false,
    displayOrder: 4,
  },

  {
    name: "Playhouse",
    slug: "playhouse",

    category: "Recreation",

    description:
      "Indoor games and recreational experiences.",

    acceptsRequests: true,
    displayOrder: 5,
  },

  {
    name: "Little Tides",
    slug: "little-tides",

    category: "Family",

    description:
      "Family-friendly recreational experiences for younger guests.",

    acceptsRequests: true,
    displayOrder: 6,
  },

  {
    name: "Coastal Adventures",
    slug: "coastal-adventures",

    category: "Adventure",

    description:
      "Coastal activities and experiences arranged with the hotel.",

    acceptsRequests: true,
    displayOrder: 7,
  },
];