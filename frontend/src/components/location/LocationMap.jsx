
import { useEffect, useRef, useState } from "react";

import {
  ArrowUpRight,
  MapPin,
  Plus,
  Minus,
  LocateFixed,
  Navigation,
  Map,
} from "lucide-react";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import {
  locationGroups,
  locationPlaces,
  destinationCoordinates,
  destinationZoom,
  getDirectionsUrl,
} from "../../data/locationData";


/* =========================================================
   HALF LIGHT — INTERACTIVE LOCATION MAP
   ========================================================= */

const TILE_URL =
  "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';


/* =========================================================
   CUSTOM MARKERS
   ========================================================= */

function createMarkerIcon(place, isActive = false) {
  const isDestination =
    place.category === "destination";

  return L.divIcon({
    className: "hl-map-marker-wrapper",

    html: `
      <div class="
        hl-map-marker
        hl-map-marker--${place.category}
        ${isActive ? "is-active" : ""}
      ">
        <span>${place.marker}</span>
      </div>
    `,

    iconSize: isDestination
      ? [48, 48]
      : [36, 36],

    iconAnchor: isDestination
      ? [24, 24]
      : [18, 18],
  });
}


/* =========================================================
   MAP COMPONENT
   ========================================================= */

export default function LocationMap() {
  const containerRef = useRef(null);

  const mapRef = useRef(null);
  const markerLayerRef = useRef(null);
  const markersRef = useRef(new MapConstructor());

  const [activeGroup, setActiveGroup] =
    useState("destination");

  const [selectedId, setSelectedId] =
    useState("ahungalla");

  const [mapError, setMapError] =
    useState(false);

  const [isReady, setIsReady] =
    useState(false);

  const selectedPlace =
    locationPlaces.find(
      (place) => place.id === selectedId
    ) || locationPlaces[0];

  const visiblePlaces = locationPlaces.filter(
    (place) =>
      place.category === "destination" ||
      place.category === activeGroup
  );

  const groupPlaces = locationPlaces.filter(
    (place) => place.category === activeGroup
  );


  /* ---------------------------------------------------------
     INITIALIZE MAP ONCE
     --------------------------------------------------------- */

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return;
    }

    const markers = markersRef.current;

    const map = L.map(containerRef.current, {
      center: destinationCoordinates,
      zoom: destinationZoom,

      minZoom: 5,
      maxZoom: 19,

      zoomControl: false,
      scrollWheelZoom: false,

      dragging: true,
      doubleClickZoom: true,
      touchZoom: true,
      keyboard: true,

      attributionControl: true,
    });

    mapRef.current = map;

    map.attributionControl.setPrefix(false);

    const tileLayer = L.tileLayer(TILE_URL, {
      attribution: TILE_ATTRIBUTION,
      maxZoom: 19,
    });

    tileLayer.on("tileerror", () => {
      setMapError(true);
    });

    tileLayer.on("tileload", () => {
      setMapError(false);
    });

    tileLayer.addTo(map);

    markerLayerRef.current =
      L.layerGroup().addTo(map);

    const resizeObserver =
      new ResizeObserver(() => {
        map.invalidateSize({
          pan: false,
        });
      });

    resizeObserver.observe(containerRef.current);

    setIsReady(true);

    return () => {
      resizeObserver.disconnect();

      map.remove();

      mapRef.current = null;
      markerLayerRef.current = null;

      markers.clear();
    };
  }, []);


  /* ---------------------------------------------------------
     UPDATE MARKERS
     --------------------------------------------------------- */

  useEffect(() => {
    const layer = markerLayerRef.current;

    if (!layer || !isReady) {
      return;
    }

    layer.clearLayers();
    markersRef.current.clear();

    const places = locationPlaces.filter(
      (place) =>
        place.category === "destination" ||
        place.category === activeGroup
    );

    places.forEach((place) => {
      const marker = L.marker(
        place.coordinates,
        {
          icon: createMarkerIcon(
            place,
            place.id === selectedId
          ),

          title: place.name,

          alt: place.name,

          keyboard: true,

          zIndexOffset:
            place.id === selectedId
              ? 1000
              : 0,
        }
      );

      marker.bindTooltip(place.name, {
        direction: "top",

        offset: [0, -20],

        className: "hl-map-tooltip",
      });

      marker.on("click", () => {
        setSelectedId(place.id);
      });

      marker.addTo(layer);

      markersRef.current.set(
        place.id,
        marker
      );
    });
  }, [activeGroup, selectedId, isReady]);


  /* ---------------------------------------------------------
     GROUP NAVIGATION
     --------------------------------------------------------- */

  const changeGroup = (groupId) => {
    setActiveGroup(groupId);
    setSelectedId("ahungalla");

    const map = mapRef.current;

    if (!map) {
      return;
    }

    const reduceMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    if (groupId === "destination") {
      map.setView(
        destinationCoordinates,
        destinationZoom,
        {
          animate: !reduceMotion,
        }
      );

      return;
    }

    const places = locationPlaces.filter(
      (place) =>
        place.category === "destination" ||
        place.category === groupId
    );

    const bounds = L.latLngBounds(
      places.map(
        (place) => place.coordinates
      )
    );

    map.fitBounds(bounds, {
      padding: [55, 55],
      maxZoom: 14,
      animate: !reduceMotion,
    });
  };


  /* ---------------------------------------------------------
     SELECT INDIVIDUAL DESTINATION
     --------------------------------------------------------- */

  const focusPlace = (place) => {
    setSelectedId(place.id);

    const map = mapRef.current;

    if (!map) {
      return;
    }

    const reduceMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    if (reduceMotion) {
      map.setView(
        place.coordinates,
        place.zoom
      );
    } else {
      map.flyTo(
        place.coordinates,
        place.zoom,
        {
          duration: 1.15,
        }
      );
    }
  };


  /* ---------------------------------------------------------
     MAP CONTROLS
     --------------------------------------------------------- */

  const resetMap = () => {
    changeGroup("destination");
  };

  const zoomIn = () => {
    mapRef.current?.zoomIn();
  };

  const zoomOut = () => {
    mapRef.current?.zoomOut();
  };


  /* ---------------------------------------------------------
     RENDER
     --------------------------------------------------------- */

  return (
    <div className="hl-location-map">

      {/* Map navigation */}

      <div
        className="hl-location-map__toolbar"
        aria-label="Map categories"
      >

        <div className="hl-location-map__groups">

          {locationGroups.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => changeGroup(group.id)}
              aria-pressed={
                activeGroup === group.id
              }
              className={
                activeGroup === group.id
                  ? "is-active"
                  : ""
              }
            >
              {group.label}
            </button>
          ))}

        </div>

        <button
          type="button"
          className="hl-location-map__reset"
          onClick={resetMap}
          aria-label="Reset map to Ahungalla"
        >
          <LocateFixed
            size={17}
            strokeWidth={1.6}
          />

          <span>Reset view</span>
        </button>

      </div>


      {/* Map and geographical information */}

      <div className="hl-location-map__composition">

        <div className="hl-location-map__canvas">

          <div
            ref={containerRef}
            className="hl-location-map__leaflet"
            aria-label="Interactive map of Ahungalla and surrounding destinations"
          />

          <div
            className="hl-location-map__controls"
            aria-label="Map zoom controls"
          >

            <button
              type="button"
              onClick={zoomIn}
              aria-label="Zoom in"
            >
              <Plus
                size={21}
                strokeWidth={1.5}
              />
            </button>

            <button
              type="button"
              onClick={zoomOut}
              aria-label="Zoom out"
            >
              <Minus
                size={21}
                strokeWidth={1.5}
              />
            </button>

            <button
              type="button"
              onClick={resetMap}
              aria-label="Return to Ahungalla"
            >
              <LocateFixed
                size={19}
                strokeWidth={1.5}
              />
            </button>

          </div>

          {!isReady && (
            <div className="hl-location-map__loading">
              <Map size={24} strokeWidth={1.3} />
              <span>Preparing the map...</span>
            </div>
          )}

          {mapError && (
            <div
              className="hl-location-map__error"
              role="status"
            >
              Map tiles may be temporarily unavailable.

              <a
                href={getDirectionsUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Google Maps
                <ArrowUpRight size={14} />
              </a>
            </div>
          )}

        </div>


        {/* Active destination information */}

        <aside className="hl-location-map__information">

          <div
            className="hl-location-map__selected"
            aria-live="polite"
          >

            <div className="hl-location-map__selected-label">
              <MapPin
                size={17}
                strokeWidth={1.5}
              />

              <span>
                {selectedPlace.shortLabel}
              </span>
            </div>

            <h3>
              {selectedPlace.name}.
            </h3>

            <span className="hl-location-map__region">
              {selectedPlace.region}
            </span>

            <p>
              {selectedPlace.description}
            </p>

            {selectedPlace.note && (
              <p className="hl-location-map__note">
                {selectedPlace.note}
              </p>
            )}

            <a
              className="hl-location-map__directions"
              href={getDirectionsUrl(
                selectedPlace.mapsQuery
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Navigation
                size={16}
                strokeWidth={1.5}
              />

              <span>Get directions</span>

              <ArrowUpRight
                size={17}
                strokeWidth={1.5}
              />
            </a>

          </div>


          {/* Destination index */}

          <div className="hl-location-map__places">

            <span className="hl-location-map__places-title">
              {activeGroup === "destination"
                ? "YOUR DESTINATION"
                : activeGroup === "explore"
                  ? "PLACES TO DISCOVER"
                  : "TRANSPORT CONNECTIONS"}
            </span>

            {groupPlaces.map((place) => (
              <button
                key={place.id}
                type="button"
                className={`hl-location-map__place ${
                  selectedId === place.id
                    ? "is-active"
                    : ""
                }`}
                onClick={() => focusPlace(place)}
                aria-pressed={
                  selectedId === place.id
                }
              >

                <span className="hl-location-map__place-number">
                  {place.marker}
                </span>

                <span>
                  {place.name}
                </span>

                <ArrowUpRight
                  size={15}
                  strokeWidth={1.5}
                />

              </button>
            ))}

            {activeGroup !== "destination" && (
              <button
                type="button"
                className={`hl-location-map__place ${
                  selectedId === "ahungalla"
                    ? "is-active"
                    : ""
                }`}
                onClick={() =>
                  focusPlace(locationPlaces[0])
                }
                aria-pressed={
                  selectedId === "ahungalla"
                }
              >
                <span className="hl-location-map__place-number">
                  HL
                </span>

                <span>Ahungalla</span>

                <ArrowUpRight
                  size={15}
                  strokeWidth={1.5}
                />
              </button>
            )}

          </div>

        </aside>

      </div>


      {/* Map footer */}

      <div className="hl-location-map__footer">

        <span>
          {visiblePlaces.length}{" "}
          {visiblePlaces.length === 1
            ? "location"
            : "locations"}{" "}
          displayed
        </span>

        <span>
          Southwest coast · Sri Lanka
        </span>

      </div>

    </div>
  );
}


/* Native JavaScript Map, kept separate from
   the imported Lucide Map icon. */

function MapConstructor() {
  return new globalThis.Map();
}
