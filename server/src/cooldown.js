export const COOLDOWN_SECONDS = 10 * 60;

// lastAttempt is { passed, age_seconds }, or undefined when there was no attempt
export function secondsUntilRetake(lastAttempt, cooldownSeconds = COOLDOWN_SECONDS) {
  if (!lastAttempt || lastAttempt.passed) return 0;
  return Math.max(0, Math.ceil(cooldownSeconds - lastAttempt.age_seconds));
}
