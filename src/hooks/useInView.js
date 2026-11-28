import { useEffect, useState } from 'react'

/** Reports whether an element has entered the viewport. */
function useInView(ref) {
  const supportsIntersectionObserver = typeof IntersectionObserver !== 'undefined'
  const [isInView, setIsInView] = useState(!supportsIntersectionObserver)

  useEffect(() => {
    const element = ref.current
    if (!element) return undefined
    if (!supportsIntersectionObserver) return undefined

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsInView(true)
        observer.disconnect()
      }
    }, { threshold: 0.15 })

    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, supportsIntersectionObserver])

  return isInView
}

export default useInView
