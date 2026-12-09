import { Search, X } from 'lucide-react'

interface Props { value: string; onChange: (v: string) => void; placeholder?: string; autoFocus?: boolean; className?: string }

export default function SearchBar({ value, onChange, placeholder = 'Search innovations…', autoFocus, className = '' }: Props) {
  return (
    <div className={`relative ${className}`}>
      <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="search" value={value} autoFocus={autoFocus} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        aria-label="Search products"
        className="w-full rounded-full border border-line bg-card/80 py-3 pl-11 pr-10 text-sm text-white placeholder:text-muted/70 focus:border-neon focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"><X size={16} /></button>
      )}
    </div>
  )
}
