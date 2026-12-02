// Booking through Cal.com's public API v2, so the whole flow stays on this page:
// name and email, a time slot, one submit. Cal.com checks the connected
// calendar, creates the event and emails the attendee the confirmation,
// meeting link and reschedule/cancel links.
//
// Both endpoints accept unauthenticated requests for a public event type and
// allow any origin (CORS *), so no API key or server is involved. Never put a
// Cal.com API key in this file: it would ship to every visitor.

export const CAL_API_BASE = "https://api.cal.com/v2";
// The Cal.com account and the 60-minute public event type visitors book.
export const CAL_USERNAME = "sachmeet-singh-bhatia-rksxlc";
export const CAL_EVENT_SLUG = "discovery-call-with-kartar-ai-labs";
export const CALL_LENGTH_MINUTES = 60;
// How far ahead the picker offers times.
export const BOOKING_WINDOW_DAYS = 21;

// Cal.com versions each endpoint separately; without the header it silently
// falls back to an older response shape.
const SLOTS_API_VERSION = "2024-09-04";
const BOOKINGS_API_VERSION = "2026-02-25";
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

export function visitorTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}

/** Returns an error message for the first invalid field, or "" when both are fine. */
export function validateBookingDetails({ name, email }) {
  const trimmedName = name?.trim() ?? "";
  const trimmedEmail = email?.trim() ?? "";
  if (!trimmedName) return "Please enter your name.";
  if (trimmedName.length > MAX_NAME_LENGTH) return "Please shorten your name.";
  if (!EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail.length > MAX_EMAIL_LENGTH) {
    return "Please enter a valid work email.";
  }
  return "";
}

/**
 * Turns the slots response into [{ date: "2026-12-04", slots: [isoStart, …] }]
 * in date order. The docs show slot items both as strings and as { start },
 * so accept either.
 */
export function groupSlotsByDay(slotsByDate = {}) {
  return Object.keys(slotsByDate)
    .sort()
    .map((date) => ({
      date,
      slots: (slotsByDate[date] || [])
        .map((slot) => (typeof slot === "string" ? slot : slot?.start))
        .filter(Boolean),
    }))
    .filter((day) => day.slots.length > 0);
}

function dateOnly(date) {
  return date.toISOString().slice(0, 10);
}

function errorMessageFrom(body, fallback) {
  const message = body?.error?.message || body?.message;
  return typeof message === "string" && message ? message : fallback;
}

export async function fetchAvailableDays({ timeZone = visitorTimeZone(), now = new Date(), fetchImpl = fetch } = {}) {
  const params = new URLSearchParams({
    username: CAL_USERNAME,
    eventTypeSlug: CAL_EVENT_SLUG,
    start: dateOnly(now),
    end: dateOnly(new Date(now.getTime() + BOOKING_WINDOW_DAYS * MILLISECONDS_PER_DAY)),
    timeZone,
  });
  const response = await fetchImpl(`${CAL_API_BASE}/slots?${params}`, {
    headers: { "cal-api-version": SLOTS_API_VERSION },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || body?.status !== "success") {
    throw new Error(errorMessageFrom(body, "Available times could not be loaded."));
  }
  return groupSlotsByDay(body.data);
}

export function buildBookingRequest({ name, email, start, timeZone, project }) {
  return {
    start: new Date(start).toISOString(),
    username: CAL_USERNAME,
    eventTypeSlug: CAL_EVENT_SLUG,
    attendee: { name: name.trim(), email: email.trim(), timeZone },
    // Visible to Sachmeet on the booking; product pages link here with ?project=.
    ...(project ? { metadata: { project } } : {}),
  };
}

export class SlotUnavailableError extends Error {}

function looksLikeTakenSlot(message) {
  return /no.*available|not available|already.*booked|taken|conflict/i.test(message);
}

export async function bookCall(details, { fetchImpl = fetch } = {}) {
  const response = await fetchImpl(`${CAL_API_BASE}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "cal-api-version": BOOKINGS_API_VERSION },
    body: JSON.stringify(buildBookingRequest(details)),
  });
  const body = await response.json().catch(() => null);
  if (response.ok && body?.status === "success") return body.data;
  const message = errorMessageFrom(body, "The booking could not be completed.");
  if (response.status === 409 || looksLikeTakenSlot(message)) {
    throw new SlotUnavailableError("That time was just taken. Please choose another.");
  }
  throw new Error(message);
}
