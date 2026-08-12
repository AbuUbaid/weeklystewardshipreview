import { DOMAINS } from '../data/domains'

export function StewardFramework({ onNext }: { onNext: () => void }) {
  return (
    <>
      <div className="card">
        <div className="eyebrow">STEP 1 OF 4 — THE STEWARD</div>
        <h2>What is Stewardship?</h2>
        <p className="lede" style={{ marginTop: 6 }}>The Measure of a Man</p>
        <p>
          Stewardship is the measure of a man. It is the ability to faithfully carry what Allah has entrusted to you — your faith, your family, your work, and your well-being — <b>without allowing one responsibility to destroy another</b>.
        </p>
        <p>
          It is the fundamental shift from <b>The Power Man</b>, trying to own, dictate, and control everything through sheer force… to <b>The Steward</b>, entrusted with everything, holding his capacity with intention, presence, and peace.
        </p>
        <div className="hr"></div>
        <div className="quote">
          “Each of you is a shepherd, and each of you is responsible for his flock.”
          <cite>— Prophet Muhammad ﷺ · Bukhari &amp; Muslim</cite>
        </div>
      </div>

      <div className="card">
        <h2>The Five Domains of Stewardship</h2>
        {DOMAINS.map((d, i) => (
          <div className="domain-row" key={d.key}>
            <div className="domain-name">
              <span className="dot" style={{ background: d.color }}></span>
              {i + 1}. {d.name.toUpperCase()}
            </div>
            <div className="desc">
              <b>{d.strap}.</b> {d.short}
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2>How the weekly cycle works</h2>
        <div className="menu" style={{ marginTop: 10 }}>
          {[
            ['1', 'Lock in your baselines', 'Set your daily non-negotiables for each F. These baselines run automatically every single week.'],
            ['2', 'Set your weekly targets', 'Every Sunday, select 1–2 focus habits per F from the Focus Engine to elevate your standard.'],
            ['3', 'Log your daily execution', 'Tick your commitments daily. The wheel fills automatically to show your held capacity in real time.'],
            ['4', 'Audit your week', 'Every Sunday, review where your energy leaked and lock in your firm commitment for the week ahead.'],
          ].map((x) => (
            <div className="hab" style={{ cursor: 'default' }} key={x[0]}>
              <span
                className="bx"
                style={{
                  borderColor: '#D4A437',
                  background: '#D4A437',
                  color: '#fff',
                  fontSize: 10,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {x[0]}
              </span>
              <span>
                <b>{x[1]}</b>
                <br />
                <span style={{ color: 'var(--muted)' }}>{x[2]}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="navrow no-print" style={{ marginBottom: 20 }}>
        <span></span>
        <button className="btn gold" onClick={onNext}>Begin: choose this week's focus →</button>
      </div>
    </>
  )
}
