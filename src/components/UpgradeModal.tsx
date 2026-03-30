import './UpgradeModal.css';

interface Props {
  onClose: () => void;
  trigger?: 'limit' | 'extended' | 'rematch' | 'generic';
}

const SUBTITLES: Record<string, string> = {
  limit: "You've used all your free calls today. Ragers get unlimited calls, longer sessions, and priority matching.",
  extended: "Want more than 5 minutes? Ragers get up to 30 minutes per call.",
  rematch: "Want to call the same person again? That's a Rager-only feature.",
  generic: "Unlock the full RageRoom experience for less than a coffee.",
};

export default function UpgradeModal({ onClose, trigger = 'generic' }: Props) {
  return (
    <>
      <div className="upgrade-backdrop" onClick={onClose} />
      <div className="upgrade-modal">
        <button className="upgrade-close" onClick={onClose}>×</button>

        <div className="upgrade-icon">🔥</div>
        <h2 className="upgrade-title">Upgrade to keep roasting</h2>
        <p className="upgrade-subtitle">{SUBTITLES[trigger]}</p>

        <div className="upgrade-price">
          <span className="price-big">$4.99</span>
          <span className="price-period">/month</span>
        </div>
        <p className="upgrade-cancel-note">Cancel anytime. No contracts. No judgment.</p>

        <ul className="upgrade-features">
          {[
            'Unlimited calls per day',
            'Up to 30 minutes per call',
            'Rematch — call the same person again',
            'Priority queue matching',
            'Rage Stats dashboard',
            'Early access to new features',
          ].map((f, i) => (
            <li key={i}><span className="feature-check">✓</span>{f}</li>
          ))}
        </ul>

        <button className="upgrade-cta">Upgrade to Rager — $4.99/mo</button>
        <button className="upgrade-later" onClick={onClose}>Maybe later</button>
        <p className="upgrade-social">🔥 847 people upgraded this week</p>
      </div>
    </>
  );
}
