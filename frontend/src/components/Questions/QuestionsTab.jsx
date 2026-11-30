import AttemptForm from './AttemptForm';
import QuestionsTable from './QuestionsTable';

export default function QuestionsTab() {
  return (
    <section id="questions" className="panel" role="tabpanel">
      <div className="section-intro">
        <p className="eyebrow">Spaced repetition tracker</p>
        <h1>Log the work. Let the interval grow.</h1>
        <p>Each attempt recalculates the next review using a simplified SM-2 schedule.</p>
      </div>

      <AttemptForm />
      <QuestionsTable />
    </section>
  );
}
