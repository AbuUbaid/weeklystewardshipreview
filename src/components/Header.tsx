import favicon from '/favicon.svg'

export function Header() {
  return (
    <div className="masthead">
      <div className="brandline">
        <div>
          <div className="kicker">Steward &nbsp;|&nbsp; Lead &nbsp;|&nbsp; Leave a Legacy</div>
          <h1>The Weekly Stewardship Review™</h1>
          <div className="sub">A Practical Framework for the Five Fs</div>
        </div>
        <div className="logo">
          <img src={favicon} alt="Logo" className="logo-image" />
        </div>
      </div>
    </div>
  )
}
