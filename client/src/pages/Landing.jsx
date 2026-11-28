import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, Menu, X, Check, Twitter, Facebook, Instagram, Linkedin } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

const Logo = () => (
  <Link to="/" className="logo"><span className="logo-mark"><Send size={18} /></span>SocialPilot</Link>
);

const PLANS = [
  { name: 'Starter', price: '$0', note: 'For trying it out', features: ['2 social accounts', '15 scheduled posts a month', 'Content calendar', '5 AI captions a day'], cta: 'Start free' },
  { name: 'Pro', price: '$19', note: 'For creators and small teams', features: ['6 social accounts', 'Unlimited scheduled posts', 'Unlimited AI captions', 'Full engagement analytics', 'Best-time suggestions'], cta: 'Start 14-day trial', feat: true },
  { name: 'Agency', price: '$49', note: 'For teams managing clients', features: ['25 social accounts', 'Team members and approvals', 'Client-ready reports', 'Priority support'], cta: 'Talk to sales' },
];

export default function Landing() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <header className="nav">
        <div className="container nav-in">
          <Logo />
          <nav className="nav-links" aria-label="Primary">
            <a href="#features">Features</a><a href="#how">How it works</a><a href="#pricing">Pricing</a>
          </nav>
          <div className="nav-cta">
            {user ? (
              <Link to="/app" className="btn btn-primary btn-sm">Open dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm hide-m">Sign in</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Start free</Link>
              </>
            )}
            <button className="icon-btn nav-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        <div className={`mobile-menu ${open ? 'open' : ''}`}>
          <a href="#features" onClick={close}>Features</a><a href="#how" onClick={close}>How it works</a>
          <a href="#pricing" onClick={close}>Pricing</a>{!user && <Link to="/login" onClick={close}>Sign in</Link>}
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <h1>Plan the week once, and every post goes out on time.</h1>
              <p className="lead">SocialPilot puts your calendar, scheduling, AI captions and analytics in one dashboard for X, Facebook, Instagram and LinkedIn.</p>
              <div className="hero-actions">
                <Link to="/register" className="btn btn-primary btn-lg">Start free</Link>
                <Link to="/login" className="btn btn-ghost btn-lg">Try the demo</Link>
              </div>
              <p className="hero-note">No credit card needed. Connect your accounts in minutes.</p>
            </div>

            <div className="board" aria-label="Example of today's publishing queue">
              <div className="board-head"><h3>Today's queue</h3><span>Auto-publishing</span></div>
              <div className="board-row"><time>09:00</time><span className="bchip"><Instagram size={15} /></span><span className="txt">Behind the scenes of our new drop 🎬</span><span className="bstat"><span className="live">Live</span></span></div>
              <div className="board-row"><time>11:30</time><span className="bchip"><Linkedin size={15} /></span><span className="txt">Three habits that make our team faster</span><span className="bstat flip"><span className="sending">Sending</span><span className="live">Live</span></span></div>
              <div className="board-row"><time>14:00</time><span className="bchip"><Twitter size={15} /></span><span className="txt">Quick poll: video or carousel?</span><span className="bstat"><span>Queued</span></span></div>
              <div className="board-row"><time>18:45</time><span className="bchip"><Facebook size={15} /></span><span className="txt">Customer spotlight: Priya doubled her reach</span><span className="bstat"><span>Queued</span></span></div>
              <div className="board-foot"><span><b>4</b>posts today</span><span><b>4</b>platforms</span><span>Next send 14:00</span></div>
            </div>
          </div>
        </section>

        <div className="strip">
          <div className="container strip-in">
            <span>Publishes to</span>
            <span className="p"><Twitter size={20} /> X</span><span className="p"><Facebook size={20} /> Facebook</span>
            <span className="p"><Instagram size={20} /> Instagram</span><span className="p"><Linkedin size={20} /> LinkedIn</span>
          </div>
        </div>

        <section className="section" id="features">
          <div className="container">
            <div className="section-head">
              <h2>Everything you need to stay consistent</h2>
              <p>Four tools that work together, so posting stops being a daily scramble.</p>
            </div>
            <div className="bento">
              <article className="tile t-cal">
                <h3>A calendar you can read at a glance</h3>
                <p>See every scheduled, published and draft post by day. Click a day to add something new.</p>
                <div className="viz mini-cal" aria-hidden="true">
                  {Array.from({ length: 21 }).map((_, i) => <i key={i} className={[2, 5, 9, 12, 16, 19].includes(i) ? 'on' : [4, 11, 17].includes(i) ? 'on2' : [7, 14].includes(i) ? 'on3' : ''} />)}
                </div>
              </article>
              <article className="tile t-pub">
                <h3>Scheduled publishing</h3>
                <p>Pick a time. Our scheduler posts for you, even when you are offline.</p>
                <div className="viz timeline" aria-hidden="true"><div>Mon</div><div>Tue</div><div className="q">Wed</div><div className="q">Thu</div></div>
              </article>
              <article className="tile t-ai">
                <h3>AI caption generation</h3>
                <p>Describe the post, choose a tone, and get three captions with hashtags.</p>
                <div className="viz ai-sample">
                  Small steps, big shifts. Let this season be the reason you start today. 🚀
                  <small><span className="tag">#Growth</span><span className="tag">#Monday</span><span className="tag">Inspirational</span></small>
                </div>
              </article>
              <article className="tile t-an">
                <h3>Engagement analytics</h3>
                <p>Track reach, engagement rate and your best times to post across every platform.</p>
                <div className="viz bars" aria-hidden="true">{[38, 55, 42, 70, 62, 88, 76, 100].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div>
              </article>
            </div>
          </div>
        </section>

        <section className="section" id="how" style={{ background: 'var(--card)', borderBlock: '1px solid var(--line)' }}>
          <div className="container">
            <div className="section-head"><h2>From idea to published in three steps</h2></div>
            <div className="steps">
              <div className="step"><h3>Write or generate</h3><p>Draft a caption yourself or let AI suggest options in the tone you choose.</p></div>
              <div className="step"><h3>Pick platforms and a time</h3><p>Choose where it goes, check character limits and drop it on the calendar.</p></div>
              <div className="step"><h3>Learn from the results</h3><p>SocialPilot publishes on schedule, then shows what earned the most engagement.</p></div>
            </div>
          </div>
        </section>

        <section className="section" id="pricing">
          <div className="container">
            <div className="section-head"><h2>Simple pricing</h2><p>Start free. Upgrade when your content calendar fills up.</p></div>
            <div className="pricing">
              {PLANS.map((p) => (
                <div key={p.name} className={`plan ${p.feat ? 'feat' : ''}`}>
                  <h3>{p.name}</h3>
                  <div className="price">{p.price}<small> /month</small></div>
                  <p style={{ opacity: 0.75 }}>{p.note}</p>
                  <ul>{p.features.map((f) => <li key={f}><Check size={17} />{f}</li>)}</ul>
                  <Link to="/register" className={`btn ${p.feat ? 'btn-primary' : 'btn-ghost'}`}>{p.cta}</Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="cta">
              <h2>Give your next week a schedule</h2>
              <p>Set up your first month of posts in under an hour.</p>
              <Link to="/register" className="btn btn-lg">Create free account</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div><Logo /><p style={{ marginTop: 12, maxWidth: 280 }}>Social media scheduling, AI captions and analytics in one dashboard.</p></div>
            <div><h4>Product</h4><ul><li><a href="#features">Features</a></li><li><a href="#pricing">Pricing</a></li><li><Link to="/login">Demo</Link></li></ul></div>
            <div><h4>Company</h4><ul><li><a href="#how">How it works</a></li><li><a href="mailto:hello@socialpilot.app">Contact</a></li></ul></div>
            <div><h4>Legal</h4><ul><li><a href="#top">Privacy</a></li><li><a href="#top">Terms</a></li></ul></div>
          </div>
          <div className="footer-bottom"><span>© {new Date().getFullYear()} SocialPilot</span><span>Built with MongoDB, Express, React and Node.js</span></div>
        </div>
      </footer>
    </>
  );
}
