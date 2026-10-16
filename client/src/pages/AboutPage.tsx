import { ArrowRight, CheckCircle2, Eye, HeartPulse, Link2, ShieldCheck, Snowflake, Target, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import './AboutPage.css';

const images = {
  hero: 'https://images.pexels.com/photos/4481327/pexels-photo-4481327.jpeg?auto=compress&cs=tinysrgb&w=1600',
  warehouse: 'https://images.pexels.com/photos/4483610/pexels-photo-4483610.jpeg?auto=compress&cs=tinysrgb&w=1100',
  team: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=1100',
};

const principles = [
  { icon: Eye, title: 'See the full journey', text: 'One connected view across cold rooms, vehicles, handovers and final delivery.' },
  { icon: HeartPulse, title: 'Protect what matters', text: 'Turn live condition signals into earlier decisions and fewer avoidable losses.' },
  { icon: Link2, title: 'Prove every moment', text: 'Keep a trusted, time-stamped record that teams and partners can act on.' },
];

export default function AboutPage() {
  return (
    <div className="about-page">
      <header className="about-nav">
        <Link to="/" className="home-brand"><span className="brand-mark"><Snowflake size={19} /></span><span><strong>CHILLNET</strong><small>Cold Chain Intelligence</small></span></Link>
        <nav><Link to="/">Home</Link><a href="/#solutions">Solutions</a><a href="/#how-it-works">How It Works</a><Link className="about-nav-cta" to="/login">Launch Platform <ArrowRight size={14} /></Link></nav>
      </header>

      <main>
        <section className="about-hero" style={{ backgroundImage: `linear-gradient(90deg, rgba(3,28,48,.94), rgba(3,46,73,.52)), url(${images.hero})` }}>
          <div className="about-hero-copy"><span className="about-kicker">ABOUT CHILLNET</span><h1>Cold chain clarity for a world that cannot afford uncertainty.</h1><p>We connect every condition, decision and handover so temperature-sensitive products arrive safely, with proof behind every mile.</p><Link to="/register" className="about-primary">Build safer journeys <ArrowRight size={16} /></Link></div>
          <div className="about-hero-note"><span>OUR NORTH STAR</span><strong>Protect more.<br />Waste less.</strong></div>
        </section>

        <section className="about-story"><div className="about-story-copy"><span className="about-kicker">WHY WE EXIST</span><h2>Every shipment carries a promise.</h2><p>Medicines, fresh food and essential products move through a chain of fragile moments. A missed signal or delayed handover can turn a healthy shipment into a costly loss.</p><p>CHILLNET gives operations teams the context to act early: live monitoring, intelligent risk detection, coordinated rescue and evidence that stays connected from origin to destination.</p><div className="about-checks"><span><CheckCircle2 size={17} /> Decisions before damage.</span><span><CheckCircle2 size={17} /> One source of operational truth.</span><span><CheckCircle2 size={17} /> Accountability at every handover.</span></div></div><div className="about-story-image"><img src={images.warehouse} alt="Cold-chain warehouse operations" /><div><strong>01</strong><span>From storage<br />to the last mile.</span></div></div></section>

        <section className="principles-section"><div className="about-section-heading"><span className="about-kicker">THE CHILLNET WAY</span><h2>Designed around action, not just alerts.</h2><p>Good intelligence is useful when it helps a team make the next right move.</p></div><div className="principles-grid">{principles.map(({ icon: Icon, title, text }, index) => <article key={title}><span className={`principle-number`}>0{index + 1}</span><Icon /><h3>{title}</h3><p>{text}</p></article>)}</div></section>

        <section className="about-impact"><div className="about-impact-image"><img src={images.team} alt="Logistics team collaborating" /></div><div className="about-impact-copy"><span className="about-kicker">BUILT FOR THE PEOPLE MOVING THE WORLD</span><h2>Technology that keeps teams in sync.</h2><p>From a control-room operator to a carrier partner, every person sees the signal, understands the risk and knows what happens next.</p><div className="impact-stats"><span><strong>24/7</strong><small>Condition visibility</small></span><span><strong>1</strong><small>Connected journey</small></span><span><strong>0</strong><small>Blind handovers</small></span></div><Link to="/register" className="about-text-link">Meet the platform <ArrowRight size={15} /></Link></div></section>

        <section className="about-cta"><Target /><div><span className="about-kicker">READY TO MOVE WITH CONFIDENCE?</span><h2>Make every handover a moment of control.</h2></div><Link to="/register" className="about-primary">Get started <ArrowRight size={16} /></Link></section>
      </main>
      <footer className="home-footer"><span>© 2026 CHILLNET</span><span>Protect Every Shipment. Predict Every Risk. Prove Every Event.</span><Link to="/">Back to Home</Link></footer>
    </div>
  );
}