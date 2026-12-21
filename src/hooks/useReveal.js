import { useEffect } from 'react'

// Adds "in-view" to any element with the "reveal" class when it scrolls into view.
export default function useReveal(deps = []) {
  useEffect(() => {
    const items = document.querySelectorAll('.reveal:not(.in-view)')
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in-view'))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )
    items.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
