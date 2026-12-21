
import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom'
import api from '../services/api'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [scrolled, setScrolled] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    function loadUser() {
      const savedUser =
        localStorage.getItem('user') || sessionStorage.getItem('user')

      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser))
        } catch (error) {
          console.error('Unable to read user data:', error)
          setUser(null)
        }
      } else {
        setUser(null)
      }
    }

    loadUser()
    window.addEventListener('storage', loadUser)
    return () => window.removeEventListener('storage', loadUser)
  }, [location])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  function closeMenu() {
    setMenuOpen(false)
  }

  async function handleLogout() {
    const refresh =
      localStorage.getItem('refresh_token') ||
      sessionStorage.getItem('refresh_token')

    try {
      if (refresh) {
        await api.post('/accounts/logout/', { refresh })
      }
    } catch (error) {
      console.error('Logout API error:', error)
    } finally {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')

      sessionStorage.removeItem('access_token')
      sessionStorage.removeItem('refresh_token')
      sessionStorage.removeItem('user')

      setUser(null)
      closeMenu()
      navigate('/login')
    }
  }

  const isApplicant = user?.role === 'APPLICANT'
  const displayName = user?.full_name || user?.username || ''

  return (
    <header className={scrolled ? 'nv nv--scrolled' : 'nv'}>
      <div className="nv__inner">
        <Link to="/" className="nv__brand" onClick={closeMenu}>
          <span className="nv__mark">S</span>
          <span className="nv__name">
            SMEC <small>TalentConnect</small>
          </span>
        </Link>

        <button
          className="nv__toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          <i className={menuOpen ? 'bi bi-x-lg' : 'bi bi-list'}></i>
        </button>

        <nav className={menuOpen ? 'nv__menu is-open' : 'nv__menu'}>
          <div className="nv__links">
            <NavLink to="/" end className="nv__link" onClick={closeMenu}>
              Home
            </NavLink>

            <NavLink to="/jobs" className="nv__link" onClick={closeMenu}>
              Jobs
            </NavLink>

            <NavLink to="/about" className="nv__link" onClick={closeMenu}>
              About
            </NavLink>

            <NavLink to="/contact" className="nv__link" onClick={closeMenu}>
              Contact
            </NavLink>

            {isApplicant && (
              <>

                <NavLink to="/my-applications" className="nv__link" onClick={closeMenu}>
                  My Applications
                </NavLink>
              </>
            )}
          </div>

          <div className="nv__actions">
            {user ? (
              <>
                {isApplicant ? (
                  <Link
                    to="/applicant-profile"
                    className="nv__user"
                    onClick={closeMenu}
                  >
                    <span className="nv__avatar">
                      {displayName.charAt(0).toUpperCase() || 'U'}
                    </span>
                    {displayName}
                  </Link>
                ) : (
                  <span className="nv__user">
                    <span className="nv__avatar">
                      {displayName.charAt(0).toUpperCase() || 'U'}
                    </span>
                    {displayName}
                  </span>
                )}

                <button
                  className="nv__btn nv__btn--ghost"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nv__btn nv__btn--ghost" onClick={closeMenu}>
                  Login
                </Link>

                <Link to="/register" className="nv__btn nv__btn--solid" onClick={closeMenu}>
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

export default Navbar
