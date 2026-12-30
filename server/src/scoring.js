// answers is an object like { questionId: chosenOptionIndex }
export function scoreAnswers(questions, answers) {
  let score = 0;
  for (const question of questions) {
    if (answers?.[question.id] === question.correct_index) score += 1;
  }
  return { score, total: questions.length };
}
