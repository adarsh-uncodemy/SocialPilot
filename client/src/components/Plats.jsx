import { PLATFORMS } from '../constants.jsx';

export function Plat({ id, size = 26 }) {
  const p = PLATFORMS[id];
  if (!p) return null;
  return (
    <span className="plat" title={p.label} style={{ background: p.color, width: size, height: size }}>
      <p.Icon size={size * 0.54} />
    </span>
  );
}

export default function Plats({ ids = [], size }) {
  return <span className="plat-row">{ids.map((id) => <Plat key={id} id={id} size={size} />)}</span>;
}
