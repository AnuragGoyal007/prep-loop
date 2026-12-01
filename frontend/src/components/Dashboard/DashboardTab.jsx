import { useRef } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import useVanillaTilt from '../../hooks/useVanillaTilt';
import ProfileHorizonCard from './ProfileHorizonCard';
import CsReadinessCard from './CsReadinessCard';
import LeetCodeCard from './LeetCodeCard';
import GfgCard from './GfgCard';
import DueTodayList from './DueTodayList';
import SessionsTodayList from './SessionsTodayList';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

export default function DashboardTab() {
  const { theme } = useApp();
  const isDark = theme === 'dark';
  const profileCardRef = useRef(null);

  useVanillaTilt(profileCardRef, {
    max: 3.5,
    speed: 500,
    scale: 1.004,
    glare: true,
    maxGlare: isDark ? 0.1 : 0.06
  });

  return (
    <motion.section
      id="dashboard"
      className="panel is-active"
      role="tabpanel"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div className="section-intro" variants={itemVariants}>
        <p className="eyebrow">Your preparation at a glance</p>
        <h1>Keep the loop moving.</h1>
        <p>Review what needs attention, then make time to practice with someone.</p>
      </motion.div>

      <motion.section
        ref={profileCardRef}
        className="horizon-card profile-card tilt-surface"
        aria-labelledby="profile-title"
        variants={itemVariants}
      >
        <ProfileHorizonCard />
      </motion.section>

      <motion.div variants={itemVariants}>
        <CsReadinessCard />
      </motion.div>

      <motion.div className="dashboard-columns platform-row" variants={itemVariants}>
        <LeetCodeCard />
        <GfgCard />
      </motion.div>

      <motion.div className="dashboard-columns" variants={itemVariants}>
        <DueTodayList />
        <SessionsTodayList />
      </motion.div>
    </motion.section>
  );
}
