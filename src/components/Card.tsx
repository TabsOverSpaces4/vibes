import type { Card as CardType } from '../types';
import './Card.css';

interface CardProps {
  card: CardType;
  onClick: () => void;
  disabled: boolean;
  isMismatch?: boolean;
  index: number;
}

export function Card({ card, onClick, disabled, isMismatch, index }: CardProps) {
  const handleClick = () => {
    if (!disabled && !card.isFlipped && !card.isMatched) {
      onClick();
    }
  };

  const classes = [
    'card',
    card.isFlipped ? 'flipped' : '',
    card.isMatched ? 'matched' : '',
    isMismatch ? 'mismatch' : '',
  ].filter(Boolean).join(' ');

  return (
    <div
      className={classes}
      onClick={handleClick}
      style={{ '--card-index': index } as React.CSSProperties}
    >
      <div className="card-inner">
        <div className="card-front">
          <div className="card-pattern">
            <span className="glitch-text">SYS</span>
          </div>
        </div>
        <div className="card-back">
          <span className="card-symbol">{card.symbol}</span>
          <span className="card-name">{card.name}</span>
        </div>
      </div>
    </div>
  );
}
