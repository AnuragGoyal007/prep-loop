import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { scheduler } from '../../utils/api';
import {
  DAYS,
  formatDisplayTime,
  getEndTimeDisplay,
  isSessionPast,
  samePerson,
  timeToMinutes
} from '../../utils/scheduler';

export default function BookingsTable() {
  const {
    currentUser,
    bookingsList,
    setBookingsList,
    slotsList,
    openFeedback,
    loadScheduler
  } = useApp();

  const { showToast } = useToast();

  const myBookings = useMemo(() => {
    if (!currentUser || !currentUser.name) return [];

    const activeList = [];
    bookingsList.forEach((booking) => {
      const slotId = String(booking.slotId?._id || booking.slotId || '');
      const slot = slotsList.find((s) => String(s.id || s._id) === slotId);

      if (slot) {
        const isHost = samePerson(slot.hostName, currentUser.name);
        const isRequester = samePerson(booking.requesterName, currentUser.name);
        if (isHost || isRequester) {
          activeList.push({ booking, slot, isHost });
        }
      }
    });

    // Sort by day, then time
    activeList.sort((a, b) => {
      const dayDiff = DAYS.indexOf(a.slot.day) - DAYS.indexOf(b.slot.day);
      if (dayDiff !== 0) return dayDiff;
      return timeToMinutes(a.slot.time) - timeToMinutes(b.slot.time);
    });

    return activeList;
  }, [currentUser, bookingsList, slotsList]);

  const handleMarkDone = async (bookingId) => {
    const item = myBookings.find((b) => (b.booking.id === bookingId || b.booking._id === bookingId));
    if (item && item.slot) {
      const isPast = isSessionPast(item.slot.day, item.slot.time, item.slot.duration);
      if (!isPast) {
        const endTime = getEndTimeDisplay(item.slot.time, item.slot.duration);
        showToast(`Cannot mark done yet. This session concludes on ${item.slot.day} at ${endTime}.`);
        return;
      }
    }

    try {
      const res = await scheduler.markDone(bookingId);
      if (res && res.success) {
        setBookingsList((prev) =>
          prev.map((b) =>
            (b.id === bookingId || b._id === bookingId) ? { ...b, status: 'done' } : b
          )
        );
        showToast('Session marked done. Add feedback when ready.');
      }
    } catch {
      showToast('Error marking session done.');
    } finally {
      loadScheduler();
    }
  };

  const handleCancel = async (bookingId, isHost) => {
    try {
      const res = await scheduler.cancelBooking(bookingId);
      if (res && res.success) {
        setBookingsList((prev) =>
          prev.map((b) =>
            (b.id === bookingId || b._id === bookingId) ? { ...b, status: 'cancelled' } : b
          )
        );
        showToast(isHost ? 'Booking rejected and slot is open again.' : 'Meeting cancelled and slot is open again.');
      }
    } catch {
      showToast('Error cancelling session.');
    } finally {
      loadScheduler();
    }
  };

  return (
    <section className="card table-card" aria-labelledby="bookings-title">
      <div className="card-heading">
        <div>
          <p className="eyebrow">Your sessions</p>
          <h2 id="bookings-title">My bookings</h2>
        </div>
        <span id="booking-total" className="data-note">
          {currentUser
            ? `${myBookings.length} session${myBookings.length === 1 ? '' : 's'}`
            : 'sign in to view your bookings'}
        </span>
      </div>

      <div id="bookings-table-wrap">
        {!currentUser ? (
          <div className="empty-state">Sign in to view and manage your booked sessions.</div>
        ) : myBookings.length === 0 ? (
          <div className="empty-state">
            No bookings yet. Find an open slot above or offer one to start practicing!
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Time</th>
                  <th>Role</th>
                  <th>With</th>
                  <th>Status</th>
                  <th>Feedback</th>
                </tr>
              </thead>
              <tbody>
                {myBookings.map(({ booking, slot, isHost }) => {
                  const bookingId = booking.id || booking._id;
                  const displayTime = formatDisplayTime(slot.time);
                  const duration = slot.duration ? ` (${slot.duration}m)` : '';
                  const otherPerson = isHost ? booking.requesterName : slot.hostName;
                  const roleText = isHost ? 'Host' : 'Requester';
                  const isPast = isSessionPast(slot.day, slot.time, slot.duration);
                  const fb = booking.feedback;

                  return (
                    <tr key={bookingId}>
                      <td className="mono">{slot.day}</td>
                      <td className="mono">
                        <strong>{displayTime}</strong>
                        {duration}
                        {slot.topic && <div className="topic-sub">{slot.topic}</div>}
                      </td>
                      <td>{roleText}</td>
                      <td>{otherPerson}</td>
                      <td>
                        <span className={`pill ${booking.status}`}>{booking.status}</span>
                      </td>
                      <td>
                        {booking.status === 'confirmed' && (
                          <div style={{ display: 'inline-flex', gap: '6px' }}>
                            {isHost ? (
                              <>
                                {isPast ? (
                                  <button
                                    className="table-button"
                                    type="button"
                                    onClick={() => handleMarkDone(bookingId)}
                                  >
                                    Mark done
                                  </button>
                                ) : (
                                  <button
                                    className="table-button is-disabled"
                                    type="button"
                                    disabled
                                    title={`Meeting scheduled for ${slot.day} ${displayTime}. You can mark it done after ${getEndTimeDisplay(slot.time, slot.duration)}.`}
                                  >
                                    Mark done (Pending)
                                  </button>
                                )}
                                <button
                                  className="table-button reject-button"
                                  type="button"
                                  onClick={() => handleCancel(bookingId, true)}
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <button
                                className="table-button reject-button"
                                type="button"
                                onClick={() => handleCancel(bookingId, false)}
                              >
                                Cancel meeting
                              </button>
                            )}
                          </div>
                        )}

                        {booking.status === 'done' && !fb && (
                          <button
                            className="table-button"
                            type="button"
                            onClick={() => openFeedback(bookingId)}
                          >
                            Add feedback
                          </button>
                        )}

                        {fb && (
                          <div className="feedback-summary">
                            <span className="mono">
                              {fb.communication}/{fb.problemSolving}/{fb.codeQuality}
                            </span>
                            {fb.comment && <span className="feedback-comment">{fb.comment}</span>}
                          </div>
                        )}

                        {booking.status === 'cancelled' && (
                          <span style={{ color: 'var(--subtle)', fontSize: '12px' }}>Cancelled</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
