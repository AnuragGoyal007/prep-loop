export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const DEFAULT_TIMES = ["09:00", "11:00", "13:00", "15:00", "17:00", "19:00"];
export const PRESET_TIMES = [
  "08:00", "09:00", "10:00", "11:00", "12:00", "13:00",
  "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", "20:00", "21:00"
];

// Parses any time string (e.g. "9:00", "14:15", "2:30 PM") into minutes from midnight
export function timeToMinutes(timeStr) {
  if (!timeStr) return 0;
  const s = String(timeStr).trim();

  const isPM = /pm/i.test(s);
  const isAM = /am/i.test(s);
  const clean = s.replace(/[^\d:]/g, "");
  const parts = clean.split(":");
  let hours = parseInt(parts[0], 10) || 0;
  const minutes = parseInt(parts[1], 10) || 0;

  if (isPM && hours < 12) hours += 12;
  if (isAM && hours === 12) hours = 0;

  return Math.max(0, Math.min(23 * 60 + 59, hours * 60 + minutes));
}

// Normalizes a time string to 24-hour HH:MM format
export function normalizeTime(timeStr) {
  const totalMinutes = timeToMinutes(timeStr);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

// Formats time for readable 12-hour display (e.g. "09:00" -> "9:00 AM")
export function formatDisplayTime(timeStr) {
  const totalMinutes = timeToMinutes(timeStr);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const ampm = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;
  const minuteStr = minutes > 0 ? `:${String(minutes).padStart(2, "0")}` : ":00";
  return `${displayHour}${minuteStr} ${ampm}`;
}

// Returns all unique, sorted time slots for the weekly grid rows
export function getAllScheduleTimes(slots) {
  const timeSet = new Set(DEFAULT_TIMES.map(normalizeTime));

  if (Array.isArray(slots)) {
    slots.forEach((slot) => {
      if (slot && slot.time) {
        timeSet.add(normalizeTime(slot.time));
      }
    });
  }

  return Array.from(timeSet).sort((a, b) => timeToMinutes(a) - timeToMinutes(b));
}

// Checks whether a booking is active (not cancelled)
export function isActive(booking) {
  return booking && booking.status !== "cancelled";
}

// Compares two user names case-insensitively
export function samePerson(name1, name2) {
  const a = String(name1 || "").trim().toLowerCase();
  const b = String(name2 || "").trim().toLowerCase();
  return a === b && a.length > 0;
}

// Finds an active booking associated with a specific slot ID
export function slotBooking(bookings, slotId) {
  if (!bookings || !slotId) return null;
  return bookings.find((b) => {
    const bSlotId = String(b.slotId?._id || b.slotId || "");
    const targetId = String(slotId);
    return bSlotId === targetId && isActive(b);
  }) || null;
}

// Checks if a user already has an active session at the given day and time
export function personHasConflict(data, personName, day, time) {
  const slots = data.slots || [];
  const bookings = data.bookings || [];
  const targetNormTime = normalizeTime(time);

  return bookings.some((booking) => {
    if (!isActive(booking)) return false;

    const bSlotId = String(booking.slotId?._id || booking.slotId || "");
    const slot = slots.find((item) => String(item.id || item._id) === bSlotId);

    if (!slot || slot.day !== day || normalizeTime(slot.time) !== targetNormTime) {
      return false;
    }

    const isHost = samePerson(slot.hostName, personName);
    const isRequester = samePerson(booking.requesterName, personName);
    return isHost || isRequester;
  });
}

// Checks if a host has already offered a slot at the same day and time
export function hasOfferedSlot(slots, hostName, day, time) {
  if (!slots) return false;
  const targetNormTime = normalizeTime(time);
  return slots.some((slot) => {
    return samePerson(slot.hostName, hostName) && slot.day === day && normalizeTime(slot.time) === targetNormTime;
  });
}

// Returns short 3-letter weekday name for a date
export function weekdayShort(date = new Date()) {
  const daysArr = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return daysArr[date.getDay()];
}

// Determines if a scheduled weekly session has already ended
export function isSessionPast(day, timeStr, durationMinutes) {
  if (!day || !timeStr) return true;
  const now = new Date();
  const dayMap = { 0: 6, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5 };
  const currentDayIndex = dayMap[now.getDay()];
  const slotDayIndex = DAYS.indexOf(day);

  if (slotDayIndex === -1) return true;

  if (currentDayIndex > slotDayIndex) {
    return true;
  }
  if (currentDayIndex < slotDayIndex) {
    return false;
  }

  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const startMinutes = timeToMinutes(timeStr);
  const dur = parseInt(durationMinutes, 10) || 60;
  const endMinutes = startMinutes + dur;

  return currentMinutes >= endMinutes;
}

// Computes the display end time given a start time and duration in minutes
export function getEndTimeDisplay(timeStr, durationMinutes) {
  const startMinutes = timeToMinutes(timeStr);
  const dur = parseInt(durationMinutes, 10) || 60;
  return formatDisplayTime(startMinutes + dur);
}

export default {
  DAYS,
  DEFAULT_TIMES,
  PRESET_TIMES,
  timeToMinutes,
  normalizeTime,
  formatDisplayTime,
  getEndTimeDisplay,
  getAllScheduleTimes,
  samePerson,
  slotBooking,
  personHasConflict,
  hasOfferedSlot,
  weekdayShort,
  isSessionPast
};
