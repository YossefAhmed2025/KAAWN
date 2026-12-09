import { useEffect } from 'react'

export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · KAWN` : 'KAWN – A Gateway to the Future'
  }, [title])
}
