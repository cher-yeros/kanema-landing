"use client";

import Link from "next/link";
import { useQuery } from "@apollo/client/react";

import { EventStatusRibbon } from "@/components/events/EventStatusRibbon";
import { MY_EVENT_REGISTRATIONS_QUERY } from "@/lib/events-graphql";
import { resolveCanmaMediaUrl } from "@/lib/graphql-env";
import type { PublicEvent } from "@/lib/public-graphql";

type Props = {
  events: PublicEvent[];
};

function formatEventPrice(event: PublicEvent): string {
  if (event.is_free) return "Free";
  const amount = Number.parseFloat(event.price);
  const formatted = Number.isFinite(amount)
    ? amount.toLocaleString(undefined, { maximumFractionDigits: 2 })
    : event.price;
  return `${formatted} ${event.currency}`;
}

function formatWhen(start: string): string {
  const s = new Date(start);
  if (Number.isNaN(s.getTime())) return start;
  return s.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function modalityLabel(modality: string): string {
  return modality.replace(/_/g, " ").toLowerCase();
}

function registrationStatus(
  paymentStatus: string | null | undefined,
): "registered" | "pending" | null {
  const status = (paymentStatus || "").toUpperCase();
  if (status === "FREE" || status === "CONFIRMED") return "registered";
  if (status === "PENDING") return "pending";
  return null;
}

export function EventsHomepageSpotlight({ events }: Props) {
  const spotlight = events
    .filter((event) => event.is_featured && !event.is_past)
    .slice(0, 6);

  const { data } = useQuery<{
    myEventRegistrations: Array<{
      event_id?: string | null;
      payment_status?: string | null;
      event?: { id?: string | null } | null;
    }>;
  }>(MY_EVENT_REGISTRATIONS_QUERY, {
    fetchPolicy: "cache-and-network",
    skip: spotlight.length === 0,
  });

  const registeredIds = new Set<string>();
  const pendingIds = new Set<string>();
  for (const row of data?.myEventRegistrations ?? []) {
    const eventId = row.event_id?.trim() || row.event?.id?.trim() || "";
    if (!eventId) continue;
    const status = registrationStatus(row.payment_status);
    if (status === "registered") registeredIds.add(eventId);
    if (status === "pending") pendingIds.add(eventId);
  }

  if (spotlight.length === 0) return null;

  return (
    <section
      className="services section events-spotlight"
      aria-labelledby="events-spotlight-heading"
    >
      <div className="container" data-aos="fade-up">
        <div className="d-flex flex-wrap align-items-end justify-content-between gap-2 mb-4">
          <div>
            <p className="text-uppercase small text-muted mb-1">Featured</p>
            <h2 id="events-spotlight-heading" className="h3 mb-0">
              Upcoming events
            </h2>
            <p className="text-muted mb-0 mt-2">
              Workshops, screenings, and gatherings from Canma and partners.
            </p>
          </div>
          <Link href="/events" className="explore-btn d-inline-flex">
            All events
            <i className="bi bi-chevron-right" aria-hidden />
          </Link>
        </div>
        <div className="row gy-4">
          {spotlight.map((ev) => {
            const coverSrc = resolveCanmaMediaUrl(ev.cover_url);
            const isRegistered = registeredIds.has(ev.id);
            const isPending = pendingIds.has(ev.id);
            const meta = [modalityLabel(ev.modality), ev.location]
              .filter(Boolean)
              .join(" · ");

            return (
              <div className="col-lg-4 col-md-6" key={ev.id}>
                <article className="offering-block event-card events-spotlight-card h-100">
                  <div className="offering-indicator" />
                  <div className="event-card__media-wrap">
                    <EventStatusRibbon isPast={ev.is_past} />
                    {(isRegistered || isPending) && (
                      <span
                        className={`events-spotlight-card__status featured-tag${
                          isRegistered ? " is-registered" : ""
                        }`}
                      >
                        {isRegistered ? "Registered" : "Pending"}
                      </span>
                    )}
                    <Link
                      href={`/events/${ev.slug}`}
                      className="event-card__media d-block"
                      tabIndex={-1}
                      aria-hidden
                    >
                      {coverSrc ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={coverSrc} alt={ev.title} />
                      ) : (
                        <div className="event-card__placeholder">
                          <i className="bi bi-calendar-event" aria-hidden />
                        </div>
                      )}
                    </Link>
                  </div>
                  <div className="offering-body">
                    <div className="offering-header events-spotlight-card__header">
                      <h3 className="h5 mb-0">
                        <Link href={`/events/${ev.slug}`}>{ev.title}</Link>
                      </h3>
                      <span className="featured-tag">
                        {formatEventPrice(ev)}
                      </span>
                    </div>
                    <p className="events-spotlight-card__meta small text-muted mb-0">
                      {meta || "Open on Events"}
                    </p>
                    <p className="events-spotlight-card__when small mb-0">
                      <i className="bi bi-clock me-1" aria-hidden />
                      {formatWhen(ev.start_date)}
                    </p>
                    {ev.short_description ? (
                      <p className="events-spotlight-card__blurb text-truncate-3-lines mb-0">
                        {ev.short_description}
                      </p>
                    ) : null}
                    <Link
                      href={`/events/${ev.slug}`}
                      className="explore-btn d-inline-flex events-spotlight-card__cta"
                    >
                      View event
                      <i className="bi bi-chevron-right" aria-hidden />
                    </Link>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
