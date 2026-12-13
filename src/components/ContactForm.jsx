import React, { useCallback, useEffect, useRef, useState } from "react";
import { HiCheckCircle } from "react-icons/hi";
import {
  CALL_LENGTH_MINUTES,
  SlotUnavailableError,
  bookCall,
  fetchAvailableDays,
  validateBookingDetails,
  visitorTimeZone,
} from "../lib/booking";
import { products } from "../data/portfolio";
import EmailContact from "./EmailContact";
import DirectContactOptions from "./DirectContactOptions";

// Start loading times a little before the form scrolls into view, so most
// visitors never see the loading state and idle visitors never call the API.
const PRELOAD_MARGIN = "600px";
const MILLISECONDS_PER_MINUTE = 60 * 1000;

const fieldClassName =
  "w-full rounded-xl border border-white/25 bg-white/[0.07] px-5 py-3.5 text-[16px] text-white placeholder:text-white/45 focus:border-saffron-core focus:outline-none";
const chipBase =
  "min-h-11 rounded-xl border px-4 py-2.5 font-display text-[15px] font-semibold transition-colors";
const chipIdle = "border-white/20 bg-white/[0.04] text-white/85 hover:border-white/50";
const chipActive = "border-saffron-core bg-saffron text-white";

function projectFromUrl() {
  const slug = new URLSearchParams(window.location.search).get("project");
  return products.find((product) => product.slug === slug)?.name || "";
}

// "India Standard Time" reads better than the IANA id the API needs.
function timeZoneLabel(timeZone) {
  const part = new Intl.DateTimeFormat(undefined, { timeZone, timeZoneName: "long" })
    .formatToParts(new Date())
    .find((p) => p.type === "timeZoneName");
  return part?.value || timeZone;
}

function formatDay(date) {
  // A bare YYYY-MM-DD parses as UTC midnight; noon UTC keeps the weekday right everywhere.
  return new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
    .format(new Date(`${date}T12:00:00Z`));
}

function formatTime(iso, timeZone) {
  return new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", timeZone }).format(new Date(iso));
}

function formatBookedSlot(iso, timeZone) {
  const start = new Date(iso);
  const end = new Date(start.getTime() + CALL_LENGTH_MINUTES * MILLISECONDS_PER_MINUTE);
  const day = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long", timeZone }).format(start);
  return `${day}, ${formatTime(start, timeZone)} – ${formatTime(end, timeZone)}`;
}

function useAvailableDays(timeZone) {
  const [state, setState] = useState({ status: "idle", days: [] });
  const load = useCallback(async () => {
    setState((previous) => ({ ...previous, status: "loading" }));
    try {
      setState({ status: "ready", days: await fetchAvailableDays({ timeZone }) });
    } catch {
      setState({ status: "error", days: [] });
    }
  }, [timeZone]);
  return [state, load];
}

function SlotPicker({ availability, selectedDate, selectedSlot, onSelectDate, onSelectSlot, onRetry, timeZone }) {
  if (availability.status === "error") {
    return (
      <div role="alert" className="rounded-xl border border-white/20 p-5 text-white/80">
        <p className="mb-3">Available times couldn’t load right now.</p>
        <button type="button" onClick={onRetry} className={`${chipBase} ${chipIdle} mr-3`}>Try again</button>
        <span className="text-[15px]">or email <EmailContact className="text-saffron-core font-semibold" /></span>
      </div>
    );
  }
  if (availability.status !== "ready") {
    return <p role="status" className="text-white/60 py-6">Loading available times…</p>;
  }
  if (!availability.days.length) {
    return (
      <p className="text-white/80 py-4">
        No times are open in the next few weeks. Email <EmailContact className="text-saffron-core font-semibold" /> and I’ll find one.
      </p>
    );
  }
  const day = availability.days.find((d) => d.date === selectedDate) || availability.days[0];
  return (
    <>
      <div role="radiogroup" aria-label="Day" className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        {availability.days.map((d) => (
          <button
            key={d.date}
            type="button"
            role="radio"
            aria-checked={d.date === day.date}
            onClick={() => onSelectDate(d.date)}
            className={`${chipBase} shrink-0 ${d.date === day.date ? chipActive : chipIdle}`}
          >
            {formatDay(d.date)}
          </button>
        ))}
      </div>
      <div role="radiogroup" aria-label={`Time on ${formatDay(day.date)}`} className="mt-4 grid grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-4 gap-2">
        {day.slots.map((slot) => (
          <button
            key={slot}
            type="button"
            role="radio"
            aria-checked={slot === selectedSlot}
            onClick={() => onSelectSlot(slot)}
            className={`${chipBase} ${slot === selectedSlot ? chipActive : chipIdle}`}
          >
            {formatTime(slot, timeZone)}
          </button>
        ))}
      </div>
    </>
  );
}

function BookedConfirmation({ booking, timeZone, confirmationRef }) {
  return (
    <div ref={confirmationRef} tabIndex={-1} role="status" className="flex flex-col items-start justify-center min-h-[360px] focus:outline-none">
      <HiCheckCircle aria-hidden="true" className="text-saffron-core text-[56px] mb-5" />
      <h3 className="font-display text-[32px] md:text-[40px] font-bold text-white leading-tight mb-4">Your call is booked.</h3>
      <p className="text-[18px] text-white/85 mb-2">{formatBookedSlot(booking.start, timeZone)}</p>
      <p className="text-[15px] text-white/60 mb-6">{timeZoneLabel(timeZone)}</p>
      <p className="text-[17px] text-white/75 max-w-lg">
        A confirmation with the meeting link is on its way to <span className="text-white font-semibold break-words">{booking.email}</span>. You can reschedule or cancel from that email.
      </p>
    </div>
  );
}

export default function Contact() {
  const timeZone = visitorTimeZone();
  const [project] = useState(projectFromUrl);
  const [details, setDetails] = useState({ name: "", email: "" });
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);
  const [availability, loadAvailability] = useAvailableDays(timeZone);
  const sectionRef = useRef(null);
  const confirmationRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        loadAvailability();
      },
      { rootMargin: PRELOAD_MARGIN }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [loadAvailability]);

  useEffect(() => {
    if (booking) confirmationRef.current?.focus();
  }, [booking]);

  const updateDetail = (field) => (event) => {
    setDetails((current) => ({ ...current, [field]: event.target.value }));
    setError("");
  };

  const selectDate = (date) => {
    setSelectedDate(date);
    setSelectedSlot("");
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    const invalid = validateBookingDetails(details);
    if (invalid) return setError(invalid);
    if (!selectedSlot) return setError("Please choose a time for the call.");
    setSubmitting(true);
    setError("");
    try {
      await bookCall({ ...details, start: selectedSlot, timeZone, project });
      setBooking({ start: selectedSlot, email: details.email.trim() });
    } catch (bookingError) {
      setError(bookingError.message);
      if (bookingError instanceof SlotUnavailableError) {
        setSelectedSlot("");
        loadAvailability();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" ref={sectionRef} className="py-12 md:py-16">
      <div className="mx-auto max-w-container px-5 sm:px-8 lg:px-16">
        <div className="mb-14 flex flex-col gap-5 md:flex-row md:items-center md:gap-12">
          <h2 className="inline-block self-start whitespace-nowrap rounded-pill bg-saffron px-6 py-2 font-display text-[22px] font-bold text-white">Book a Call</h2>
          <p className="max-w-2xl text-[18px] leading-relaxed text-white/70">
            One hour with Sachmeet. Pick a time that suits you; we’ll cover the details on the call.
          </p>
        </div>
        <div
          className="grid grid-cols-1 gap-12 rounded-card p-6 sm:p-10 md:p-14 lg:grid-cols-[1fr_1.5fr] lg:gap-16"
          style={{ background: "#2D1B69", backgroundImage: "radial-gradient(ellipse 60% 80% at 90% 50%, rgba(74,47,154,0.6) 0%, transparent 70%)" }}
        >
          <aside className="min-w-0">
            <h3 className="mb-5 font-display text-[32px] md:text-[40px] font-bold text-white leading-tight">A {CALL_LENGTH_MINUTES}-minute video call.</h3>
            <p className="mb-6 text-[17px] leading-relaxed text-white/75">
              Bring a product idea, an existing app or a workflow you want to improve. No forms to fill in beforehand.
            </p>
            {project && <p className="mb-6 text-[15px] text-white/70">About: <span className="text-white font-semibold">{project}</span></p>}
            <ul className="space-y-2 text-[15px] text-white/70 mb-8">
              <li>Google Meet link in your confirmation email</li>
              <li>Times shown in {timeZoneLabel(timeZone)}</li>
              <li>Reschedule or cancel from the email</li>
            </ul>
            <p className="text-[15px] text-white/60">Prefer email? <EmailContact className="text-saffron-core font-semibold break-words" /></p>
          </aside>

          <div className="min-w-0">
            {booking ? (
              <BookedConfirmation booking={booking} timeZone={timeZone} confirmationRef={confirmationRef} />
            ) : (
              <form onSubmit={submit} aria-label="Book a call" noValidate className="min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="booking-name" className="block mb-2 text-[14px] font-medium text-white/85">Name</label>
                    <input id="booking-name" name="name" autoComplete="name" required maxLength={120} value={details.name} onChange={updateDetail("name")} className={fieldClassName} placeholder="Your name" />
                  </div>
                  <div>
                    <label htmlFor="booking-email" className="block mb-2 text-[14px] font-medium text-white/85">Work email</label>
                    <input id="booking-email" name="email" type="email" autoComplete="email" required maxLength={254} value={details.email} onChange={updateDetail("email")} className={fieldClassName} placeholder="you@company.com" />
                  </div>
                </div>

                <fieldset className="mt-8 min-w-0">
                  <legend className="mb-3 text-[14px] font-medium text-white/85">Choose a time</legend>
                  <SlotPicker
                    availability={availability}
                    selectedDate={selectedDate}
                    selectedSlot={selectedSlot}
                    onSelectDate={selectDate}
                    onSelectSlot={(slot) => { setSelectedSlot(slot); setError(""); }}
                    onRetry={loadAvailability}
                    timeZone={timeZone}
                  />
                </fieldset>

                {error && <p role="alert" className="mt-5 text-saffron-core">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-8 w-full sm:w-auto rounded-pill bg-saffron px-9 py-4 font-display text-[17px] font-semibold text-white hover:bg-saffron-light disabled:opacity-60 disabled:cursor-wait"
                >
                  {submitting ? "Booking…" : "Book my call"}
                </button>
                <p className="mt-4 text-[13px] text-white/55">
                  Booking is handled by Cal.com. See <a href="/privacy/" className="underline">privacy and booking information</a>.
                </p>
              </form>
            )}
            <DirectContactOptions />
          </div>
        </div>
      </div>
    </section>
  );
}
