import { useEffect } from 'react'
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · KAWN` : 'KAWN – A Gateway to the Future'
  }, [title])
}
