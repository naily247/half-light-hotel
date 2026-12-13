export const SERVICE_TYPES = [
  "Facility",
  "Room Service",
  "Transport",
  "Concierge",
  "Housekeeping",
  "Special Assistance",
  "Other",
];

export const SERVICE_PRIORITIES = [
  "Low",
  "Normal",
  "High",
  "Urgent",
];

export const ACTIVE_SERVICE_STATUSES = [
  "Pending",
  "Accepted",
  "In Progress",
];

export const CLOSED_SERVICE_STATUSES = [
  "Completed",
  "Cancelled",
  "Rejected",
];

export const SERVICE_TRANSITIONS = {
  Pending: [
    "Accepted",
    "Cancelled",
    "Rejected",
  ],

  Accepted: [
    "In Progress",
    "Completed",
    "Cancelled",
  ],

  "In Progress": [
    "Completed",
    "Cancelled",
  ],

  Completed: [],
  Cancelled: [],
  Rejected: [],
};

export const SERVICE_ACTIONS = {
  Accepted: {
    label: "Accept request",
    description:
      "Accept responsibility for arranging this guest service.",
  },

  "In Progress": {
    label: "Start service",
    description:
      "Indicate that fulfillment is currently underway.",
  },

  Completed: {
    label: "Complete service",
    description:
      "Confirm that the requested service has been fulfilled.",
  },

  Cancelled: {
    label: "Cancel request",
    description:
      "Close the request without further fulfillment.",
  },

  Rejected: {
    label: "Reject request",
    description:
      "Indicate that the hotel cannot accommodate this request.",
  },
};

export const FACILITY_CATEGORIES = [
  "Wellness",
  "Recreation",
  "Fitness",
  "Family",
  "Adventure",
  "Other",
];