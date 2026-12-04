import { Zap, Globe, CheckCircle, Layers } from 'lucide-react'

// `color` is a theme token so the accents adapt to light/dark.
export const featureConfig = [
  { icon: Zap,         color: 'var(--accent)' },
  { icon: Globe,       color: 'var(--signal-run)' },
  { icon: CheckCircle, color: 'var(--signal-pass)' },
  { icon: Layers,      color: 'var(--signal-warn)' },
]
