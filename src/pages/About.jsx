
import { Link } from 'react-router-dom'

function About() {
  return (
    <>
      <section className="about-banner">
        <div className="container">
          <p>Home / About Us</p>
          <h1>About SMEC TalentConnect</h1>
          <span>Connecting talent with career opportunities.</span>
        </div>
      </section>

      <section className="container section">
        <div className="about-intro">
          <div className="about-intro-content">
            <span className="about-label">WHO WE ARE</span>
            <h2>Your Career Journey Starts Here</h2>

            <p>
              SMEC TalentConnect is a recruitment platform designed to connect
              job seekers with suitable employment opportunities.
              We help candidates discover openings across different
              industries and take the next step in their careers.
            </p>

            <p>
              Our goal is to make the job search and application process
              simple, accessible and convenient.
            </p>

            <Link to="/jobs" className="primary-btn about-btn">
              Explore Jobs
            </Link>
          </div>

          <div className="about-intro-image">
            <i className="bi bi-people-fill"></i>
            <h3>Building Career Connections</h3>
            <p>Helping candidates move towards new opportunities.</p>
          </div>
        </div>
      </section>

      <section className="about-mission-section">
        <div className="container">
          <div className="about-mission-grid">
            <div className="mission-card">
              <i className="bi bi-bullseye"></i>
              <h3>Our Mission</h3>
              <p>
                To help job seekers find relevant opportunities through
                a simple and accessible recruitment platform.
              </p>
            </div>

            <div className="mission-card">
              <i className="bi bi-eye"></i>
              <h3>Our Vision</h3>
              <p>
                To create meaningful connections between talented
                candidates and organizations looking for skilled people.
              </p>
            </div>

            <div className="mission-card">
              <i className="bi bi-hand-thumbs-up"></i>
              <h3>Our Commitment</h3>
              <p>
                To provide a convenient and transparent experience
                throughout the job discovery process.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2 className="section-title">Why Choose SMEC TalentConnect?</h2>

        <p className="section-description">
          A convenient platform to explore and discover job opportunities.
        </p>

        <div className="about-benefits-grid">
          <div className="benefit-card">
            <i className="bi bi-search"></i>
            <h3>Easy Job Search</h3>
            <p>
              Find relevant job opportunities based on your interests and preferences.
            </p>
          </div>

          <div className="benefit-card">
            <i className="bi bi-person-check"></i>
            <h3>Simple Application</h3>
            <p>
              Apply for available job positions easily through your account.
            </p>
          </div>

          <div className="benefit-card">
            <i className="bi bi-buildings"></i>
            <h3>Diverse Job Opportunities</h3>
            <p>
              Explore job openings across various companies, industries and locations.
            </p>
          </div>
        </div>
      </section>

      <section className="about-cta">
        <div className="container">
          <h2>Ready to Find Your Next Opportunity?</h2>
          <p>Explore available jobs and take the next step in your career.</p>
          <Link to="/jobs" className="secondary-btn">
            Browse Jobs
          </Link>
        </div>
      </section>
    </>
  )
}

export default About
