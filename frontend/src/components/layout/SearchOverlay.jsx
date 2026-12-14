import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import SearchBar from '../common/SearchBar'
import ProductModelPreview from '../products/ProductModelPreview'
import { products } from '../../data/products'
import { getCategoryById } from '../../data/categories'
import { formatPrice } from '../../utils/format'
export default function SearchOverlay({ open, onClose }) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])
  const results = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return products.slice(0, 5)
    return products
      .filter((p) => p.name.toLowerCase().includes(term) || p.tagline.toLowerCase().includes(term))
      .slice(0, 8)
  }, [q])
  if (!open) return null
  const go = (slug) => {
    onClose()
    setQ('')
    navigate(`/product/${slug}`)
  }
  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-bg/80 px-4 pt-20 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="glass glow-border w-full max-w-xl rounded-3xl p-4">
        <div className="flex items-center gap-3">
          <SearchBar value={q} onChange={setQ} autoFocus className="flex-1" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/5 hover:bg-white/10"
          >
            <X size={18} />
          </button>
        </div>
        <p className="tech-label mb-2 mt-4 px-2 text-[10px] text-muted">
          {q.trim() ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Suggested'}
        </p>
        <ul className="max-h-[55vh] overflow-y-auto">
          {results.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => go(p.slug)}
                className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-white/5"
              >
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-line">
                  <ProductModelPreview product={p} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{p.name}</p>
                  <p className="truncate text-xs text-muted">{getCategoryById(p.categoryId)?.name}</p>
                </div>
                <span className="text-sm font-semibold text-electric">{formatPrice(p.price)}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && (
            <li className="px-2 py-8 text-center text-sm text-muted">No innovations match “{q}”.</li>
          )}
        </ul>
      </div>
    </div>
  )
}
