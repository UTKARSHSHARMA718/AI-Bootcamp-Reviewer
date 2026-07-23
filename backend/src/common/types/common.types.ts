export type TranscriptRoleTypes = 'user' | 'bot';

export type Transcript = {
  role: TranscriptRoleTypes;
  bot: string;
  message: string;
  time: number;
  endTime: number;
  secondsFromStart: number;
  duration: number;
  source: string;
};
