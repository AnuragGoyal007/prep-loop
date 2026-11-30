import { useApp } from '../../context/AppContext';
import { weekdayShort, samePerson, formatDisplayTime } from '../../utils/scheduler';

export default function SessionsTodayList() {
  const { bookingsList, slotsList, currentUser, switchTab } = useApp();

  const currentDayShort = weekdayShort();
  const userName = currentUser?.name || currentUser?.email || '';

  // Filter bookings for today involving current user
  const todaySessions = bookingsList
    .filter((b) => b.status !== 'cancelled')
    .map((b) => {
      const slot = slotsList.find((s) => String(s.id || s._id) === String(b.slotId));
      if (!slot) return null;

      const isHost = samePerson(slot.hostName, userName);
      const isRequester = samePerson(b.requesterName, userName);

      if (!isHost && !isRequester) return null;
      if (slot.day !== currentDayShort) return null;

      return {
        booking: b,
        slot,
        role: isHost ? 'Host' : 'Guest',
        partner: isHost ? b.requesterName : slot.hostName
      };
    })
    .filter(Boolean);

  return (
    <section className="card sessions-card" aria-labelledby="sessions-title">
      <div className="card-heading">
        <h2 id="sessions-title">
          Sessions today <span id="sessions-count" className="count-badge slate">{todaySessions.length}</span>
        </h2>
        <button type="button" className="text-action" onClick={() => switchTab('schedule')}>
          View schedule
        </button>
      </div>

      <div id="sessions-list" className="compact-list" style={{ marginTop: '12px' }}>
        {todaySessions.length > 0 ? (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '8px' }}>
            {todaySessions.map((item, idx) => (
              <li
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 12px',
                  background: 'var(--surface)',
                  border: '1px solid var(--line)',
                  borderRadius: '8px'
                }}
              >
                <div>
                  <strong style={{ display: 'block', fontSize: '13.5px' }}>
                    {formatDisplayTime(item.slot.time)} &bull; {item.slot.topic || 'Mock Interview'}
                  </strong>
                  <span className="data-note" style={{ fontSize: '11px' }}>
                    {item.role} with {item.partner}
                  </span>
                </div>
                <span className={`pill ${item.booking.status}`}>{item.booking.status}</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state" style={{ padding: '20px 16px' }}>
            No sessions scheduled for today ({currentDayShort}). Book an open slot on the schedule!
          </div>
        )}
      </div>
    </section>
  );
}
