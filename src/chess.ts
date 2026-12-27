import { Chess } from 'chess.js';
import { DialoguePool, type MessageRef } from './dialogs';

export type Move = any;
export type BotDifficulty = 'relax' | 'club' | 'serious';
export type MoveQuality = 'brilliant' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';
export type MoveEvaluation = { quality: MoveQuality; cpLoss: number; beforeCp: number; afterCp: number };
export type GameSummary = { result: 'win' | 'loss' | 'draw'; totalMoves: number; history: string[]; counts: Record<MoveQuality, number> };
export type MaterialState = { capturedByWhite: string[]; capturedByBlack: string[]; diff: number };

const DIFFICULTY_KEY = 'portfolio-difficulty-v1';
const PIECE_VALUES: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
const STARTING_COUNTS: Record<string, number> = { p: 8, n: 2, b: 2, r: 2, q: 1 };
const PIECE_ORDER = ['q', 'r', 'b', 'n', 'p'] as const;

const emptyCounts = (): Record<MoveQuality, number> => ({ brilliant: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 });

const EASTER_EGG_MATE_LINE = ['d4', 'f5', 'e4', 'fxe4', 'Nc3', 'Nf6', 'Bg5', 'Nc6', 'Bxf6', 'gxf6', 'Qh5#'];
function isEasterEggMate(history: string[]) {
  return history.length === EASTER_EGG_MATE_LINE.length && EASTER_EGG_MATE_LINE.every((move, i) => history[i] === move);
}

function readDifficulty(): BotDifficulty {
  try {
    const saved = localStorage.getItem(DIFFICULTY_KEY);
    if (saved === 'relax' || saved === 'club' || saved === 'serious') return saved;
  } catch {}
  return 'club';
}

export class ChessGame {
  game: any = null;
  selected: string | null = null;
  destinations: string[] = [];
  lastMove: Move = null;
  since = 0;
  animationDuration = 250;
  thinking = false;
  reactionUntil = 0;
  lastEvaluation: MoveEvaluation | null = null;
  engineReady = false;
  resigned = false;
  difficulty: BotDifficulty = readDifficulty();
  onSelect: () => void = () => {};
  onMove: (move: Move) => void = () => {};
  onMoveEvaluation: (evaluation: MoveEvaluation) => void = () => {};
  onEasterEgg: () => void = () => {};
  onQuickMate: () => void = () => {};
  onResign: () => void = () => {};
  onEngineReady: () => void = () => {};
  private animationLockUntil = 0;
  private dialoguePool = new DialoguePool();
  private botRequestId = 0;
  private activeBotRequestId = 0;
  private pendingResetEval = false;
  private gameNumber = 0;
  private saidBlunderThisGame = false;
  private saidMistakeThisGame = false;
  private saidMiddlegame = false;
  private saidEndgame = false;
  private moveCounts: Record<MoveQuality, number> = emptyCounts();
  private pendingQualityMessage: MessageRef | null = null;
  private pendingSay: (message: MessageRef) => void = () => {};
  private botWorker = new Worker(new URL('./bot.worker.ts', import.meta.url), { type: 'module' });

  constructor() {
    this.botWorker.onmessage = event => {
      const data = event.data;
      if (data?.type === 'ready') {
        this.engineReady = true;
        this.onEngineReady();
        return;
      }
      const { id, move, evaluation } = data;
      if (id !== this.activeBotRequestId || !this.game || this.game.turn() !== 'b' || this.resigned) return;
      this.activeBotRequestId = 0;
      if (evaluation) {
        this.lastEvaluation = evaluation;
        this.moveCounts[evaluation.quality as MoveQuality]++;
        this.pendingQualityMessage = this.pickQualityMessage(evaluation);
        this.onMoveEvaluation(evaluation);
      }
      this.finishBotMove(move, this.pendingSay);
    };
    this.botWorker.onerror = () => {
      if (!this.activeBotRequestId || !this.game || this.game.turn() !== 'b' || this.resigned) return;
      this.activeBotRequestId = 0;
      const fallback = this.game.moves({ verbose: true })[0];
      this.finishBotMove(fallback, this.pendingSay);
    };
  }

  get playing() { return !!this.game; }
  get finished() { return !!this.game && (this.resigned || this.game.game_over()); }
  get view() { return { game: this.game, selected: this.selected, destinations: this.destinations, lastMove: this.lastMove, since: this.since, thinking: this.thinking, reactionUntil: this.reactionUntil }; }

  setDifficulty(difficulty: BotDifficulty) {
    this.difficulty = difficulty;
    try { localStorage.setItem(DIFFICULTY_KEY, difficulty); } catch {}
  }

  private pickQualityMessage(evaluation: MoveEvaluation): MessageRef | null {
    if (evaluation.quality === 'brilliant') return { kind: 'ui', key: 'moveBrilliant' };
    if (evaluation.quality === 'blunder' && !this.saidBlunderThisGame) { this.saidBlunderThisGame = true; return { kind: 'ui', key: 'moveBlunder' }; }
    if (evaluation.quality === 'mistake' && !this.saidMistakeThisGame && this.gameNumber % 2 === 1) { this.saidMistakeThisGame = true; return { kind: 'ui', key: 'moveMistake' }; }
    return null;
  }

  private pickPhaseMessage(): MessageRef | null {
    if (!this.game) return null;
    const history = this.game.history() as string[];
    const board = this.game.board() as ({ type: string; color: string } | null)[][];
    let nonPawnMaterial = 0;
    for (const row of board) {
      for (const cell of row) {
        if (cell && cell.type !== 'k' && cell.type !== 'p') {
          nonPawnMaterial += PIECE_VALUES[cell.type] ?? 0;
        }
      }
    }
    if (!this.saidEndgame && history.length >= 20 && nonPawnMaterial <= 24) {
      this.saidEndgame = true;
      this.saidMiddlegame = true;
      return { kind: 'ui', key: 'phaseEndgame' };
    }
    if (!this.saidMiddlegame && history.length >= 16) {
      this.saidMiddlegame = true;
      return { kind: 'ui', key: 'phaseMiddlegame' };
    }
    return null;
  }

  getMaterialState(): MaterialState {
    const empty: MaterialState = { capturedByWhite: [], capturedByBlack: [], diff: 0 };
    if (!this.game) return empty;
    const remaining: { w: Record<string, number>; b: Record<string, number> } = {
      w: { p: 0, n: 0, b: 0, r: 0, q: 0 },
      b: { p: 0, n: 0, b: 0, r: 0, q: 0 },
    };
    let whiteScore = 0;
    let blackScore = 0;
    const board = this.game.board() as ({ type: string; color: 'w' | 'b' } | null)[][];
    for (const row of board) {
      for (const cell of row) {
        if (!cell || cell.type === 'k') continue;
        remaining[cell.color][cell.type]++;
        const value = PIECE_VALUES[cell.type] ?? 0;
        if (cell.color === 'w') whiteScore += value;
        else blackScore += value;
      }
    }
    const capturedByWhite: string[] = [];
    const capturedByBlack: string[] = [];
    for (const type of PIECE_ORDER) {
      const missingBlack = Math.max(0, STARTING_COUNTS[type] - remaining.b[type]);
      const missingWhite = Math.max(0, STARTING_COUNTS[type] - remaining.w[type]);
      for (let i = 0; i < missingBlack; i++) capturedByWhite.push(type);
      for (let i = 0; i < missingWhite; i++) capturedByBlack.push(type);
    }
    return { capturedByWhite, capturedByBlack, diff: whiteScore - blackScore };
  }

  getSummary(): GameSummary | null {
    if (!this.game) return null;
    const history = this.game.history() as string[];
    const result: GameSummary['result'] = this.resigned
      ? 'loss'
      : this.game.in_checkmate()
        ? (this.game.turn() === 'b' ? 'win' : 'loss')
        : 'draw';
    return { result, totalMoves: Math.ceil(history.length / 2), history, counts: { ...this.moveCounts } };
  }

  resign(say: (message: MessageRef) => void) {
    if (!this.game || this.finished) return;
    this.botRequestId++;
    this.activeBotRequestId = 0;
    this.thinking = false;
    this.selected = null;
    this.destinations = [];
    this.resigned = true;
    say({ kind: 'ui', key: 'resignedMessage' });
    this.onResign();
  }

  start(now: number): MessageRef {
    this.botRequestId++;
    this.activeBotRequestId = 0;
    this.game = new Chess();
    this.since = now;
    this.selected = null;
    this.destinations = [];
    this.lastMove = null;
    this.lastEvaluation = null;
    this.pendingResetEval = true;
    this.gameNumber++;
    this.resigned = false;
    this.saidBlunderThisGame = false;
    this.saidMistakeThisGame = false;
    this.saidMiddlegame = false;
    this.saidEndgame = false;
    this.moveCounts = emptyCounts();
    this.pendingQualityMessage = null;
    this.animationLockUntil = 0;
    this.thinking = false;
    this.reactionUntil = 0;
    this.dialoguePool.reset();
    return this.dialoguePool.next();
  }

  private respond(say: (message: MessageRef) => void) {
    if (!this.game || this.game.turn() !== 'b' || this.resigned) return;
    this.pendingSay = say;
    this.activeBotRequestId = ++this.botRequestId;
    const resetEval = this.pendingResetEval;
    this.pendingResetEval = false;
    this.botWorker.postMessage({
      id: this.activeBotRequestId,
      fen: this.game.fen(),
      history: this.game.history(),
      resetEval,
      difficulty: this.difficulty,
    });
  }

  private finishBotMove(move: Move, say: (message: MessageRef) => void) {
    const qualityMessage = this.pendingQualityMessage;
    this.pendingQualityMessage = null;
    let chosen: Move = null;
    if (this.game && this.game.turn() === 'b' && !this.resigned) {
      try { if (move) chosen = this.game.move(move); } catch {}
      if (!chosen) { const fallback = this.game.moves({ verbose: true })[0]; if (fallback) chosen = this.game.move(fallback); }
    }
    if (chosen) { this.lastMove = chosen; this.onMove(chosen); }
    this.thinking = false;
    if (chosen?.captured) this.reactionUntil = performance.now() + 320;
    this.animationLockUntil = performance.now() + this.animationDuration;
    if (this.game.in_checkmate()) say({ kind: 'ui', key: 'checkmate' });
    else if (this.game.game_over()) say({ kind: 'ui', key: 'draw' });
    else say(qualityMessage ?? this.pickPhaseMessage() ?? this.dialoguePool.next());
  }

  click(event: MouseEvent, k: number, cx: number, top: number, now: number, say: (message: MessageRef) => void) {
    if (now < this.animationLockUntil) return;
    if (!this.game || this.game.turn() !== 'w' || this.finished) return;
    const i = Math.floor(event.clientX / k) - (cx - 48), j = Math.floor(event.clientY / k) - (top + Math.round(Math.sin(now / 800) * 2) + 42);
    if (i < 0 || j < 0 || i >= 96 || j >= 96) return;
    const square = 'abcdefgh'[i / 12 | 0] + (8 - (j / 12 | 0));
    if (this.selected && this.destinations.includes(square)) {
      this.lastMove = this.game.move({ from: this.selected, to: square, promotion: 'q' });
      this.selected = null;
      this.destinations = [];
      this.onMove(this.lastMove);
      this.animationLockUntil = now + this.animationDuration;
      if (this.game.game_over()) {
        this.thinking = false;
        const history = this.game.history() as string[];
        if (this.game.in_checkmate() && isEasterEggMate(history)) {
          this.onEasterEgg();
          say({ kind: 'dialogue', id: 'easter_egg_mate' });
          window.setTimeout(() => say({ kind: 'ui', key: 'easterEggMateStory' }), 3200);
        } else if (this.game.in_checkmate() && history.length <= 8) {
          this.onQuickMate();
          say({ kind: 'dialogue', id: 'easter_egg_quick_mate' });
        } else {
          say({ kind: 'ui', key: this.game.in_checkmate() ? 'playerWon' : 'draw' });
        }
      } else {
        this.thinking = true;
        window.setTimeout(() => this.respond(say), 500);
      }
      return;
    }
    const piece = this.game.get(square);
    this.selected = piece && piece.color === 'w' ? square : null;
    this.destinations = this.selected ? this.game.moves({ square, verbose: true }).map((move: Move) => move.to) : [];
    if (this.selected) this.onSelect();
  }
}
