import './EntropyBar.css';

interface EntropyBarProps {
  entropy: number;
}

export function EntropyBar({ entropy }: EntropyBarProps) {
  const getStatusClass = () => {
    if (entropy >= 80) return 'critical';
    if (entropy >= 60) return 'danger';
    if (entropy >= 40) return 'warning';
    return 'stable';
  };

  const getStatusText = () => {
    if (entropy >= 80) return 'CRITICAL';
    if (entropy >= 60) return 'DANGER';
    if (entropy >= 40) return 'WARNING';
    return 'STABLE';
  };

  return (
    <div className="entropy-container">
      <div className="entropy-header">
        <span className="entropy-label">SYSTEM ENTROPY</span>
        <span className={`entropy-status ${getStatusClass()}`}>
          [{getStatusText()}]
        </span>
      </div>
      <div className="entropy-bar-wrapper">
        <div className="entropy-bar">
          <div
            className={`entropy-fill ${getStatusClass()}`}
            style={{ width: `${Math.min(entropy, 100)}%` }}
          />
          <div className="entropy-scanline" />
        </div>
        <span className="entropy-value">{Math.round(entropy)}%</span>
      </div>
      <div className="entropy-markers">
        <span>0</span>
        <span>25</span>
        <span>50</span>
        <span>75</span>
        <span>100</span>
      </div>
    </div>
  );
}
