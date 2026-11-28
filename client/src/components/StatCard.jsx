import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StatCard({ icon: Icon, label, value, change, suffix = '' }) {
  const dir = change == null || change === 0 ? 'flat' : change > 0 ? 'up' : 'down';
  const D = dir === 'up' ? TrendingUp : dir === 'down' ? TrendingDown : Minus;
  return (
    <div className="card stat">
      <span className="k">{Icon && <Icon size={17} />}{label}</span>
      <span className="v">{value}{suffix}</span>
      <span className={`delta ${dir}`}>
        <D size={14} />
        {change == null ? 'No prior data' : `${change > 0 ? '+' : ''}${change}% vs previous`}
      </span>
    </div>
  );
}
