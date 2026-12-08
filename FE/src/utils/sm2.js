// SM-2 Spaced Repetition Algorithm Implementation
export function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function today() {
  return formatDate(new Date());
}

export function addDays(dateString, days) {
  const date = new Date(dateString + "T00:00:00");
  date.setDate(date.getDate() + Number(days));
  return formatDate(date);
}

export function recalculate(question, correct, timeTaken, attemptDate = today()) {
  const oldEase = Number(question.easeFactor) || 2.5;
  const oldInterval = Number(question.interval) || 0;
  const oldRepetition = Number(question.repetition) || 0;

  let newEase = oldEase + (correct ? 0.1 : -0.2);
  if (newEase < 1.3) {
    newEase = 1.3;
  }
  const easeFactor = Math.round(newEase * 100) / 100;

  let interval;
  let repetition = correct ? oldRepetition + 1 : 0;

  if (correct) {
    if (oldInterval === 0 || oldRepetition === 0) {
      interval = 1;
    } else if (oldRepetition === 1) {
      interval = 6;
    } else {
      interval = Math.round(oldInterval * easeFactor);
    }
  } else {
    interval = 1;
  }

  const nextReviewDate = addDays(attemptDate, interval);

  const history = Array.isArray(question.history) ? [...question.history] : [];
  history.push({
    date: attemptDate,
    correct: Boolean(correct),
    timeTaken: Number(timeTaken) || 0
  });

  return {
    ...question,
    easeFactor,
    interval,
    repetition,
    nextReviewDate,
    history
  };
}

export function newQuestion(params) {
  const date = params.date || today();
  const initialQuestion = {
    id: params.id,
    topic: params.topic,
    tag: params.tag || "DSA",
    difficulty: params.difficulty || "medium",
    easeFactor: 2.5,
    interval: 0,
    repetition: 0,
    nextReviewDate: date,
    history: []
  };

  return recalculate(initialQuestion, params.correct, params.timeTaken, date);
}

export default {
  formatDate,
  today,
  addDays,
  recalculate,
  newQuestion
};
