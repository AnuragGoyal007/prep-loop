import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useToast } from '../../context/ToastContext';
import { scheduler } from '../../utils/api';
import {
  DAYS,
  normalizeTime,
  formatDisplayTime,
  hasOfferedSlot,
  personHasConflict
} from '../../utils/scheduler';

export default function OfferSlotForm({
  isOpen,
  setIsOpen,
  formDay,
  setFormDay,
  formTime,
  setFormTime
}) {
  const { currentUser, slotsList, setSlotsList, bookingsList, loadScheduler, openAuth } = useApp();
  const { showToast } = useToast();

  const [duration, setDuration] = useState('60');
  const [topic, setTopic] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const presets = ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '20:00'];

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentUser || !currentUser.name) {
      showToast('Please sign in or enter your profile name before offering a slot.');
      openAuth('login');
      return;
    }

    if (!formDay || !formTime) {
      showToast('Please specify both day and time.');
      return;
    }

    const normalizedTime = normalizeTime(formTime);

    if (hasOfferedSlot(slotsList, currentUser.name, formDay, normalizedTime)) {
      showToast(`You already offered a slot on ${formDay} at ${formatDisplayTime(normalizedTime)}.`);
      return;
    }

    if (personHasConflict({ slots: slotsList, bookings: bookingsList }, currentUser.name, formDay, normalizedTime)) {
      showToast(`You already have a booked session on ${formDay} at ${formatDisplayTime(normalizedTime)}.`);
      return;
    }

    setIsSubmitting(true);
    const durNum = Number(duration) || 60;
    const trimmedTopic = topic.trim();

    // Optimistic local slot
    const tempId = 'temp_' + Date.now();
    const optimisticSlot = {
      id: tempId,
      _id: tempId,
      day: formDay,
      time: normalizedTime,
      duration: durNum,
      topic: trimmedTopic,
      tag: trimmedTopic || 'DSA',
      hostName: currentUser.name,
      createdAt: Date.now(),
      isBooked: false
    };

    setSlotsList((prev) => [...prev, optimisticSlot]);
    setTopic('');

    try {
      const res = await scheduler.createSlot({
        hostName: currentUser.name,
        day: formDay,
        time: normalizedTime,
        duration: durNum,
        topic: trimmedTopic,
        tag: trimmedTopic || 'DSA',
        link: ''
      });

      if (res && res.success && res.data) {
        const serverSlot = {
          ...res.data,
          id: String(res.data._id || res.data.id),
          _id: String(res.data._id || res.data.id)
        };
        setSlotsList((prev) =>
          prev.map((s) => (s.id === tempId ? serverSlot : s))
        );
        showToast(`Added open slot for ${formDay} at ${formatDisplayTime(normalizedTime)}!`);
      } else {
        showToast(`Added slot locally (${res?.error || 'Offline mode'})`);
      }
    } catch {
      showToast(`Added open slot for ${formDay} at ${formatDisplayTime(normalizedTime)}!`);
    } finally {
      setIsSubmitting(false);
      loadScheduler();
    }
  };

  return (
    <section className="offer-section">
      <button
        id="offer-toggle"
        className="offer-toggle"
        type="button"
        aria-expanded={isOpen}
        aria-controls="offer-form"
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {isOpen ? '− Hide slot form' : '+ Offer a slot'}
      </button>

      <form id="offer-form" className="offer-form" hidden={!isOpen} onSubmit={handleSubmit}>
        <div className="offer-form-main">
          <label>
            Day
            <select
              name="day"
              required
              value={formDay}
              onChange={(e) => setFormDay(e.target.value)}
            >
              {DAYS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          <label>
            Start time
            <input
              name="time"
              type="time"
              required
              value={formTime}
              onChange={(e) => setFormTime(e.target.value)}
            />
          </label>

          <label>
            Duration
            <select
              name="duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
            >
              <option value="30">30 min</option>
              <option value="45">45 min</option>
              <option value="60">60 min</option>
              <option value="90">90 min</option>
            </select>
          </label>

          <label className="offer-topic-label">
            Focus / Topic <span className="optional">optional</span>
            <input
              name="topic"
              type="text"
              maxLength={80}
              placeholder="e.g. System Design, LeetCode Trees"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </label>

          <div className="offer-submit-col">
            <button className="button slate-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Offering...' : 'Offer slot'}
            </button>
          </div>
        </div>

        <div className="quick-time-presets" aria-label="Quick time selection">
          <span className="preset-label">Quick time presets:</span>
          <div className="preset-chips">
            {presets.map((time) => (
              <button
                key={time}
                type="button"
                className="chip-button"
                data-preset-time={time}
                onClick={() => setFormTime(time)}
              >
                {formatDisplayTime(time)}
              </button>
            ))}
          </div>
        </div>
      </form>
    </section>
  );
}
