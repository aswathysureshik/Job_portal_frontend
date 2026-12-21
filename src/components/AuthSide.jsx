const CONTENT = {
  applicant: {
    icon: 'bi-person-workspace',
    eyebrow: 'Applicant portal',
    title: 'Welcome back',
    text: 'Sign in to explore open positions and apply online with your SMEC account.',
  },
  staff: {
    icon: 'bi-shield-lock',
    eyebrow: 'Staff portal',
    title: 'SMEC Administration',
    text: 'Sign in to manage job postings, applicants and portal activity.',
  },
  register: {
    icon: 'bi-person-plus',
    eyebrow: 'New here?',
    title: 'Start your career journey',
    text: 'Create an account to apply for jobs and keep your details ready for every application.',
  },
}

function AuthSide({ variant = 'applicant' }) {
  const data = CONTENT[variant]
  const base = variant === 'register' ? 'register-info' : 'login-info'

  return (
    <div className={`${base} auth-side`}>
      <div className="auth-side__brand">
        <span className="nv__mark">S</span>
        <span>SMEC TalentConnect</span>
      </div>

      <div className="auth-side__body">
        <span className="auth-side__eyebrow">
          <i className={`bi ${data.icon}`}></i> {data.eyebrow}
        </span>
        <h1>{data.title}</h1>
        <p>{data.text}</p>
      </div>

      <div className="auth-side__foot">SMEC TalentConnect</div>
    </div>
  )
}

export default AuthSide
