// ---------------------------------------------------------
// EVENT INQUIRY CONFIGURATION
// ---------------------------------------------------------

export const EVENT_INQUIRY_STATUSES = [
  "New",
  "Contacted",
  "In Discussion",
  "Closed",
  "Cancelled",
];

export const ACTIVE_INQUIRY_STATUSES = [
  "New",
  "Contacted",
  "In Discussion",
];

export const CLOSED_INQUIRY_STATUSES = [
  "Closed",
  "Cancelled",
];

export const INQUIRY_TRANSITIONS = {
  New: [
    "Contacted",
    "Cancelled",
    "Closed",
  ],

  Contacted: [
    "In Discussion",
    "Closed",
    "Cancelled",
  ],

  "In Discussion": [
    "Contacted",
    "Closed",
    "Cancelled",
  ],

  Closed: [],

  Cancelled: [],
};

// ---------------------------------------------------------
// INQUIRY OPERATIONS
// ---------------------------------------------------------

export const INQUIRY_ACTIONS = {
  Contacted: {
    label: "Mark as contacted",

    description:
      "Record that the guest has been contacted regarding their event.",
  },

  "In Discussion": {
    label: "Move to discussion",

    description:
      "Continue discussing event requirements, arrangements and pricing.",
  },

  Closed: {
    label: "Close enquiry",

    description:
      "Close the enquiry without further discussion.",
  },

  Cancelled: {
    label: "Cancel enquiry",

    description:
      "Record that the proposed event will not proceed through this enquiry.",
  },
};

// ---------------------------------------------------------
// SUGGESTED EVENT TYPES
// ---------------------------------------------------------

export const EVENT_TYPES = [
  "Wedding",
  "Engagement",
  "Anniversary",
  "Birthday celebration",
  "Private celebration",
  "Corporate event",
  "Conference",
  "Business meeting",
  "Product launch",
  "Gala dinner",
  "Outdoor gathering",
  "Other",
];