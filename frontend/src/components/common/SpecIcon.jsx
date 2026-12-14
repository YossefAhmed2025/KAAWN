import { Bot, Clock, Gauge, Leaf, Ruler, ShieldCheck, Zap, Navigation } from 'lucide-react'
const map = {
  speed: Gauge,
  time: Clock,
  range: Navigation,
  eco: Leaf,
  power: Zap,
  ai: Bot,
  size: Ruler,
  shield: ShieldCheck,
}
export default function SpecIcon({ kind, size = 18 }) {
  const Icon = map[kind]
  return <Icon size={size} />
}
