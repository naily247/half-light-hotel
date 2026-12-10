
/* =========================================================
   HALF LIGHT — LOCATION DATA

   Geographical reference points.

   Half Light is a conceptual hotel.
   The Ahungalla coordinates identify the town,
   not a verified hotel property.
   ========================================================= */

export const locationGroups = [
  {
    id: "destination",
    label: "The destination",
  },
  {
    id: "explore",
    label: "Explore nearby",
  },
  {
    id: "transport",
    label: "Getting here",
  },
];

export const locationPlaces = [
  {
    id: "ahungalla",
    name: "Ahungalla",
    category: "destination",
    shortLabel: "AHUNGALLA",
    coordinates: [6.31379, 80.03512],
    zoom: 14,
    marker: "HL",
    region: "Galle District",
    description:
      "Our chosen coastal setting, along Sri Lanka's southwest shores.",
    note:
      "Indicative destination location. Exact hotel address is not yet established.",
    mapsQuery: "Ahungalla, Sri Lanka",
  },

  {
    id: "kosgoda",
    name: "Kosgoda",
    category: "explore",
    shortLabel: "COASTAL DISCOVERY",
    coordinates: [6.34889, 80.02167],
    zoom: 13,
    marker: "01",
    region: "North of Ahungalla",
    description:
      "A neighbouring coastal town known for its beaches and sea turtle conservation activities.",
    mapsQuery: "Kosgoda, Sri Lanka",
  },

  {
    id: "madu-ganga",
    name: "Madu Ganga",
    category: "explore",
    shortLabel: "NATURE & WATERWAYS",
    coordinates: [6.2972, 80.0543],
    zoom: 13,
    marker: "02",
    region: "Balapitiya",
    description:
      "A landscape of waterways, islands and mangroves, offering a different perspective on the southern coast.",
    mapsQuery: "Madu Ganga, Balapitiya, Sri Lanka",
  },

  {
    id: "galle-fort",
    name: "Galle Fort",
    category: "explore",
    shortLabel: "CULTURE & HERITAGE",
    coordinates: [6.025833, 80.2175],
    zoom: 14,
    marker: "03",
    region: "Galle",
    description:
      "Historic streets, coastal ramparts and architectural heritage overlooking the Indian Ocean.",
    mapsQuery: "Galle Fort, Sri Lanka",
  },

  {
    id: "ahungalla-station",
    name: "Ahungalla Railway Station",
    category: "transport",
    shortLabel: "COASTAL RAILWAY",
    coordinates: [6.31277, 80.03758],
    zoom: 15,
    marker: "R",
    region: "Ahungalla",
    description:
      "A local railway station on Sri Lanka's coastal railway line. Check train stopping patterns before travelling.",
    mapsQuery: "Ahungalla Railway Station, Sri Lanka",
  },

  {
    id: "bandaranaike-airport",
    name: "Bandaranaike International Airport",
    category: "transport",
    shortLabel: "INTERNATIONAL ARRIVALS",
    coordinates: [7.180278, 79.885278],
    zoom: 12,
    marker: "A",
    region: "Katunayake",
    description:
      "Sri Lanka's main international airport and a starting point for journeys towards the southwest coast.",
    mapsQuery:
      "Bandaranaike International Airport, Sri Lanka",
  },
];

export const journeyOptions = [
  {
    number: "01",
    id: "road",
    title: "By road.",
    subtitle: "A journey towards the coast",
    description:
      "Reach Ahungalla via the southwest coastal road network or the Southern Expressway, depending on your starting point.",
    note:
      "Journey times vary with traffic, weather and route selection.",
  },

  {
    number: "02",
    id: "rail",
    title: "By rail.",
    subtitle: "Follow the coastline",
    description:
      "The coastal railway connects Colombo with towns along the southern shoreline. Check available services and suitable stopping stations.",
    note:
      "Train schedules should be confirmed before departure.",
    link: "https://www.railway.gov.lk/",
    linkLabel: "Sri Lanka Railways",
  },

  {
    number: "03",
    id: "air",
    title: "By air.",
    subtitle: "From international arrivals",
    description:
      "From Bandaranaike International Airport, continue towards Ahungalla by road, with transport arranged according to your travel preferences.",
    note:
      "Airport transfers are subject to arrangement.",
    link: "https://www.airport.lk/",
    linkLabel: "Airport information",
  },
];

export const destinationCoordinates = [
  6.31379,
  80.03512,
];

export const destinationZoom = 14;

export function getMapsSearchUrl(query) {
  return (
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(query)
  );
}

export function getDirectionsUrl(
  destination = "Ahungalla, Sri Lanka"
) {
  return (
    "https://www.google.com/maps/dir/?api=1&destination=" +
    encodeURIComponent(destination)
  );
}
