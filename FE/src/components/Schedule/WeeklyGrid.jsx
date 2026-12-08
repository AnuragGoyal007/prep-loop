import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
  const shouldReduceMotion = useReducedMotion();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pendingSlotIds, setPendingSlotIds] = useState(() => new Set());
  const [confirmedSlotId, setConfirmedSlotId] = useState(null);

  const bookingInFlightRef = useRef(new Set());
  const slotRefs = useRef(new Map());
  const confirmedTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (confirmedTimerRef.current) {
        clearTimeout(confirmedTimerRef.current);
      }
    };
  }, []);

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

  const clearPendingSlot = (slotId) => {
    bookingInFlightRef.current.delete(slotId);
    setPendingSlotIds((prev) => {
      if (!prev.has(slotId)) return prev;
      const next = new Set(prev);
      next.delete(slotId);
      return next;
    });
  };

  const restoreFocusToSlot = (slotId) => {
    requestAnimationFrame(() => {
      const el = slotRefs.current.get(slotId);
      if (!el) return;
      const openBtn = el.querySelector('.book-btn');
      if (openBtn) {
        openBtn.focus({ preventScroll: true });
      } else {
        el.focus({ preventScroll: true });
      }
    });
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    const ok = await loadScheduler();
    setIsRefreshing(false);
    showToast(
      ok
        ? 'Refreshed schedule availability from database.'
        : 'Could not refresh schedule availability.'
    );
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
    if (bookingInFlightRef.current.has(slotId)) {
      return;
    }

    const existingBooking = slotBookingsMap.get(slotId);
    if (slot.isBooked || existingBooking) {
      showToast('That slot has already been booked.');
      return;
    }

    if (personHasConflict({ slots: slotsList, bookings: bookingsList }, currentUser.name, slot.day, slot.time)) {
      showToast(`You already have a session on ${slot.day} at ${formatDisplayTime(slot.time)}.`);
      return;
    }

    bookingInFlightRef.current.add(slotId);
    setPendingSlotIds((prev) => new Set(prev).add(slotId));

    const getWasSlotFocused = () => {
      const slotEl = slotRefs.current.get(slotId);
      return Boolean(
        slotEl && document.activeElement && slotEl.contains(document.activeElement)
      );
    };

    try {
      const res = await scheduler.bookSlot(slotId, currentUser.name);
      const wasSlotFocused = getWasSlotFocused();

      if (res && res.success && res.data) {
        const confirmedId = String(res.data._id || res.data.id || `bk_${Date.now()}`);
        const confirmedBooking = {
          ...res.data,
          id: confirmedId,
          _id: confirmedId,
          slotId,
          requesterName: res.data.requesterName || currentUser.name,
          status: res.data.status || 'confirmed'
        };

        clearPendingSlot(slotId);

        setSlotsList((prev) =>
          prev.map((s) => (String(s._id || s.id) === slotId ? { ...s, isBooked: true } : s))
        );
        setBookingsList((prev) => {
          const exists = prev.some((b) => String(b.id || b._id) === confirmedId);
          return exists ? prev : [...prev, confirmedBooking];
        });

        setConfirmedSlotId(slotId);
        if (confirmedTimerRef.current) {
          clearTimeout(confirmedTimerRef.current);
        }
        confirmedTimerRef.current = setTimeout(() => {
          setConfirmedSlotId((prev) => (prev === slotId ? null : prev));
        }, 2200);

        showToast(`Booked ${slot.hostName}’s ${slot.day} ${formatDisplayTime(slot.time)} session.`);

        if (wasSlotFocused) {
          restoreFocusToSlot(slotId);
        }

        await loadScheduler();
        return;
      }

      clearPendingSlot(slotId);
      showToast(res?.error || 'Could not book slot. Refreshing availability.');
      await loadScheduler();
      if (wasSlotFocused) {
        restoreFocusToSlot(slotId);
      }
    } catch (err) {
      const wasSlotFocused = getWasSlotFocused();
      console.warn('Booking sync error:', err);
      clearPendingSlot(slotId);
      showToast(err?.message || 'Could not book slot. Refreshing availability.');
      await loadScheduler();
      if (wasSlotFocused) {
        restoreFocusToSlot(slotId);
      }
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
                        const isPending = pendingSlotIds.has(slotId);
                        const isJustConfirmed = confirmedSlotId === slotId;

                        const setSlotRef = (el) => {
                          if (el) {
                            slotRefs.current.set(slotId, el);
                          } else {
                            slotRefs.current.delete(slotId);
                          }
                        };

                        if (!isTaken && !isMySlot) {
                          return (
                            <div
                              key={slotId}
                              ref={setSlotRef}
                              tabIndex={-1}
                              data-slot-id={slotId}
                              aria-busy={isPending}
                              className={`slot-offer is-open ${isPending ? 'is-pending' : ''}`}
                            >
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
                                className={`slot-action-btn book-btn ${isPending ? 'is-pending' : ''}`}
                                type="button"
                                aria-disabled={isPending}
                                onClick={() => {
                                  if (!isPending) handleBook(slot);
                                }}
                                aria-label={
                                  isPending
                                    ? `Booking ${slot.hostName}’s slot at ${displayTime}`
                                    : `Book ${slot.hostName}’s slot at ${displayTime}`
                                }
                              >
                                {isPending ? (
                                  <span className="slot-pending-label">
                                    {shouldReduceMotion ? (
                                      <span className="slot-pending-dot" aria-hidden="true" />
                                    ) : (
                                      <motion.span
                                        className="slot-pending-dot"
                                        aria-hidden="true"
                                        initial={{ opacity: 1 }}
                                        animate={{ opacity: [1, 0.45, 1] }}
                                        transition={{
                                          duration: 0.9,
                                          repeat: Infinity,
                                          ease: 'easeInOut'
                                        }}
                                      />
                                    )}
                                    Booking…
                                  </span>
                                ) : (
                                  'Book'
                                )}
                              </button>
                            </div>
                          );
                        }

                        if (!isTaken && isMySlot) {
                          return (
                            <div key={slotId} ref={setSlotRef} tabIndex={-1} data-slot-id={slotId} className="slot-offer is-mine">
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
                            <motion.div
                              key={slotId}
                              ref={setSlotRef}
                              tabIndex={-1}
                              data-slot-id={slotId}
                              aria-label={`Booked session with ${otherPerson} at ${displayTime}`}
                              className={`slot-offer is-booked-mine ${
                                isJustConfirmed ? 'is-just-confirmed' : ''
                              }`}
                              initial={
                                isJustConfirmed && !shouldReduceMotion
                                  ? { opacity: 0.82, scale: 0.96 }
                                  : false
                              }
                              animate={{ opacity: 1, scale: 1 }}
                              transition={
                                shouldReduceMotion
                                  ? { duration: 0 }
                                  : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
                              }
                            >
                              <div className="slot-cell-header">
                                <span className="slot-badge-booked">Booked</span>
                                <span className="slot-duration-pill">{duration}</span>
                              </div>
                              <span className="slot-peer" title={`With ${otherPerson}`}>
                                w/ {otherPerson}
                              </span>
                              <span className="slot-role-tag">{roleText}</span>
                            </motion.div>
                          );
                        }

                        return (
                          <div
                            key={slotId}
                            ref={setSlotRef}
                            tabIndex={-1}
                            data-slot-id={slotId}
                            className="slot-offer is-booked"
                          >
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
