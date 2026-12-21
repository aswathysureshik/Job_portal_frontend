
import { Link } from 'react-router-dom'

function Contact() {
  return (
    <>
      <section className="contact-banner">
        <div className="container">
          <p>Home / Contact Us</p>
          <h1>Get in Touch</h1>
          <span>We would be happy to hear from you.</span>
        </div>
      </section>

      <section className="container section">
        <div className="contact-head">
          <span className="about-label">CONTACT US</span>
          <h2>Let's Talk</h2>
          <p>
            Have a question about SMEC TalentConnect or job opportunities?
            You can reach out to us through the details below.
          </p>
        </div>

        <div className="contact-cards">
          <div className="contact-card">
            <span className="contact-card__icon"><i className="bi bi-geo-alt-fill"></i></span>
            <h3>Our Location</h3>
            <p>SMEC Technologies</p>
          </div>

          <div className="contact-card">
            <span className="contact-card__icon"><i className="bi bi-envelope-fill"></i></span>
            <h3>Email</h3>
            <p>Contact us through our company website.</p>
          </div>

          <div className="contact-card">
            <span className="contact-card__icon"><i className="bi bi-globe"></i></span>
            <h3>Website</h3>
            <a
              href="https://smectalentconnect.co.in/"
              target="_blank"
              rel="noreferrer"
            >
              smectalentconnect.co.in
            </a>
          </div>
        </div>
      </section>

      <section className="contact-bottom">
        <div className="container">
          <h2>Explore Career Opportunities</h2>
          <p>Find available jobs and take the next step in your career.</p>
          <Link to="/jobs" className="primary-btn">
            Browse Jobs
          </Link>
        </div>
      </section>
    </>
  )
}

export default Contact
