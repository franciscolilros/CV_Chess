export type StatsData = {
  games: number;
  wins: number;
  losses: number;
  draws: number;
  currentStreak: number;
  bestStreak: number;
  totalMoves: number;
};

const STORAGE_KEY = 'portfolio-stats-v1';

const emptyStats = (): StatsData => ({
  games: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  currentStreak: 0,
  bestStreak: 0,
  totalMoves: 0,
});

export class GameStats {
  private data: StatsData;

  constructor() {
    this.data = this.read();
  }

  get snapshot(): Readonly<StatsData> {
    return this.data;
  }

  record(result: 'win' | 'loss' | 'draw', moves: number) {
    this.data.games++;
    this.data.totalMoves += Math.max(0, Math.round(moves));
    if (result === 'win') {
      this.data.wins++;
      this.data.currentStreak++;
      if (this.data.currentStreak > this.data.bestStreak) {
        this.data.bestStreak = this.data.currentStreak;
      }
    } else if (result === 'loss') {
      this.data.losses++;
      this.data.currentStreak = 0;
    } else {
      this.data.draws++;
      this.data.currentStreak = 0;
    }
    this.save();
  }

  private read(): StatsData {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      if (!raw || typeof raw !== 'object') return emptyStats();
      return {
        games: Number(raw.games) || 0,
        wins: Number(raw.wins) || 0,
        losses: Number(raw.losses) || 0,
        draws: Number(raw.draws) || 0,
        currentStreak: Number(raw.currentStreak) || 0,
        bestStreak: Number(raw.bestStreak) || 0,
        totalMoves: Number(raw.totalMoves) || 0,
      };
    } catch {
      return emptyStats();
    }
  }

  private save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {}
  }
}
