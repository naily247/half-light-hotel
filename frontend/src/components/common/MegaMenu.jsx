import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import {
  reservationOptions,
} from "../../data/navigation.js";

function MenuLink({ item, onPreview, onNavigate }) {
  const content = (
    <>
      <span className="hl-mega__link-text">
        {item.label}
      </span>

      {item.to ? (
        <ArrowUpRight
          size={15}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ) : (
        <span className="hl-mega__coming-soon">
          Soon
        </span>
      )}
    </>
  );

  if (!item.to) {
    return (
      <span
        className="hl-mega__link hl-mega__link--pending"
        aria-disabled="true"
      >
        {content}
      </span>
    );
  }

  return (
    <Link
      to={item.to}
      className="hl-mega__link"
      onMouseEnter={() => onPreview(item)}
      onFocus={() => onPreview(item)}
      onClick={onNavigate}
    >
      {content}
    </Link>
  );
}

function ReservationLink({
  item,
  onPreview,
  onNavigate,
}) {
  const content = (
    <>
      <span className="hl-reserve__number">
        {item.number}
      </span>

      <span className="hl-reserve__details">
        <span className="hl-reserve__name">
          {item.label}
        </span>

        <span className="hl-reserve__description">
          {item.description}
        </span>
      </span>

      {item.to ? (
        <ArrowUpRight
          size={21}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ) : (
        <span className="hl-mega__coming-soon">
          Soon
        </span>
      )}
    </>
  );

  if (!item.to) {
    return (
      <div
        className="hl-reserve__link hl-reserve__link--pending"
        aria-disabled="true"
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      to={item.to}
      className="hl-reserve__link"
      onMouseEnter={() => onPreview(item)}
      onFocus={() => onPreview(item)}
      onClick={onNavigate}
    >
      {content}
    </Link>
  );
}

export default function MegaMenu({
  group,
  onNavigate,
}) {
  const [preview, setPreview] = useState(null);

  const isReservation = group.id === "reserve";
  const isExperience = group.id === "experiences";

  const image = preview?.image || group.image;

  const caption =
    preview?.label || group.imageCaption;

  function handlePreview(item) {
    setPreview(item.image ? item : null);
  }

  return (
    <div
      className={[
        "hl-mega",
        isExperience ? "hl-mega--experiences" : "",
        isReservation ? "hl-mega--reservation" : "",
      ].join(" ")}
    >
      <div className="hl-mega__inner site-container">

        {/* Editorial introduction */}

        <div className="hl-mega__intro">
          <div className="hl-mega__eyebrow">
            {group.number && (
              <span className="hl-mega__chapter">
                {group.number}
              </span>
            )}

            <span>{group.eyebrow}</span>
          </div>

          <h2 className="hl-mega__heading">
            <span>{group.title}</span>
            <em>{group.accent}</em>
          </h2>

          <p className="hl-mega__description">
            {group.description}
          </p>

          {group.cta && (
            <Link
              to={group.cta.to}
              className="hl-mega__intro-cta"
              onClick={onNavigate}
            >
              {group.cta.label}

              <ArrowUpRight
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </Link>
          )}
        </div>

        {/* Navigation content */}

        <div className="hl-mega__content">
          {isReservation ? (
            <div className="hl-reserve__options">
              {reservationOptions.map((item) => (
                <ReservationLink
                  key={item.id}
                  item={item}
                  onPreview={handlePreview}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ) : (
            <div className="hl-mega__groups">
              {group.groups.map((section) => (
                <section
                  className="hl-mega__group"
                  key={section.title}
                  aria-label={section.title}
                >
                  <div className="hl-mega__group-header">
                    <h3>{section.title}</h3>

                    {section.subtitle && (
                      <p>{section.subtitle}</p>
                    )}
                  </div>

                  <div className="hl-mega__links">
                    {section.items.map((item) => (
                      <MenuLink
                        key={item.label}
                        item={item}
                        onPreview={handlePreview}
                        onNavigate={onNavigate}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>

        {/* Contextual photography */}

        <figure className="hl-mega__visual">
          <div className="hl-mega__image-frame">
            <img
              key={image}
              src={image}
              alt=""
              className="hl-mega__image"
              decoding="async"
            />

            <div
              className="hl-mega__image-overlay"
              aria-hidden="true"
            />
          </div>

          <figcaption>
            <span className="hl-mega__image-caption">
              {caption}
            </span>

            <span className="hl-mega__image-mark">
              HL.
            </span>
          </figcaption>
        </figure>

      </div>
    </div>
  );
}