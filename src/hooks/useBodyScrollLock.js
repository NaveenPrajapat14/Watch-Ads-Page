import { useEffect } from 'react'

/** Prevents background scrolling while a modal is open and restores prior state. */
function useBodyScrollLock(isLocked) {
  useEffect(() => {
    if (!isLocked) return undefined

    const body = document.body
    const wasAlreadyLocked = body.classList.contains('body-scroll-locked')
    body.classList.add('body-scroll-locked')

    return () => {
      if (!wasAlreadyLocked) body.classList.remove('body-scroll-locked')
    }
  }, [isLocked])
}

export default useBodyScrollLock
