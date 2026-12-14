import ProductStage from '../art/ProductStage'
import ProductModelPreview from '../products/ProductModelPreview'
import { VIEW_PRESETS, type ViewKey } from './modelConfig'
import type { Product } from '../../types'

const previewView: Record<ViewKey, 'hero' | 'front' | 'side' | 'top'> = { hero: 'hero', front: 'front', side: 'side', top: 'top' }

export default function ViewGallery({ product, view, onChange }: { product: Product; view: ViewKey; onChange: (v: ViewKey) => void }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="tablist" aria-label="Camera views">
      {(Object.keys(VIEW_PRESETS) as ViewKey[]).map((k) => (
        <button key={k} type="button" role="tab" aria-selected={view === k} onClick={() => onChange(k)}
          className={`group overflow-hidden rounded-2xl border text-left transition ${view === k ? 'border-neon shadow-[0_0_20px_rgba(0,229,255,.4)]' : 'border-line opacity-75 hover:opacity-100'}`}>
          <div className="relative aspect-[16/10]">
            {product.glbUrl
              ? <ProductModelPreview product={product} view={previewView[k]} />
              : <ProductStage accent={product.accent} loading={false} />}
          </div>
          <p className="bg-card/80 px-3 py-2 text-xs font-semibold">{VIEW_PRESETS[k].label}</p>
        </button>
      ))}
    </div>
  )
}
