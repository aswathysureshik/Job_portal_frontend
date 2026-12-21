import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'

// Scrolls to top on route change and shows a floating "back to top" button.
function BackToTop() {
  const [show, setShow] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 500)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      className={show ? 'back-to-top show' : 'back-to-top'}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
    >
      <i className="bi bi-arrow-up"></i>
    </button>
  )
}

export default BackToTop
