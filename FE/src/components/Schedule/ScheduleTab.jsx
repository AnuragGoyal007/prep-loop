import { useState } from 'react';
import { useToast } from '../../context/ToastContext';
import { formatDisplayTime } from '../../utils/scheduler';
import OfferSlotForm from './OfferSlotForm';
import WeeklyGrid from './WeeklyGrid';
import BookingsTable from './BookingsTable';

export default function ScheduleTab() {
  const { showToast } = useToast();
  const [isOfferOpen, setIsOfferOpen] = useState(false);
  const [formDay, setFormDay] = useState('Mon');
  const [formTime, setFormTime] = useState('10:00');

  const handleSelectEmptyCell = (day, time) => {
    setFormDay(day);
    setFormTime(time);
    setIsOfferOpen(true);
    showToast(`Selected ${day} at ${formatDisplayTime(time)}. Customize & submit.`);
  };

  return (
    <section id="schedule" className="panel" role="tabpanel">
      <div className="section-intro">
        <p className="eyebrow">Peer mock interviews</p>
        <h1>Put practice on the calendar.</h1>
        <p>
          Offer a session or book an open slot. You can select any custom time or click a grid cell directly.
        </p>
      </div>

      {/* Collapsible Slot Offering Form */}
      <OfferSlotForm
        isOpen={isOfferOpen}
        setIsOpen={setIsOfferOpen}
        formDay={formDay}
        setFormDay={setFormDay}
        formTime={formTime}
        setFormTime={setFormTime}
      />

      {/* 7-Day Availability Grid */}
      <WeeklyGrid onSelectEmptyCell={handleSelectEmptyCell} />

      {/* User Bookings Table */}
      <BookingsTable />
    </section>
  );
}
