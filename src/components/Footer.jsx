import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="ft">
      <div className="ft__inner">
        <div className="ft__brand">
          <div className="ft__logo">
            <span className="nv__mark">S</span> SMEC TalentConnect
          </div>
          <p>
            Find the right opportunity and take the next step in your career
            with SMEC TalentConnect.
          </p>
        </div>

        <div>
          <h4>Explore</h4>
          <Link to="/">Home</Link>
          <Link to="/jobs">Find Jobs</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>

        <div>
          <h4>Account</h4>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <div>
          <h4>Contact</h4>
          <p><i className="bi bi-geo-alt"></i> SMEC TalentConnect</p>
          <p><i className="bi bi-globe"></i> smectalentconnect.co.in</p>
        </div>
      </div>

      <div className="ft__bottom">
        © {new Date().getFullYear()} SMEC TalentConnect. All rights reserved.
      </div>
    </footer>
  )
}

export default Footer
