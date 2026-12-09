import { ArrowRight, Box, Compass } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import { ButtonLink } from '../components/common/Button'
import CategoryCard from '../components/categories/CategoryCard'
import Aurora from '../components/reactbits/Aurora'
import ScrollReveal from '../components/reactbits/ScrollReveal'
import { categories } from '../data/categories'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const spans = [
  'sm:col-span-6 lg:col-span-6',
  'sm:col-span-6 lg:col-span-6',
  'sm:col-span-6 lg:col-span-4',
  'sm:col-span-6 lg:col-span-4',
  'sm:col-span-12 lg:col-span-4',
]

export default function Categories() {
  useDocumentTitle('Collections')

  return (
    <div className="relative overflow-hidden">
      <Aurora intensity="subtle" />
      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <PageHeader
            eyebrow="Curated Exhibitions"
            title="Collections"
            subtitle="Step into tomorrow’s disciplines — from autonomous robotics to clean orbital energy."
          />
          <div className="mb-10 flex flex-wrap gap-3">
            <ButtonLink to="/products" variant="outline" size="sm">
              <Compass size={14} className="text-neon" />
              <span>Browse All Exhibits</span>
            </ButtonLink>
            <ButtonLink to="/exhibition" variant="primary" size="sm">
              <Box size={14} />
              <span>Enter 3D Stage</span>
              <ArrowRight size={14} />
            </ButtonLink>
          </div>
        </div>

        <ScrollReveal>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
            {categories.map((c, i) => (
              <CategoryCard
                key={c.id}
                category={c}
                className={`min-h-[240px] ${spans[i] ?? 'sm:col-span-6 lg:col-span-4'}`}
              />
            ))}
          </div>
        </ScrollReveal>
      </div>
    </div>
  )
}
