
/* =========================================================
   HALF LIGHT — COASTAL NAVIGATION ASSETS
   ========================================================= */

/* Our Hotel */

import hotelImage from "../assets/images/about/the-arrival.png";
import lobbyImage from "../assets/images/about/architecture-reception.png";

/* Rooms & Suites */

import standardImage from "../assets/images/rooms/the-cove.png";
import cornerImage from "../assets/images/rooms/the-horizon.png";
import studioImage from "../assets/images/rooms/the-haven.png";
import suiteImage from "../assets/images/rooms/half-light-signature-suite.png";

/* Dining */

import diningImage from "../assets/images/dining/venues/ember-dining.png";

import saltHouseImage from "../assets/images/dining/venues/the-salt-house.png";

import grillImage from "../assets/images/dining/venues/flame-and-tide.png";

import loungeImage from "../assets/images/dining/venues/afterglow-bar.png";

import cafeImage from "../assets/images/dining/venues/drift-cafe.png";

import privateDiningImage from "../assets/images/dining/venues/a-table-for-you.png";

import culinaryImage from "../assets/images/dining/culinary/ember-culinary.png";

/* Facilities & Experiences */

import poolImage from "../assets/images/facilities/infinity-pool.png";

import spaImage from "../assets/images/facilities/wellness-sanctuary.png";

import beachImage from "../assets/images/facilities/beach-retreat.png";

import fitnessImage from "../assets/images/facilities/fitness-studio.png";

import adventureImage from "../assets/images/facilities/coastal-adventures.png";

import playhouseImage from "../assets/images/facilities/playhouse.png";

import littleTidesImage from "../assets/images/facilities/little-tides.png";

/* Gatherings & Events */

import meetingImage from "../assets/images/events/corporate-events.png";

import eventImage from "../assets/images/events/private-celebrations.png";

import weddingImage from "../assets/images/events/weddings-by-the-sea.png";

import ballroomImage from "../assets/images/events/grand-ballroom.png";

import outdoorEventImage from "../assets/images/events/open-air-gatherings.png";

/* Offers */

import offersImage from "../assets/images/offers/offers-brand-identity.png";

import dayPassOfferImage from "../assets/images/offers/day-pass.png";

import romanticOfferImage from "../assets/images/offers/romantic-escape.png";

import familyOfferImage from "../assets/images/offers/family-getaway.png";

import weekendOfferImage from "../assets/images/offers/weekend-retreat.png";

import seasonalOfferImage from "../assets/images/offers/seasonal-offer.png";

import specialOfferImage from "../assets/images/offers/special-package.png";


/* =========================================================
   HALF LIGHT — NAVIGATION ARCHITECTURE

   Valid `to` values represent implemented destinations.

   `to: null` represents a future page or service.

   Photography uses the approved coastal collection.
   ========================================================= */


export const navigation = [
  {
    id: "hotel",
    number: "01",
    label: "Our Hotel",
    eyebrow: "The Half Light story",
    title: "Get to know",
    accent: "us.",
    description:
      "Discover a different rhythm of hospitality, shaped by the coast.",
    image: hotelImage,
    imageCaption: "The Half Light experience",

    groups: [
      {
        title: "Discover",
        items: [
          {
            label: "Our Story",
            to: "/about",
            image: lobbyImage,
          },
          {
            label: "Discover Half Light",
            to: "/#welcome",
            image: hotelImage,
          },
          {
            label: "Gallery",
            to: null,
            image: lobbyImage,
          },
        ],
      },
      {
        title: "Guest Information",
        items: [
          {
            label: "Location & Directions",
            to: "/location",
            image: hotelImage,
          },
          {
            label: "Contact Us",
            to: "/contact",
            image: lobbyImage,
          },
          {
            label: "Frequently Asked Questions",
            to: null,
          },
        ],
      },
    ],
  },

  {
    id: "stay",
    number: "02",

    label: "Stay",

    eyebrow: "Rooms & Suites",

    title: "Your own",
    accent: "coastal retreat.",

    description:
      "Four distinctive retreats for quiet mornings, slow evenings and everything in between.",

    image: suiteImage,

    imageCaption: "Find your kind of stay",

    groups: [
      {
        title: "Rooms",

        subtitle: "Intimate coastal retreats",

        items: [
          {
            label: "The Cove",
            to: "/rooms/the-cove",
            image: standardImage,
          },
          {
            label: "The Horizon",
            to: "/rooms/the-horizon",
            image: cornerImage,
          },
        ],
      },

      {
        title: "Suites",

        subtitle: "Space for something more",

        items: [
          {
            label: "The Haven",
            to: "/rooms/the-haven",
            image: studioImage,
          },
          {
            label: "The Half Light Suite",
            to: "/rooms/half-light-suite",
            image: suiteImage,
          },
        ],
      },

      {
        title: "Your Stay",

        items: [
          {
            label: "Explore All Accommodation",
            to: "/rooms",
            image: suiteImage,
          },
          {
            label: "Compare Rooms & Suites",
            to: "/rooms#room-comparison",
            image: cornerImage,
          },
          {
            label: "Book a Stay",
            to: "/#reservation",
            image: standardImage,
          },
        ],
      },
    ],

    cta: {
      label: "Discover the stay collection",
      to: "/rooms",
    },
  },

  {
    id: "dining",
    number: "03",

    label: "Dine",

    eyebrow: "Food & Drink",

    title: "A taste of",
    accent: "the coast.",

    description:
      "Six distinctive dining experiences, from the first coffee to the last conversation.",

    image: diningImage,

    imageCaption: "The Half Light Table",

    groups: [
      {
        title: "Our Restaurants",

        subtitle: "Distinctive coastal dining",

        items: [
          {
            label: "Ember Dining",
            to: "/dining#ember-dining",
            image: diningImage,
          },
          {
            label: "The Salt House",
            to: "/dining#the-salt-house",
            image: saltHouseImage,
          },
          {
            label: "Flame & Tide",
            to: "/dining#flame-and-tide",
            image: grillImage,
          },
        ],
      },

      {
        title: "More Experiences",

        subtitle: "Beyond the restaurant",

        items: [
          {
            label: "Drift Café",
            to: "/dining#drift-cafe",
            image: cafeImage,
          },
          {
            label: "The Afterglow Bar",
            to: "/dining#afterglow-bar",
            image: loungeImage,
          },
          {
            label: "A Table for You",
            to: "/dining#a-table-for-you",
            image: privateDiningImage,
          },
        ],
      },

      {
        title: "At Your Table",

        items: [
          {
            label: "Explore Our Cuisines",
            to: "/cuisines",
            image: culinaryImage,
          },
          {
            label: "Explore Our Menus",
            to: null,
            image: diningImage,
          },
          {
            label: "Table Reservations",
            to: "/dining#dining-reservations",
            image: privateDiningImage,
          },
        ],
      },
    ],

    cta: {
      label: "Discover all dining experiences",
      to: "/dining",
    },
  },
  {
    id: "experiences",
    number: "04",
    label: "Experiences",
    eyebrow: "Beyond your stay",
    title: "Make it your",
    accent: "kind of day.",

    description:
      "From quiet moments by the sea to energetic days and shared discoveries.",

    image: poolImage,
    imageCaption: "Experience Half Light",

    groups: [
      {
        title: "Unwind",
        subtitle: "Rest & restoration",

        items: [
          {
            label: "Infinity Pool",
            to: "/facilities#infinity-pool",
            image: poolImage,
          },
          {
            label: "Wellness Sanctuary",
            to: "/facilities#wellness-sanctuary",
            image: spaImage,
          },
          {
            label: "Beach Retreat",
            to: "/facilities#beach-retreat",
            image: beachImage,
          },
        ],
      },

      {
        title: "Move",
        subtitle: "Energy & discovery",

        items: [
          {
            label: "Fitness Studio",
            to: "/facilities#fitness-studio",
            image: fitnessImage,
          },
          {
            label: "Coastal Adventures",
            to: "/facilities#coastal-adventures",
            image: adventureImage,
          },
          {
            label: "Local Discoveries",
            to: "/location",
            image: adventureImage,
          },
        ],
      },

      {
        title: "Play",
        subtitle: "Recreation & family",

        items: [
          {
            label: "Playhouse",
            to: "/facilities#playhouse",
            image: playhouseImage,
          },
          {
            label: "Little Tides",
            to: "/facilities#little-tides",
            image: littleTidesImage,
          },
        ],
      },

      {
        title: "Afterglow",
        subtitle: "Entertainment & nightlife",

        items: [
          {
            label: "Beach & Pool Parties",
            to: null,
          },
          {
            label: "Live Music",
            to: null,
          },
          {
            label: "Themed Evenings",
            to: null,
          },
          {
            label: "What's On",
            to: null,
          },
        ],
      },
    ],

    cta: {
      label: "Explore all facilities",
      to: "/facilities",
    },
  },


{
  id: "celebrate",
  number: "05",

  label: "Celebrate",

  eyebrow: "Gatherings & Events",

  title: "Moments worth",
  accent: "keeping.",

  description:
    "Bring people together for occasions that deserve something special.",

  image: weddingImage,

  imageCaption: "Celebrate at Half Light",

  groups: [
    {
      title: "Occasions",

      items: [
        {
          label: "Weddings by the Sea",

          to: "/events#weddings-by-the-sea",

          image: weddingImage,
        },

        {
          label: "Private Celebrations",

          to: "/events#private-celebrations",

          image: eventImage,
        },

        {
          label: "Corporate Events",

          to: "/events#corporate-events",

          image: meetingImage,
        },

        {
          label: "Family Gatherings",

          to: "/events#private-celebrations",

          image: eventImage,
        },
      ],
    },

    {
      title: "Event Spaces",

      items: [
        {
          label: "Grand Ballroom",

          to: "/events#grand-ballroom",

          image: ballroomImage,
        },

        {
          label: "Open-air Gatherings",

          to: "/events#open-air-gatherings",

          image: outdoorEventImage,
        },

        {
          label: "Explore Event Venues",

          to: "/events#event-venues",

          image: ballroomImage,
        },

        {
          label: "Event Enquiries",

          to: "/events#event-enquiries",

          image: weddingImage,
        },
      ],
    },
  ],

  cta: {
    label: "Discover our event experiences",

    to: "/events",
  },
},


{
  id: "offers",

  number: "06",

  label: "Offers",

  eyebrow: "Escapes & Packages",

  title: "A little more",

  accent: "Half Light.",

  description:
    "More ways to make time for yourself and the people who matter.",

  image: offersImage,

  imageCaption: "Make time for an escape",

  groups: [

    {
      title: "Escapes",

      subtitle: "Find your kind of getaway",

      items: [

        {
          label: "Day Passes",

          to: "/offers#day-passes",

          image: dayPassOfferImage,
        },

        {
          label: "Romantic Escapes",

          to: "/offers#romantic-escapes",

          image: romanticOfferImage,
        },

        {
          label: "Family Getaways",

          to: "/offers#family-getaways",

          image: familyOfferImage,
        },

      ],
    },

    {
      title: "Packages & Offers",

      subtitle: "Make a little more of your stay",

      items: [

        {
          label: "Weekend Retreats",

          to: "/offers#weekend-retreats",

          image: weekendOfferImage,
        },

        {
          label: "Seasonal Offers",

          to: "/offers#seasonal-offers",

          image: seasonalOfferImage,
        },

        {
          label: "Special Packages",

          to: "/offers#special-packages",

          image: specialOfferImage,
        },

      ],
    },

  ],

  cta: {

    label: "Explore the escape collection",

    to: "/offers",

  },
},

];

export const reservationOptions = [
  {
    id: "stay",
    number: "01",
    label: "Book a Stay",
    description: "Rooms & suites",
    to: "/#reservation",
    image: suiteImage,
  },
  {
    id: "table",
    number: "02",
    label: "Table Reservations",
    description: "Restaurants & dining",
    to: "/dining#dining-reservations",
    image: diningImage,
  },
  {
    id: "day-pass",
    number: "03",
    label: "Explore Day Passes",
    description: "Pool, beach & leisure",
    to: "/offers#day-passes",
    image: dayPassOfferImage,
  },
  {
    id: "experience",
    number: "04",
    label: "Book an Experience",
    description: "Activities & wellness",
    to: null,
    image: spaImage,
  },
  {
    id: "event",
    number: "05",
    label: "Plan an Event",
    description: "Celebrations & private gatherings",
    to:"/events#event-enquiries",
    image: eventImage,
  },
];

export const reservationNavigation = {
  id: "reserve",
  label: "Reserve",
  eyebrow: "Your Half Light experience",
  title: "What brings",
  accent: "you here?",
  description:
    "Find the experience that feels right for you.",
  image: suiteImage,
  imageCaption: "Your time at Half Light",
};