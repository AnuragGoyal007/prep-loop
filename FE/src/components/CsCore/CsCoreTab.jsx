import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { getAllTopics, getTopicsBySubject } from '../../data/csSheetsData';
import SubjectSummaryCards from './SubjectSummaryCards';
import CsToolbar from './CsToolbar';
import TopicList from './TopicList';

export default function CsCoreTab() {
  const { csProgress } = useApp();

  const [subject, setSubject] = useState('all');
  const [status, setStatus] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const allTopics = useMemo(() => getAllTopics(), []);

  const counts = useMemo(() => {
    return {
      all: allTopics.length,
      os: getTopicsBySubject('os').length,
      dbms: getTopicsBySubject('dbms').length,
      cn: getTopicsBySubject('cn').length
    };
  }, [allTopics]);

  const filteredTopics = useMemo(() => {
    return allTopics.filter((topic) => {
      // Subject filter
      if (subject !== 'all' && topic.subject !== subject) {
        return false;
      }

      // Status filter
      const p = csProgress[topic.id] || {};
      if (status === 'completed' && !p.completed) return false;
      if (status === 'pending' && p.completed) return false;
      if (status === 'bookmarked' && !p.bookmarked) return false;
      if (status === 'top-asked' && !topic.isHighFrequency) return false;

      // Difficulty filter
      if (difficulty !== 'all' && topic.difficulty !== difficulty) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = topic.title.toLowerCase().includes(q);
        const matchCat = topic.category.toLowerCase().includes(q);
        const matchDesc = topic.description.toLowerCase().includes(q);
        const matchKey = (topic.keyTakeaways || '').toLowerCase().includes(q);
        if (!matchTitle && !matchCat && !matchDesc && !matchKey) {
          return false;
        }
      }

      return true;
    });
  }, [allTopics, subject, status, difficulty, searchQuery, csProgress]);

  return (
    <section id="cs-core" className="panel" role="tabpanel">
      <div className="section-intro">
        <p className="eyebrow">Striver's (takeUforward) Interview Sheets</p>
        <h1>Master Core CS Fundamentals.</h1>
        <p>
          Track high-frequency interview questions for Operating Systems, DBMS, and Computer Networks with built-in Spaced Repetition.
        </p>
      </div>

      {/* Subject Summary Cards */}
      <SubjectSummaryCards onSelectSubject={(subj) => setSubject(subj)} />

      {/* Filter and Search Toolbar */}
      <CsToolbar
        subject={subject}
        setSubject={setSubject}
        status={status}
        setStatus={setStatus}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        counts={counts}
      />

      {/* Topic Checklist */}
      <TopicList filteredTopics={filteredTopics} totalTopicsCount={allTopics.length} />
    </section>
  );
}
