export const ADMIN_ENDPOINTS = {
  // -------------------------------------------------------
  // AUTHENTICATION
  // -------------------------------------------------------

  auth: {
    login: "/auth/login",
    profile: "/auth/profile",
    logout: "/auth/logout",
    changePassword: "/auth/change-password",
  },

  // -------------------------------------------------------
  // ACCOMMODATION
  // -------------------------------------------------------

  bookings: "/bookings",

  bookingSummary: "/bookings/summary",

  rooms: "/rooms",

  roomTypes: "/rooms/types/admin",

  roomSummary: "/rooms/summary",

  // -------------------------------------------------------
  // GUEST MANAGEMENT
  // -------------------------------------------------------

  guests: "/guests",

  guestSummary: "/guests/summary",

  // -------------------------------------------------------
  // HOUSEKEEPING
  // -------------------------------------------------------

  housekeeping: "/housekeeping",

  housekeepingSummary: "/housekeeping/summary",

  // -------------------------------------------------------
  // DINING
  // -------------------------------------------------------

  diningReservations: "/dining/reservations",

  diningSummary: "/dining/reservations/summary",

  diningVenues: "/dining/venues",

  adminDiningVenues: "/dining/venues/admin",

  menu: "/dining/menu",

  adminMenu: "/dining/menu/admin",

  // -------------------------------------------------------
  // FACILITIES AND HOTEL SERVICES
  // -------------------------------------------------------

  facilities: "/facilities",

  adminFacilities: "/facilities/admin",

  serviceRequests: "/services/requests",

  serviceSummary: "/services/requests/summary",

  // -------------------------------------------------------
  // EVENTS
  // -------------------------------------------------------

  eventSpaces: "/events/spaces",

  adminEventSpaces: "/events/spaces/admin",

  eventInquiries: "/events/inquiries",

  eventQuotations: "/events/quotations",

  eventBookings: "/events/bookings",

  eventSummary: "/events/bookings/summary",

  // -------------------------------------------------------
  // PROMOTIONS
  // -------------------------------------------------------

  offers: "/offers",

  adminOffers: "/offers/admin",

  // -------------------------------------------------------
  // FINANCE
  // -------------------------------------------------------

  invoices: "/billing/invoices",

  transactions: "/billing/transactions",

  billingSummary: "/billing/summary",

  // -------------------------------------------------------
  // COMMUNICATIONS
  // -------------------------------------------------------

  contact: "/contact",

  contactSummary: "/contact/summary",

  notifications: "/notifications",

  notificationSummary: "/notifications/summary",
};