export const EVENT_BOOKING_STATUSES = [
  "Confirmed",
  "In Progress",
  "Completed",
  "Cancelled",
];

export const ACTIVE_EVENT_BOOKING_STATUSES = [
  "Confirmed",
  "In Progress",
];

export const CLOSED_EVENT_BOOKING_STATUSES = [
  "Completed",
  "Cancelled",
];

export const EVENT_BOOKING_TRANSITIONS = {
  Confirmed: ["In Progress", "Cancelled"],
  "In Progress": ["Completed"],
  Completed: [],
  Cancelled: [],
};

export const EVENT_BOOKING_ACTIONS = {
  "In Progress": {
    label: "Start event operations",
    description:
      "Record that the confirmed event has entered its operational period.",
  },
  Completed: {
    label: "Complete event",
    description:
      "Record that the event and its teardown operations have been completed.",
  },
  Cancelled: {
    label: "Cancel event booking",
    description:
      "Cancel the confirmed event and release its reserved venue period.",
  },
};

export const EVENT_BOOKING_LIMITS = {
  advanceMonths: 24,
  maximumBufferMinutes: 720,
  defaultSetupMinutes: 60,
  defaultTeardownMinutes: 60,
  assignmentLength: 100,
  notesLength: 2000,
};

export function getEventRecordId(value) {
  if (!value) return "";

  return typeof value === "object"
    ? value._id || ""
    : String(value);
}

export function isEventTime(value) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function eventTimeToMinutes(value) {
  if (!isEventTime(value)) return null;

  const [hours, minutes] = value.split(":").map(Number);

  return hours * 60 + minutes;
}

export function readBufferMinutes(value) {
  const text = String(value).trim();

  if (!/^\d+$/.test(text)) return null;

  const minutes = Number(text);

  if (
    !Number.isSafeInteger(minutes) ||
    minutes < 0 ||
    minutes > EVENT_BOOKING_LIMITS.maximumBufferMinutes
  ) {
    return null;
  }

  return minutes;
}

export function getEventCalendarDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) return "";

  return date.toISOString().slice(0, 10);
}

export function formatEventScheduleTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-LK", {
    timeZone: "Asia/Colombo",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatEventScheduleDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-LK", {
    timeZone: "Asia/Colombo",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatEventDuration(minutes) {
  if (
    !Number.isFinite(minutes) ||
    minutes < 0
  ) {
    return "—";
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  if (!hours) return `${remainder} min`;
  if (!remainder) return `${hours} hr`;

  return `${hours} hr ${remainder} min`;
}

export function calculateEventSchedule(form) {
  const start = eventTimeToMinutes(form.startTime);
  const end = eventTimeToMinutes(form.endTime);

  const setup = readBufferMinutes(form.setupMinutes);
  const teardown = readBufferMinutes(form.teardownMinutes);

  if (
    !form.eventDate ||
    start === null ||
    end === null ||
    end <= start ||
    setup === null ||
    teardown === null
  ) {
    return null;
  }

  const startAt = new Date(
    `${form.eventDate}T${form.startTime}:00+05:30`
  ).getTime();

  const endAt = new Date(
    `${form.eventDate}T${form.endTime}:00+05:30`
  ).getTime();

  if (
    !Number.isFinite(startAt) ||
    !Number.isFinite(endAt)
  ) {
    return null;
  }

  return {
    startAt: new Date(startAt).toISOString(),
    endAt: new Date(endAt).toISOString(),

    reservedFrom: new Date(
      startAt - setup * 60000
    ).toISOString(),

    reservedUntil: new Date(
      endAt + teardown * 60000
    ).toISOString(),

    eventMinutes: end - start,
    reservedMinutes: setup + end - start + teardown,
  };
}