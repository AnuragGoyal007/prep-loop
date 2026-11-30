import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { scheduler } from '../../utils/api';
import {
  DAYS,
  getAllScheduleTimes,
  normalizeTime,
  formatDisplayTime,
  samePerson,
  personHasConflict
} from '../../utils/scheduler';

export default function WeeklyGrid({ onSelectEmptyCell }) {
  const {
    currentUser,
    slotsList,
    setSlotsList,
    bookingsList,
    setBookingsList,
    loadScheduler,
    openAuth
  } = useApp();

  const { showToast } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const allTimes = useMemo(() => getAllScheduleTimes(slotsList), [slotsList]);

  // Active bookings map: slotId -> booking
  const slotBookingsMap = useMemo(() => {
    const map = new Map();
    bookingsList.forEach((b) => {
      if (b.status !== 'cancelled') {
        const sid = String(b.slotId?._id || b.slotId || '');
        if (sid) {
          map.set(sid, b);
        }
      }
    });
    return map;
  }, [bookingsList]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadScheduler();
    setIsRefreshing(false);
    showToast('Refreshed schedule availability from database.');
  };

  const handleBook = async (slot) => {
    if (!currentUser || !currentUser.name) {
      showToast('Please sign in or enter your profile name before booking a slot.');
      openAuth('login');
      return;
    }

    if (samePerson(slot.hostName, currentUser.name)) {
      showToast('You cannot book your own offered slot.');
      return;
    }

    const slotId = String(slot._id || slot.id);
    const existingBooking = slotBookingsMap.get(slotId);
    if (slot.isBooked || existingBooking) {
      showToast('That slot has already been booked.');
      return;
    }

    if (personHasConflict({ slots: slotsList, bookings: bookingsList }, currentUser.name, slot.day, slot.time)) {
      showToast(`You already have a session on ${slot.day} at ${formatDisplayTime(slot.time)}.`);
      return;
    }

    // Optimistic booking update
    const tempBookingId = 'bk_' + Date.now();
    const newBooking = {
      id: tempBookingId,
      _id: tempBookingId,
      slotId: slotId,
      requesterName: currentUser.name,
      status: 'confirmed',
      feedback: null
    };

    setSlotsList((prev) =>
      prev.map((s) => (String(s._id || s.id) === slotId ? { ...s, isBooked: true } : s))
    );
    setBookingsList((prev) => [...prev, newBooking]);
    showToast(`Booked ${slot.hostName}’s ${slot.day} ${formatDisplayTime(slot.time)} session.`);

    try {
      const res = await scheduler.bookSlot(slotId, currentUser.name);
      if (res && res.success && res.data) {
        setBookingsList((prev) =>
          prev.map((b) =>
            b.id === tempBookingId
              ? { ...res.data, id: String(res.data._id || res.data.id), _id: String(res.data._id || res.data.id) }
              : b
          )
        );
      }
    } catch (err) {
      console.warn('Booking sync error:', err);
    } finally {
      loadScheduler();
    }
  };

  const handleRemove = async (slot) => {
    const slotId = String(slot._id || slot.id);
    if (!currentUser || !samePerson(slot.hostName, currentUser.name)) {
      showToast('You can only remove your own slots.');
      return;
    }

    const hasActiveBooking = bookingsList.some((b) => {
      const bSlotId = String(b.slotId?._id || b.slotId || '');
      return bSlotId === slotId && b.status !== 'cancelled';
    });

    if (hasActiveBooking) {
      showToast('This slot is already booked. Please cancel the session first.');
      return;
    }

    setSlotsList((prev) => prev.filter((s) => String(s._id || s.id) !== slotId));
    showToast(`Removed slot for ${slot.day} at ${formatDisplayTime(slot.time)}.`);

    try {
      await scheduler.deleteSlot(slotId);
    } catch (err) {
      console.warn('Slot delete error:', err);
    } finally {
      loadScheduler();
    }
  };

  return (
    <section className="card grid-card" aria-labelledby="grid-title">
      <div className="card-heading">
        <div>
          <p className="eyebrow">Weekly availability</p>
          <h2 id="grid-title">Find a practice partner</h2>
        </div>
        <div className="schedule-heading-actions">
          <button
            type="button"
            id="refresh-schedule-btn"
            className="refresh-slots-btn"
            onClick={handleRefresh}
            disabled={isRefreshing}
            title="Refresh available slots live from database"
          >
            {isRefreshing ? '↻ Refreshing...' : '↻ Refresh slots'}
          </button>
          <span className="data-note">click open cell to offer · all times local</span>
        </div>
      </div>

      <div className="schedule-scroll">
        <div id="schedule-grid" className="schedule-grid" aria-label="Weekly interview availability grid">
          {/* Header Row */}
          <div className="grid-corner grid-header">Time</div>
          {DAYS.map((d) => (
            <div key={d} className="grid-header">
              {d}
            </div>
          ))}

          {/* Time Rows */}
          {allTimes.map((time) => {
            const displayTime = formatDisplayTime(time);

            return (
              <div key={time} style={{ display: 'contents' }}>
                <div className="time-label" title={time}>
                  <span className="time-display">{displayTime}</span>
                  <span className="time-24h">{time}</span>
                </div>

                {DAYS.map((day) => {
                  const matchingSlots = slotsList.filter((s) => {
                    const rawDay = String(s.day || '').trim();
                    const normDay =
                      rawDay.length >= 3
                        ? rawDay.charAt(0).toUpperCase() + rawDay.slice(1, 3).toLowerCase()
                        : rawDay;
                    return (s.day === day || normDay === day) && normalizeTime(s.time) === time;
                  });

                  if (matchingSlots.length === 0) {
                    return (
                      <button
                        key={`${day}_${time}`}
                        className="slot-cell is-empty"
                        type="button"
                        onClick={() => onSelectEmptyCell(day, time)}
                        aria-label={`Offer slot for ${day} at ${displayTime}`}
                        title={`Click to offer a slot on ${day} at ${displayTime}`}
                      >
                        <span className="empty-plus">+</span>
                        <span className="empty-hint">Offer</span>
                      </button>
                    );
                  }

                  return (
                    <div key={`${day}_${time}`} className="slot-cell slot-cell-multi">
                      {matchingSlots.map((slot) => {
                        const slotId = String(slot.id || slot._id);
                        const booking = slotBookingsMap.get(slotId);
                        const isMySlot = currentUser && samePerson(slot.hostName, currentUser.name);
                        const isInvolved =
                          booking &&
                          currentUser &&
                          (isMySlot || samePerson(booking.requesterName, currentUser.name));
                        const duration = slot.duration ? `${slot.duration}m` : '60m';
                        const isTaken = Boolean(booking || slot.isBooked);

                        if (!isTaken && !isMySlot) {
                          return (
                            <div key={slotId} className="slot-offer is-open">
                              <div className="slot-cell-header">
                                <span className="slot-host" title={`Host: ${slot.hostName}`}>
                                  {slot.hostName}
                                </span>
                                <span className="slot-duration-pill">{duration}</span>
                              </div>
                              {slot.topic && (
                                <span className="slot-topic-badge" title={slot.topic}>
                                  {slot.topic}
                                </span>
                              )}
                              <button
                                className="slot-action-btn book-btn"
                                type="button"
                                onClick={() => handleBook(slot)}
                                aria-label={`Book ${slot.hostName}’s slot at ${displayTime}`}
                              >
                                Book
                              </button>
                            </div>
                          );
                        }

                        if (!isTaken && isMySlot) {
                          return (
                            <div key={slotId} className="slot-offer is-mine">
                              <div className="slot-cell-header">
                                <span className="slot-badge-mine">Your slot</span>
                                <span className="slot-duration-pill">{duration}</span>
                              </div>
                              {slot.topic && (
                                <span className="slot-topic-badge" title={slot.topic}>
                                  {slot.topic}
                                </span>
                              )}
                              <button
                                className="slot-action-btn remove-btn"
                                type="button"
                                onClick={() => handleRemove(slot)}
                                title="Remove your open slot"
                                aria-label="Remove slot"
                              >
                                Remove
                              </button>
                            </div>
                          );
                        }

                        if (booking && isInvolved) {
                          const otherPerson = isMySlot ? booking.requesterName : slot.hostName;
                          const roleText = isMySlot ? 'Host' : 'Guest';
                          return (
                            <div key={slotId} className="slot-offer is-booked-mine">
                              <div className="slot-cell-header">
                                <span className="slot-badge-booked">Booked</span>
                                <span className="slot-duration-pill">{duration}</span>
                              </div>
                              <span className="slot-peer" title={`With ${otherPerson}`}>
                                w/ {otherPerson}
                              </span>
                              <span className="slot-role-tag">{roleText}</span>
                            </div>
                          );
                        }

                        return (
                          <div key={slotId} className="slot-offer is-booked">
                            <span className="slot-taken-label">Booked</span>
                            <span className="slot-duration-pill">{duration}</span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
