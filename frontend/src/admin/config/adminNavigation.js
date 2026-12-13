import {
  LayoutDashboard,
  CalendarDays,
  BedDouble,
  Users,
  Sparkles,
  Utensils,
  ConciergeBell,
  CalendarRange,
  Tag,
  Wallet,
  Mail,
  Settings,
} from "lucide-react";

export const adminNavigation = [
  // -------------------------------------------------------
  // WORKSPACE
  // -------------------------------------------------------

  {
    label: "Workspace",

    items: [
      {
        label: "Overview",
        path: "/admin",
        icon: LayoutDashboard,
      },

      {
        label: "Reservations",
        path: "/admin/reservations",
        icon: CalendarDays,
      },

      {
        label: "Rooms",
        path: "/admin/rooms",
        icon: BedDouble,
      },

      {
        label: "Guests",
        path: "/admin/guests",
        icon: Users,
      },

      {
        label: "Housekeeping",
        path: "/admin/housekeeping",
        icon: Sparkles,
      },
    ],
  },

  // -------------------------------------------------------
  // EXPERIENCES
  // -------------------------------------------------------

  {
    label: "Experiences",

    items: [
      {
        label: "Dining",
        path: "/admin/dining",
        icon: Utensils,
      },

      {
        label: "Hotel services",
        path: "/admin/services",
        icon: ConciergeBell,
      },

      {
        label: "Events",
        path: "/admin/events",
        icon: CalendarRange,
      },

      {
        label: "Offers",
        path: "/admin/offers",
        icon: Tag,
      },
    ],
  },

  // -------------------------------------------------------
  // MANAGEMENT
  // -------------------------------------------------------

  {
    label: "Management",

    items: [
      {
        label: "Finance",
        path: "/admin/finance",
        icon: Wallet,
      },

      {
        label: "Communications",
        path: "/admin/communications",
        icon: Mail,
      },

      {
        label: "Settings",
        path: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

export const adminWorkspaces =
  adminNavigation.flatMap(
    (group) => group.items
  );