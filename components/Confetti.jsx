import { useMemo } from 'react';
const W = ['#1d6b4f', '#f5b700', '#e4572e', '#4cc3a5', '#7a5cf0'];
export default function Confetti() {
  const p = useMemo(() => Array.from({ length: 48 }, (_, i) => ({
    l: Math.random() * 100, dl: Math.random() * 0.4, du: 1.4 + Math.random(), c: W[i % W.length],
  })), []);
  return (<div className="confetti">{p.map((x, i) => (
    <i key={i} style={{ left: x.l + '%', background: x.c, animationDelay: x.dl + 's', animationDuration: x.du + 's' }} />))}</div>);
}
