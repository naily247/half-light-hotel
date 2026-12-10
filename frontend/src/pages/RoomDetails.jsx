
import { useEffect } from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  UsersRound,
  Maximize,
  BedDouble,
  Waves,
  Check,
} from "lucide-react";

import {
  rooms,
  getRoomById,
} from "../data/roomsData.js";

import "../styles/rooms.css";


/* =========================================================
   ROOM NOT FOUND
   ========================================================= */

function RoomNotFound() {
  return (
    <section className="hl-room-detail__not-found">

      <div className="site-container">

        <span className="hl-rooms__eyebrow">
          Accommodation
        </span>

        <h1>Room not found.</h1>

        <p>
          Explore our accommodation collection
          to discover your coastal retreat.
        </p>

        <Link
          to="/rooms"
          className="hl-rooms__primary-link"
        >

          <ArrowLeft
            size={18}
            strokeWidth={1.5}
            aria-hidden="true"
          />

          View all accommodation

        </Link>

      </div>

    </section>
  );
}


/* =========================================================
   ROOM INTRODUCTION
   ========================================================= */

function RoomIntroduction({ room }) {
  return (
    <section
      className="hl-room-detail__intro"
      aria-labelledby="room-detail-title"
    >

      <div className="site-container">

        <div className="hl-rooms__masthead">

          <Link
            to="/rooms"
            className="hl-room-detail__back"
          >

            <ArrowLeft
              size={16}
              strokeWidth={1.5}
              aria-hidden="true"
            />

            All accommodation

          </Link>

          <span>
            {room.number} / The Stay Collection
          </span>

        </div>

        <div className="hl-room-detail__intro-grid">

          <div>

            <span className="hl-rooms__eyebrow">
              {room.category}
            </span>

            <h1 id="room-detail-title">
              {room.name}
            </h1>

          </div>

          <p>
            {room.headline}
          </p>

        </div>

        <figure className="hl-room-detail__hero">

          <div className="hl-room-detail__hero-frame">

            <img
              src={room.image}
              alt={room.alt}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />

          </div>

          <figcaption>

            <span>
              {room.name} · Half Light
            </span>

            <span>Ahungalla, Sri Lanka</span>

          </figcaption>

        </figure>

      </div>

    </section>
  );
}


/* =========================================================
   ROOM INFORMATION
   ========================================================= */

function RoomInformation({ room }) {
  const specifications = [
    {
      icon: UsersRound,
      label: "Occupancy",
      value: room.guests,
    },
    {
      icon: Maximize,
      label: "Room size",
      value: room.size,
    },
    {
      icon: BedDouble,
      label: "Bedding",
      value: room.bed,
    },
    {
      icon: Waves,
      label: "View",
      value: room.view,
    },
  ];

  return (
    <section
      className="hl-room-detail__information"
      aria-labelledby="room-information-title"
    >

      <div className="site-container">

        <div className="hl-room-detail__information-grid">

          <div className="hl-room-detail__story">

            <span className="hl-rooms__eyebrow">
              Your coastal retreat
            </span>

            <h2 id="room-information-title">
              {room.headline}
            </h2>

            <p>
              {room.longDescription}
            </p>

            <dl className="hl-rooms__specifications">

              {specifications.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    className="hl-rooms__specification"
                    key={item.label}
                  >

                    <Icon
                      size={23}
                      strokeWidth={1.4}
                      aria-hidden="true"
                    />

                    <div>

                      <dt>{item.label}</dt>

                      <dd>{item.value}</dd>

                    </div>

                  </div>
                );
              })}

            </dl>

          </div>

          <aside
            className="hl-room-detail__amenities"
            aria-labelledby="room-amenities-title"
          >

            <h2 id="room-amenities-title">
              Room amenities
            </h2>

            <ul>

              {room.features.map((feature) => (
                <li key={feature}>

                  <Check
                    size={17}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />

                  <span>{feature}</span>

                </li>
              ))}

            </ul>

            <Link
              to="/#reservation"
              className="hl-rooms__primary-link"
            >

              Plan your stay

              <ArrowUpRight
                size={18}
                strokeWidth={1.5}
                aria-hidden="true"
              />

            </Link>

          </aside>

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   EXPLORE OTHER ACCOMMODATION
   ========================================================= */

function OtherRooms({ room }) {
  const otherRooms = rooms.filter(
    (item) => item.id !== room.id
  );

  return (
    <section
      className="hl-room-detail__other-rooms"
      aria-labelledby="other-rooms-title"
    >

      <div className="site-container">

        <div className="hl-rooms__section-heading">

          <div>

            <span className="hl-rooms__eyebrow">
              The Stay Collection
            </span>

            <h2 id="other-rooms-title">
              Other ways
              <em> to stay.</em>
            </h2>

          </div>

          <Link
            to="/rooms#room-comparison"
            className="hl-rooms__text-link"
          >

            Compare all accommodation

            <ArrowUpRight
              size={17}
              strokeWidth={1.5}
              aria-hidden="true"
            />

          </Link>

        </div>

        <div className="hl-room-detail__other-grid">

          {otherRooms.map((otherRoom) => (
            <Link
              key={otherRoom.id}
              to={`/rooms/${otherRoom.id}`}
              className="hl-room-detail__other-room"
            >

              <div className="hl-room-detail__other-image">

                <img
                  src={otherRoom.image}
                  alt={otherRoom.alt}
                  loading="lazy"
                  decoding="async"
                />

              </div>

              <div className="hl-room-detail__other-meta">

                <span>
                  {otherRoom.category}
                </span>

                <span>
                  {otherRoom.size}
                </span>

              </div>

              <div className="hl-room-detail__other-heading">

                <h3>
                  {otherRoom.name}
                </h3>

                <ArrowUpRight
                  size={19}
                  strokeWidth={1.4}
                  aria-hidden="true"
                />

              </div>

              <p>
                {otherRoom.guests} · {otherRoom.view}
              </p>

            </Link>
          ))}

        </div>

      </div>

    </section>
  );
}


/* =========================================================
   PAGE EXPORT
   ========================================================= */

export default function RoomDetails() {
  const { roomId } = useParams();

  const room = getRoomById(roomId);

  useEffect(() => {
    const previousTitle = document.title;

    document.title = room
      ? `${room.name} | Half Light`
      : "Room not found | Half Light";

    return () => {
      document.title = previousTitle;
    };
  }, [room]);

  return (
    <div className="hl-rooms hl-room-detail">

      {room ? (
        <>
          <RoomIntroduction room={room} />

          <RoomInformation room={room} />

          <OtherRooms room={room} />
        </>
      ) : (
        <RoomNotFound />
      )}

    </div>
  );
}
