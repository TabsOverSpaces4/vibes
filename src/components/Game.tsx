import { useState, useEffect, useCallback, useRef } from 'react';
import { Card } from './Card';
import { EntropyBar } from './EntropyBar';
import { Particles } from './Particles';
import { CyberBackground } from './CyberBackground';
import { useAudio } from '../hooks/useAudio';
import type { Card as CardType } from '../types';
import { CARD_SYMBOLS } from '../types';
import './Game.css';

const ENTROPY_DECAY_RATE = 0.5;
const ENTROPY_DECAY_INTERVAL = 100;
const MISMATCH_PENALTY = 5;
const MATCH_REWARD = 10;
const CARD_FLIP_DELAY = 1000;

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function createCards(): CardType[] {
  const cardPairs = CARD_SYMBOLS.flatMap((symbol, index) => [
    { id: index * 2, ...symbol, isFlipped: false, isMatched: false },
    { id: index * 2 + 1, ...symbol, isFlipped: false, isMatched: false },
  ]);
  return shuffleArray(cardPairs);
}

const VOICE_LINES = {
  match: [
    'Pattern synchronized.',
    'Neural link confirmed.',
    'Connection established.',
    'Match detected.',
    'Nodes aligned.',
  ],
  mismatch: [
    'Synchronization failed.',
    'Pattern mismatch.',
    'Connection rejected.',
    'Error detected.',
    'Link unstable.',
  ],
  warning: [
    'Warning: Entropy rising.',
    'System instability detected.',
    'Approaching critical threshold.',
  ],
  critical: [
    'Critical entropy levels!',
    'System failure imminent!',
    'Emergency protocol engaged!',
  ],
};

export function Game() {
  const [cards, setCards] = useState<CardType[]>(createCards);
  const [entropy, setEntropy] = useState(0);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [matches, setMatches] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [mismatchIndices, setMismatchIndices] = useState<number[]>([]);
  const [screenShake, setScreenShake] = useState(false);
  const [particleTrigger, setParticleTrigger] = useState(0);
  const [particleType, setParticleType] = useState<'match' | 'mismatch' | 'ambient'>('ambient');
  const [particlePos, setParticlePos] = useState({ x: 0, y: 0 });

  const lastEntropyWarning = useRef(0);
  const gameContainerRef = useRef<HTMLDivElement>(null);

  const audio = useAudio();

  // Entropy decay over time
  useEffect(() => {
    if (!gameStarted || gameOver || gameWon) return;

    const interval = setInterval(() => {
      setEntropy((prev) => {
        const newEntropy = prev + (ENTROPY_DECAY_RATE * ENTROPY_DECAY_INTERVAL) / 1000;

        // Play warning sounds at thresholds
        if (newEntropy >= 80 && lastEntropyWarning.current < 80) {
          audio.playEntropyCritical();
          audio.speak(VOICE_LINES.critical[Math.floor(Math.random() * VOICE_LINES.critical.length)], 1.3, 0.5);
          lastEntropyWarning.current = 80;
        } else if (newEntropy >= 60 && lastEntropyWarning.current < 60) {
          audio.playEntropyWarning();
          audio.speak(VOICE_LINES.warning[Math.floor(Math.random() * VOICE_LINES.warning.length)], 1.2, 0.7);
          lastEntropyWarning.current = 60;
        } else if (newEntropy >= 40 && lastEntropyWarning.current < 40) {
          audio.playEntropyWarning();
          lastEntropyWarning.current = 40;
        }

        if (newEntropy >= 100) {
          setGameOver(true);
          audio.playGameOver();
          audio.speak('System crash. Neural link terminated.', 0.8, 0.3);
          return 100;
        }
        return newEntropy;
      });
    }, ENTROPY_DECAY_INTERVAL);

    return () => clearInterval(interval);
  }, [gameStarted, gameOver, gameWon, audio]);

  // Check for win condition
  useEffect(() => {
    if (matches === CARD_SYMBOLS.length && !gameOver) {
      setGameWon(true);
      audio.playVictory();
      setTimeout(() => {
        audio.speak('Synchronization complete. All patterns matched. System stabilized.', 1.0, 0.8);
      }, 500);
    }
  }, [matches, gameOver, audio]);

  const triggerScreenShake = useCallback(() => {
    setScreenShake(true);
    setTimeout(() => setScreenShake(false), 500);
  }, []);

  const getCardPosition = useCallback((index: number) => {
    if (!gameContainerRef.current) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const cards = gameContainerRef.current.querySelectorAll('.card');
    const card = cards[index];
    if (!card) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const rect = card.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }, []);

  const handleCardClick = useCallback(
    (index: number) => {
      if (isLocked || gameOver || gameWon) return;
      if (cards[index].isFlipped || cards[index].isMatched) return;
      if (flippedIndices.length >= 2) return;

      if (!gameStarted) {
        setGameStarted(true);
        audio.playStartup();
      } else {
        audio.playCardFlip();
      }

      const newCards = [...cards];
      newCards[index] = { ...newCards[index], isFlipped: true };
      setCards(newCards);

      const newFlippedIndices = [...flippedIndices, index];
      setFlippedIndices(newFlippedIndices);

      if (newFlippedIndices.length === 2) {
        setIsLocked(true);
        const [firstIndex, secondIndex] = newFlippedIndices;
        const firstCard = newCards[firstIndex];
        const secondCard = newCards[secondIndex];

        if (firstCard.symbol === secondCard.symbol) {
          // Match found
          setTimeout(() => {
            audio.playMatch();
            const pos = getCardPosition(firstIndex);
            setParticlePos(pos);
            setParticleType('match');
            setParticleTrigger(t => t + 1);

            // Random voice line
            if (Math.random() > 0.5) {
              audio.speak(VOICE_LINES.match[Math.floor(Math.random() * VOICE_LINES.match.length)], 1.2, 0.7);
            }

            setCards((prev) =>
              prev.map((card, i) =>
                i === firstIndex || i === secondIndex
                  ? { ...card, isMatched: true }
                  : card
              )
            );
            setEntropy((prev) => Math.max(0, prev - MATCH_REWARD));
            setMatches((prev) => prev + 1);
            setFlippedIndices([]);
            setIsLocked(false);
          }, CARD_FLIP_DELAY / 2);
        } else {
          // No match - penalty
          setMismatchIndices([firstIndex, secondIndex]);

          setTimeout(() => {
            audio.playMismatch();
            triggerScreenShake();

            const pos = getCardPosition(firstIndex);
            setParticlePos(pos);
            setParticleType('mismatch');
            setParticleTrigger(t => t + 1);

            // Random voice line
            if (Math.random() > 0.6) {
              audio.speak(VOICE_LINES.mismatch[Math.floor(Math.random() * VOICE_LINES.mismatch.length)], 1.1, 0.6);
            }

            setCards((prev) =>
              prev.map((card, i) =>
                i === firstIndex || i === secondIndex
                  ? { ...card, isFlipped: false }
                  : card
              )
            );
            setEntropy((prev) => {
              const newEntropy = prev + MISMATCH_PENALTY;
              if (newEntropy >= 100) {
                setGameOver(true);
                audio.playGameOver();
                audio.speak('System crash. Neural link terminated.', 0.8, 0.3);
                return 100;
              }
              return newEntropy;
            });
            setFlippedIndices([]);
            setMismatchIndices([]);
            setIsLocked(false);
          }, CARD_FLIP_DELAY);
        }
      }
    },
    [cards, flippedIndices, isLocked, gameOver, gameWon, gameStarted, audio, triggerScreenShake, getCardPosition]
  );

  const restartGame = () => {
    setCards(createCards());
    setEntropy(0);
    setFlippedIndices([]);
    setIsLocked(false);
    setMatches(0);
    setGameOver(false);
    setGameWon(false);
    setGameStarted(false);
    setMismatchIndices([]);
    lastEntropyWarning.current = 0;
    audio.speak('System rebooted. Initializing new session.', 1.0, 0.6);
  };

  return (
    <div
      ref={gameContainerRef}
      className={`game-container ${screenShake ? 'screen-shake' : ''} ${gameOver ? 'game-over-state' : ''}`}
    >
      <CyberBackground intensity={entropy} />
      <Particles trigger={particleTrigger} type={particleType} x={particlePos.x} y={particlePos.y} />

      <header className="game-header">
        <h1 className="game-title">
          <span className="title-glitch" data-text="MEMORY::CORE">
            MEMORY::CORE
          </span>
        </h1>
        <p className="game-subtitle">// NEURAL PATTERN MATCHING PROTOCOL v2.0.77</p>
      </header>

      <EntropyBar entropy={entropy} />

      <div className="game-stats">
        <div className="stat">
          <span className="stat-label">MATCHES</span>
          <span className="stat-value">
            {matches}/{CARD_SYMBOLS.length}
          </span>
        </div>
        <div className="stat">
          <span className="stat-label">STATUS</span>
          <span className={`stat-value ${gameStarted ? 'active' : ''}`}>
            {gameStarted ? 'ACTIVE' : 'STANDBY'}
          </span>
        </div>
        <div className="stat combo-stat">
          <span className="stat-label">ENTROPY</span>
          <span className={`stat-value entropy-value ${entropy >= 80 ? 'critical' : entropy >= 60 ? 'danger' : entropy >= 40 ? 'warning' : ''}`}>
            {Math.round(entropy)}%
          </span>
        </div>
      </div>

      {!gameStarted && !gameOver && !gameWon && (
        <div className="game-message start-message">
          <p className="blink-text">&gt; SELECT FIRST NODE TO INITIALIZE_</p>
          <p className="sub-message">[ CLICK ANY CARD TO BEGIN ]</p>
        </div>
      )}

      <div className={`card-grid ${entropy >= 80 ? 'critical-shake' : ''}`}>
        {cards.map((card, index) => (
          <Card
            key={card.id}
            card={card}
            index={index}
            onClick={() => handleCardClick(index)}
            disabled={isLocked || gameOver || gameWon}
            isMismatch={mismatchIndices.includes(index)}
          />
        ))}
      </div>

      {(gameOver || gameWon) && (
        <div className={`game-overlay ${gameOver ? 'crash' : 'success'}`}>
          <div className="overlay-content">
            {gameOver ? (
              <>
                <div className="crash-visual">
                  <div className="crash-lines"></div>
                </div>
                <h2 className="overlay-title crash-title">
                  <span className="glitch-intense" data-text="SYSTEM CRASH">
                    SYSTEM CRASH
                  </span>
                </h2>
                <p className="overlay-subtitle">
                  <span className="error-code">[ERR_ENTROPY_OVERFLOW]</span>
                  <br />
                  ENTROPY THRESHOLD EXCEEDED
                  <br />
                  NEURAL LINK TERMINATED
                </p>
                <div className="crash-stats">
                  <span>MATCHES: {matches}/{CARD_SYMBOLS.length}</span>
                  <span>FINAL ENTROPY: 100%</span>
                </div>
              </>
            ) : (
              <>
                <div className="success-visual">
                  <div className="success-rings"></div>
                </div>
                <h2 className="overlay-title success-title">
                  <span className="success-text">SYNCHRONIZATION</span>
                  <br />
                  <span className="success-text">COMPLETE</span>
                </h2>
                <p className="overlay-subtitle">
                  <span className="success-code">[SYS_STABILIZED]</span>
                  <br />
                  ALL PATTERNS MATCHED
                  <br />
                  SYSTEM FULLY SYNCHRONIZED
                </p>
                <div className="success-stats">
                  <span>MATCHES: {matches}/{CARD_SYMBOLS.length}</span>
                  <span>FINAL ENTROPY: {Math.round(entropy)}%</span>
                </div>
              </>
            )}
            <button className="restart-btn" onClick={restartGame}>
              {gameOver ? '> REBOOT SYSTEM' : '> INITIATE NEW SESSION'}
            </button>
          </div>
        </div>
      )}

      <footer className="game-footer">
        <p>
          <span className="footer-stat decay">DECAY: +{ENTROPY_DECAY_RATE}%/s</span>
          <span className="footer-divider">|</span>
          <span className="footer-stat mismatch">MISMATCH: +{MISMATCH_PENALTY}%</span>
          <span className="footer-divider">|</span>
          <span className="footer-stat match">MATCH: -{MATCH_REWARD}%</span>
        </p>
      </footer>
    </div>
  );
}
