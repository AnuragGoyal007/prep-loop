import ProfileHorizonCard from './ProfileHorizonCard';
import CsReadinessCard from './CsReadinessCard';
import LeetCodeCard from './LeetCodeCard';
import GfgCard from './GfgCard';
import DueTodayList from './DueTodayList';
import SessionsTodayList from './SessionsTodayList';

export default function DashboardTab() {
  return (
    <section id="dashboard" className="panel is-active" role="tabpanel">
      <div className="section-intro">
        <p className="eyebrow">Your preparation at a glance</p>
        <h1>Keep the loop moving.</h1>
        <p>Review what needs attention, then make time to practice with someone.</p>
      </div>

      <section className="horizon-card profile-card" aria-labelledby="profile-title">
        <ProfileHorizonCard />
      </section>

      <CsReadinessCard />

      <div className="dashboard-columns platform-row">
        <LeetCodeCard />
        <GfgCard />
      </div>

      <div className="dashboard-columns">
        <DueTodayList />
        <SessionsTodayList />
      </div>
    </section>
  );
}
