import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, CircleCheck, Container, Eye, Gauge, Menu, Play, ShieldCheck, Ship, Snowflake, Truck, TrainFront, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import './HomePage.css';

const images = {
  hero: 'https://images.unsplash.com/photo-1494412651409-8963ce7935a7?auto=format&fit=crop&w=2200&q=85',
  train: 'https://images.pexels.com/photos/17153790/pexels-photo-17153790.jpeg?auto=compress&cs=tinysrgb&w=1100',
  truck: 'https://images.pexels.com/photos/20922619/pexels-photo-20922619.jpeg?auto=compress&cs=tinysrgb&w=1100',
  cargo: 'https://images.pexels.com/photos/20821680/pexels-photo-20821680.jpeg?auto=compress&cs=tinysrgb&w=1100',
};

const workflow = [
  { icon: Gauge, label: 'MONITOR', text: 'Track shipment conditions in real time.' },
  { icon: Eye, label: 'DETECT', text: 'Identify abnormal behavior early.' },
  { icon: Snowflake, label: 'PREDICT', text: 'Estimate future risks and impact.' },
  { icon: ShieldCheck, label: 'RESCUE', text: 'Recommend corrective actions.' },
  { icon: CircleCheck, label: 'RECOVER', text: 'Restore safe conditions.' },
  { icon: Container, label: 'PROVE', text: 'Maintain a trusted event trail.' },
];

const challenges = ['Temperature fluctuations', 'Reefer failure', 'Door opening', 'Route deviation', 'Delivery delays', 'Improper handling', 'Shipment damage', 'Missing evidence'];
const solutions = ['Real-time Monitoring', 'AI Anomaly Detection', 'Risk Prediction', 'Root Cause Analysis', 'Rescue Mode', 'Recovery Monitoring', 'Digital Evidence', 'Loss Management'];

export default function HomePage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/shipments?search=${encodeURIComponent(query)}` : '/shipments');
  };

  return (
    <div className="home-page">
      <header className="home-nav">
        <Link to="/" className="home-brand"><span className="brand-mark"><Snowflake size={19} /></span><span><strong>CHILLNET</strong><small>Cold Chain Intelligence</small></span></Link>
        <nav className={mobileOpen ? 'home-links open' : 'home-links'}>
          <a href="#product">Product <ChevronDown size={12} /></a>
          <a href="#solutions">Solutions <ChevronDown size={12} /></a>
          <a href="#workflow">Features <ChevronDown size={12} /></a>
          <a href="#how-it-works">How It Works</a>
          <Link to="/about">About <ChevronDown size={12} /></Link>
          <Link to="/login" className="mobile-login">Login</Link>
        </nav>
        <div className="home-actions"><form className="home-search" onSubmit={handleSearch}><input aria-label="Search shipments and routes" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search shipments, routes..." /><button type="submit" aria-label="Search"><span>⌕</span></button></form><Link to="/login" className="nav-login">Login</Link><Link to="/register" className="nav-cta">Get Started</Link></div>
        <button className="home-menu" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X /> : <Menu />}</button>
      </header>

      <main>
        <section className="home-hero" id="product" style={{ backgroundImage: `linear-gradient(90deg, rgba(2,21,43,.94) 0%, rgba(3,37,67,.72) 44%, rgba(3,25,45,.18) 100%), url(${images.hero})` }}>
          <div className="hero-copy"><div className="hero-eyebrow">Cold Chain Intelligence Platform</div><h1>Protect Every Shipment.<br /><em>Predict Every Risk.</em><br />Prove Every Event.</h1><p>CHILLNET helps logistics teams monitor shipment conditions, detect abnormal events, predict risk, coordinate corrective actions, track recovery and maintain trusted digital evidence across the cold-chain journey.</p><div className="hero-buttons"><Link to="/login" className="primary-button">Start Monitoring <ArrowRight size={16} /></Link><a href="#how-it-works" className="ghost-button"><span className="play-icon"><Play size={12} fill="currentColor" /></span> Explore Platform</a></div></div>
          <div className="shipment-panel"><div className="panel-head"><div><span className="panel-label">Live Shipment</span><strong>CHL-10482</strong><span>Vaccines&nbsp; | &nbsp;Mumbai → Pune</span></div><b>In Transit</b></div><div className="mini-map"><span className="map-line" /><i className="map-dot dot-one" /><i className="map-dot dot-two" /><i className="map-dot dot-three" /><span className="map-city city-one">Mumbai</span><span className="map-city city-two">Pune</span><div className="map-eta">Current Location<br /><strong>Pune Highway</strong><br />ETA: 14:30</div></div><div className="panel-metrics"><div><Snowflake /><span>Temperature<strong>4.8°C</strong></span><CircleCheck /></div><div><Gauge /><span>Humidity<strong>61%</strong></span><CircleCheck /></div><div><Truck /><span>Reefer<strong>Normal</strong></span><CircleCheck /></div><div><ShieldCheck /><span>Protection Score<strong>91/100</strong></span></div></div></div>
          <div className="hero-status"><span><Snowflake />Temperature <b>4.2°C</b></span><span><Gauge />Humidity <b>61%</b></span><span><Truck />Reefer <b>Normal</b></span><span><Container />Route <b>On Track</b></span><span><ShieldCheck />Risk <b>Low</b></span></div>
        </section>

        <section className="workflow-section" id="workflow"><div className="section-kicker">THE CHILLNET WORKFLOW</div><h2>Cold Chain Control, From Departure to Delivery</h2><div className="workflow-grid">{workflow.map(({ icon: Icon, label, text }, index) => <div className="workflow-item" key={label}><div className={`workflow-icon color-${index}`}><Icon /></div><strong>{label}</strong><p>{text}</p>{index < workflow.length - 1 && <ArrowRight className="workflow-arrow" />}</div>)}</div></section>

        <section className="split-section" id="solutions"><div className="challenge-block"><div className="section-kicker">THE CHALLENGE</div><h2>Cold Chain Failures Don't Start With Damage.</h2><p>Small disruptions during transit can lead to major losses. Here are some of the real operational challenges:</p><div className="chip-grid">{challenges.map((item, i) => <div key={item}><span>{[Snowflake, Truck, Container, Eye, Gauge, ShieldCheck, ShieldCheck, Container][i] && (() => { const Icon = [Snowflake, Truck, Container, Eye, Gauge, ShieldCheck, ShieldCheck, Container][i]; return <Icon />; })()}</span>{item}</div>)}</div><div className="failure-flow"><b>!</b> Problem <ArrowRight /> <b>◷</b> Delayed Detection <ArrowRight /> <b>◇</b> Product Damage <ArrowRight /> <b>₹</b> Financial Loss</div></div><div className="solution-block"><div className="section-kicker">OUR SOLUTION</div><h2>From Signal to Action.</h2><p>CHILLNET connects your entire cold-chain journey with intelligent monitoring, AI insights and end-to-end control.</p><div className="chip-grid solution-grid">{solutions.map((item, i) => <div key={item}><span>{[Gauge, Snowflake, Eye, Container, ShieldCheck, CircleCheck, Container, Ship][i] && (() => { const Icon = [Gauge, Snowflake, Eye, Container, ShieldCheck, CircleCheck, Container, Ship][i]; return <Icon />; })()}</span>{item}</div>)}</div></div></section>

        <section className="transport-section" id="how-it-works"><div className="section-kicker">ONE JOURNEY. EVERY MODE.</div><h2>See every handoff, wherever it travels.</h2><p className="section-intro">From the first cold room to final delivery, CHILLNET keeps every condition, decision and handover connected.</p><div className="transport-grid"><article style={{ backgroundImage: `linear-gradient(0deg, rgba(2,18,36,.85), transparent 70%), url(${images.train})` }}><TrainFront /><span>Rail &amp; Multimodal</span><strong>Every leg, one clear view.</strong></article><article style={{ backgroundImage: `linear-gradient(0deg, rgba(2,18,36,.85), transparent 70%), url(${images.truck})` }}><Truck /><span>Road Transport</span><strong>Protect the load in motion.</strong></article><article style={{ backgroundImage: `linear-gradient(0deg, rgba(2,18,36,.85), transparent 70%), url(${images.cargo})` }}><Ship /><span>Cargo Ship &amp; Cold Storage</span><strong>Prove every handover.</strong></article></div></section>

        <section className="stats-band"><div><Truck /><strong>128<span>+</span></strong><small>Active Shipments</small></div><div><ShieldCheck /><strong>14</strong><small>At-Risk Shipments</small></div><div><CircleCheck /><strong>3</strong><small>Incidents Resolved</small></div><div><Gauge /><strong>92<span>%</span></strong><small>Avg. Protection Score</small></div><div className="stats-cta"><strong>Turn cold-chain data into shipment protection.</strong><Link to="/login" className="primary-button">Launch CHILLNET <ArrowRight size={15} /></Link></div></section>
      </main>
      <footer className="home-footer"><span>© 2026 CHILLNET</span><span>Protect Every Shipment. Predict Every Risk. Prove Every Event.</span><span>Privacy&nbsp;&nbsp; Terms</span></footer>
    </div>
  );
}
