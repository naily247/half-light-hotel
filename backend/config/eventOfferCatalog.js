export const eventSpaceCatalog = [
  {
    name: "Weddings by the Sea",
    slug: "weddings-by-the-sea",

    description:
      "An extraordinary oceanfront setting for the beginning of your forever.",

    shortDescription:
      "Oceanfront wedding pavilion",

    capacity: 120,

    location:
      "Oceanfront glass pavilion",

    amenities: [
      "Panoramic ocean backdrop",
      "Elegant glass architecture",
      "Sculptural crystal chandeliers",
    ],

    eventTypes: [
      "Wedding ceremonies",
      "Wedding receptions",
      "Engagement celebrations",
      "Vow renewals",
    ],

    isFeatured: true,
    displayOrder: 1,
  },

  {
    name: "The Grand Ballroom",
    slug: "grand-ballroom",

    description:
      "An elegant architectural setting for grand receptions, gala evenings and unforgettable celebrations.",

    shortDescription:
      "Grand indoor celebrations",

    capacity: 250,
    location: "Indoor ballroom",

    amenities: [
      "Sculptural crystal lighting",
      "Refined banquet interiors",
      "Central dance floor",
    ],

    eventTypes: [
      "Grand receptions",
      "Gala evenings",
      "Formal banquets",
      "Award ceremonies",
    ],

    isFeatured: true,
    displayOrder: 2,
  },

  {
    name: "Private Celebrations",
    slug: "private-celebrations",

    description:
      "A sophisticated coastal setting for personal milestones and moments worth sharing.",

    shortDescription:
      "Intimate oceanfront celebrations",

    capacity: 40,

    location:
      "Oceanfront celebration terrace",

    amenities: [
      "Open-sided coastal architecture",
      "Distinctive raspberry interiors",
      "Intimate ocean-facing setting",
    ],

    eventTypes: [
      "Birthday celebrations",
      "Anniversaries",
      "Family gatherings",
      "Private dinners",
    ],

    isFeatured: false,
    displayOrder: 3,
  },

  {
    name: "Corporate & Business",
    slug: "corporate-events",

    description:
      "Considered surroundings for professional gatherings, productive conversations and new perspectives.",

    shortDescription:
      "Professional coastal gatherings",

    capacity: 100,

    location:
      "Contemporary conference auditorium",

    amenities: [
      "Tiered auditorium seating",
      "Cognac-toned interiors",
      "Dedicated presentation setting",
    ],

    eventTypes: [
      "Conferences",
      "Business presentations",
      "Professional gatherings",
      "Corporate retreats",
    ],

    isFeatured: false,
    displayOrder: 4,
  },

  {
    name: "Open-Air Gatherings",
    slug: "open-air-gatherings",

    description:
      "An open beachfront setting for memorable evenings, meaningful connections and celebrations by the sea.",

    shortDescription:
      "Beachfront celebrations",

    capacity: 150,

    location:
      "Open beachfront event space",

    amenities: [
      "Open coastal surroundings",
      "Warm ambient lighting",
      "Beachfront performance setting",
    ],

    eventTypes: [
      "Beachfront celebrations",
      "Social gatherings",
      "Outdoor receptions",
      "Evening entertainment",
    ],

    isFeatured: false,
    displayOrder: 5,
  },
];

export const offerCatalog = [
  {
    slug: "day-passes",
    name: "A Day by the Sea",
    category: "Day Passes",

    description:
      "Leave the everyday behind and discover a slower rhythm beside the ocean.",

    filters: ["day"],
    priceUnit: "per guest",
    displayOrder: 1,
  },

  {
    slug: "romantic-escapes",
    name: "Just the Two of You",
    category: "Romantic Escapes",

    description:
      "An intimate escape designed around shared moments, special occasions and time together.",

    filters: ["couples", "stay"],
    priceUnit: "per couple",
    displayOrder: 2,
  },

  {
    slug: "family-getaways",
    name: "Better Together",
    category: "Family Getaways",

    description:
      "A family-oriented getaway shaped around spending time together, recreation and comfortable hospitality.",

    filters: ["family", "stay"],
    priceUnit: "per family",
    displayOrder: 3,
  },

  {
    slug: "weekend-retreats",
    name: "The Long Weekend",
    category: "Weekend Retreats",

    description:
      "A short accommodation-focused escape for guests seeking a refreshing change of scenery.",

    filters: ["stay"],
    priceUnit: "per stay",
    displayOrder: 4,
  },

  {
    slug: "seasonal-offers",
    name: "A Season Worth Staying For",
    category: "Seasonal Offers",

    description:
      "Occasion-led hospitality concepts that can be developed into limited-period offers and festive experiences.",

    filters: ["seasonal"],
    priceUnit: "per package",
    displayOrder: 5,
  },

  {
    slug: "special-packages",
    name: "Something a Little More",
    category: "Special Packages",

    description:
      "A curated package concept that can combine accommodation, relaxation, dining and selected guest experiences.",

    filters: ["wellness", "stay"],
    priceUnit: "per package",
    displayOrder: 6,
  },
];