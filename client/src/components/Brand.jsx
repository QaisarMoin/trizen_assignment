import { Sparkles } from 'lucide-react';

export default function Brand({ light = false }) {
  return <div className={`brand ${light ? 'brand-light' : ''}`}><span className="brand-mark"><Sparkles size={17} strokeWidth={2.4} /></span><span>gather<span className="brand-period">.</span></span></div>;
}
