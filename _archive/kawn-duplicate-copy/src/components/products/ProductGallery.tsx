import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Box } from 'lucide-react'
import ProductArt, { type ArtVariant } from '../art/ProductArt'
import type { Product } from '../../types'

const views: { key: ArtVariant; label: string }[] = [
  { key: 'hero', label: 'Front' },
  { key: 'side', label: 'Side' },
  { key: 'detail', label: 'Detail' },
  { key: 'blueprint', label: 'Blueprint' },
]

export default function ProductGallery({ product }: { product: Product }) {
  const [active, setActive] = useState<ArtVariant>('hero')
  return (
    <div>
      <div className="glass glow-border relative aspect-[4/3] overflow-hidden rounded-3xl">
        <ProductArt key={active} kind={product.kind} accent={product.accent} variant={active} title={`${product.name} — ${active} view`} />
        {product.has3D && (
          <Link to={`/exhibition/${product.slug}`} className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-electric/60 bg-brand/40 px-3 py-1.5 text-xs font-bold backdrop-blur transition hover:bg-brand/70">
            <Box size={14} /> View in 3D
          </Link>
        )}
      </div>
      <div className="mt-4 grid grid-cols-4 gap-3" role="tablist" aria-label="Product views">
        {views.map((v) => (
          <button key={v.key} type="button" role="tab" aria-selected={active === v.key} aria-label={`${v.label} view`} onClick={() => setActive(v.key)}
            className={`overflow-hidden rounded-2xl border transition ${active === v.key ? 'border-neon shadow-[0_0_18px_rgba(0,229,255,.4)]' : 'border-line opacity-70 hover:opacity-100'}`}>
            <div className="aspect-[4/3]"><ProductArt kind={product.kind} accent={product.accent} variant={v.key} /></div>
          </button>
        ))}
      </div>
    </div>
  )
}
