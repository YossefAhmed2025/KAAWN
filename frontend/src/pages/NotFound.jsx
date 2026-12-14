import { Compass } from 'lucide-react'
import EmptyState from '../components/common/EmptyState'
import { ButtonLink } from '../components/common/Button'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
export default function NotFound({ message = 'This corridor of the exhibition doesn’t exist.' }) {
  useDocumentTitle('Not found')
  return (
    <div className="mx-auto max-w-3xl px-4 pt-32 sm:px-6">
      <EmptyState
        asPage
        icon={<Compass size={28} />}
        title="Lost in the future"
        text={message}
        action={
          <div className="flex gap-3">
            <ButtonLink to="/">Back home</ButtonLink>
            <ButtonLink to="/categories" variant="ghost">
              Categories
            </ButtonLink>
          </div>
        }
      />
    </div>
  )
}
