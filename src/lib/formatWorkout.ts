export function formatRestDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  if (minutes === 0) {
    return `${seconds} ${seconds === 1 ? 'segundo' : 'segundos'}`;
  }

  const minuteText = `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
  if (remainingSeconds === 0) return minuteText;

  return `${minuteText} e ${remainingSeconds} ${remainingSeconds === 1 ? 'segundo' : 'segundos'}`;
}

export function formatRepetitionCount(count: number): string {
  return `${count} ${count === 1 ? 'repetição' : 'repetições'}`;
}

export function parseExerciseDurationSeconds(target: string): number | null {
  const trimmed = target.trim();
  const clock = trimmed.match(/^(\d+):([0-5]\d)$/);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);

  const seconds = trimmed.match(/^(\d+)\s*(?:s|seg(?:undo)?s?)$/i);
  if (seconds) return Number(seconds[1]);

  const minutesAndSeconds = trimmed.match(
    /^(\d+)\s*(?:m|min(?:uto)?s?)\s*(?:e\s*)?(\d+)\s*(?:s|seg(?:undo)?s?)$/i,
  );
  if (minutesAndSeconds) {
    return Number(minutesAndSeconds[1]) * 60 + Number(minutesAndSeconds[2]);
  }

  const minutes = trimmed.match(/^(\d+)\s*(?:m|min(?:uto)?s?)$/i);
  if (minutes) return Number(minutes[1]) * 60;

  return null;
}

export function formatClockDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.ceil(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatTargetRepetitions(target: string): string {
  const trimmed = target.trim();
  const duration = parseExerciseDurationSeconds(trimmed);
  if (duration !== null) return formatRestDuration(duration);

  const sideGoal = trimmed.match(/^(\d+)\s+cada lado$/i);
  if (sideGoal) return `${formatRepetitionCount(Number(sideGoal[1]))} de cada lado`;

  if (/^\d+(?:\s*[-–]\s*\d+)?$/.test(trimmed)) {
    return `${trimmed.replace(/\s*[-–]\s*/, '–')} repetições`;
  }

  return trimmed.replace(/\breps\b/gi, 'repetições');
}
