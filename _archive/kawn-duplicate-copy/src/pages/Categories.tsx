import PageHeader from '../components/common/PageHeader'
import CategoryCard from '../components/categories/CategoryCard'
import { categories } from '../data/categories'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

// Varied card sizes on the 12-column grid (7 cards → balanced rows)
const spans = [
  'sm:col-span-6 lg:col-span-5', 'sm:col-span-6 lg:col-span-4', 'sm:col-span-6 lg:col-span-3',
  'sm:col-span-6 lg:col-span-3', 'sm:col-span-6 lg:col-span-3', 'sm:col-span-6 lg:col-span-3',
  'sm:col-span-12 lg:col-span-3',
]

export default function Categories() {
  useDocumentTitle('Categories')
  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6">
      <PageHeader eyebrow="The Exhibition" title="Browse Categories" subtitle="Step into the future. Choose your interest." />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
        {categories.map((c, i) => (
          <CategoryCard key={c.id} category={c} className={`min-h-[240px] ${spans[i] ?? 'sm:col-span-6 lg:col-span-4'}`} />
        ))}
      </div>
    </div>
  )
}
