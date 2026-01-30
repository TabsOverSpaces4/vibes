export interface Card {
  id: number;
  symbol: string;
  name: string;
  isFlipped: boolean;
  isMatched: boolean;
}

export interface GameState {
  cards: Card[];
  entropy: number;
  flippedCards: number[];
  isLocked: boolean;
  matches: number;
  gameOver: boolean;
  gameWon: boolean;
}

// Cyberpunk-themed card symbols
export const CARD_SYMBOLS = [
  { symbol: '⚡', name: 'VOLTAGE' },
  { symbol: '◈', name: 'CRYSTAL' },
  { symbol: '⬡', name: 'HEXNODE' },
  { symbol: '◉', name: 'CORE' },
  { symbol: '⧫', name: 'SHARD' },
  { symbol: '⌬', name: 'CIRCUIT' },
  { symbol: '⎔', name: 'MATRIX' },
  { symbol: '◬', name: 'DELTA' },
];
