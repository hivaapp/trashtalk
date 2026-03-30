import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useStats } from './context/StatsContext';
import AuthModal from './components/AuthModal';
import './index.css';
import './App.css';

// SVG Icons
const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" clipRule="evenodd" d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" fill="currentColor"/>
  </svg>
);

const MuteIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="1" y1="1" x2="23" y2="23"></line>
    <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"></path>
    <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"></path>
    <line x1="12" y1="19" x2="12" y2="23"></line>
    <line x1="8" y1="23" x2="16" y2="23"></line>
  </svg>
);

const EndCallIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="rotate(135)">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/>
  </svg>
);

const FlameIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2c0 0-5 6-5 12a5 5 0 0 0 10 0c0-6-5-12-5-12z"/>
  </svg>
);


function App() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, openAuthModal, showAuthModal: showAuth, authModalTab: authTab, closeAuthModal } = useAuth();
  const { stats } = useStats();
  const [loading, setLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [showBottomNav, setShowBottomNav] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [authRedirect, setAuthRedirect] = useState<string | null>(null);

  // Auto-open auth modal when redirected from ProtectedRoute (?auth=login&redirect=/dashboard)
  useEffect(() => {
    const authParam = searchParams.get('auth');
    const redirectParam = searchParams.get('redirect');
    if (authParam === 'login' || authParam === 'signup') {
      if (isAuthenticated) {
        // Already logged in — go straight to destination
        navigate(redirectParam || '/dashboard', { replace: true });
      } else {
        setAuthRedirect(redirectParam || '/dashboard');
        openAuthModal(authParam as 'login' | 'signup', 'dashboard');
      }
      // Clean up URL params
      setSearchParams({}, { replace: true });
    }
  }, []); // Run once on mount only

  // Live queue count from stats, with fallback
  const queueCount = stats?.queue_count ?? 14;

  // Intersection Observer for scroll animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    document.querySelectorAll('.fade-up').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [loading]);

  // Scroll listeners for Navbar and Bottom CTA
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 100);
      setShowBottomNav(window.scrollY > 600 && window.innerWidth <= 768);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Preloader timeout
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Queue count is now live from StatsContext

  const handleCall = () => {
    if (!isAuthenticated) {
      openAuthModal('signup', 'call');
      return;
    }
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      setTransitioning(true);
      setTimeout(() => navigate('/dashboard'), 800);
    }, 2000);
  };

  const handleLoginClick = () => {
    if (isAuthenticated) {
      navigate('/dashboard');
      return;
    }
    openAuthModal('login', 'dashboard');
  };

  const handleAuthSuccess = () => {
    closeAuthModal();
    const destination = authRedirect || '/dashboard';
    setAuthRedirect(null);
    setTransitioning(true);
    setTimeout(() => navigate(destination), 800);
  };

  if (loading) {
    return (
      <div style={{ height: '100vh', width: '100vw', background: 'var(--bg-primary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', fontSize: '32px', fontFamily: 'Clash Display, sans-serif', fontWeight: 700, letterSpacing: '-0.03em' }}>
          <span style={{ color: 'var(--accent-primary)' }}>RAGE</span><span style={{ color: '#FFFFFF' }}>ROOM</span>
        </div>
        <div style={{ width: '160px', height: '2px', background: 'var(--border-subtle)', marginTop: '16px', borderRadius: '2px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: '100%', background: 'var(--accent-primary)', animation: 'load 1.5s ease-out forwards' }} />
        </div>
        <style>{`@keyframes load { 0% { transform: translateX(-100%); } 100% { transform: translateX(0); } }`}</style>
      </div>
    );
  }

  return (
    <>
      {/* SECTION 1 - NAVBAR */}
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-container">
          <div className="nav-logo font-hero">
            <span className="rage">RAGE</span><span className="room">ROOM</span>
          </div>
          <div className="nav-links font-body">
            <a href="#how" className="nav-link">How it works</a>
            <a href="#science" className="nav-link">Why it works</a>
            <a href="#pricing" className="nav-link">Pricing</a>
          </div>
          <div className="nav-cta">
             {isAuthenticated ? (
               <button className="nav-cta-btn hide-mobile" onClick={() => navigate('/dashboard')}>Dashboard</button>
             ) : (
               <>
                 <button className="nav-link" onClick={handleLoginClick} style={{ cursor: 'pointer', background: 'none', border: 'none', fontFamily: 'inherit' }}>Log In</button>
                 <button className="nav-cta-btn hide-mobile" onClick={handleCall}>Start Roasting</button>
               </>
             )}
          </div>
          
          <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            <div style={{ transform: menuOpen ? 'rotate(45deg) translate(5px, 6px)' : 'none' }}></div>
            <div style={{ opacity: menuOpen ? 0 : 1 }}></div>
            <div style={{ transform: menuOpen ? 'rotate(-45deg) translate(5px, -6px)' : 'none' }}></div>
          </div>
        </div>
      </nav>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'color-mix(in srgb, var(--bg-primary) 98%, transparent)', backdropFilter: 'blur(30px)', zIndex: 999, display: 'flex', flexDirection: 'column', padding: '100px 32px' }}>
            <a href="#how" className="font-heading" style={{ fontSize: '32px', color: 'white', marginBottom: '40px' }} onClick={() => setMenuOpen(false)}>How it works</a>
            <a href="#science" className="font-heading" style={{ fontSize: '32px', color: 'white', marginBottom: '40px' }} onClick={() => setMenuOpen(false)}>Why it works</a>
            <a href="#pricing" className="font-heading" style={{ fontSize: '32px', color: 'white', marginBottom: '60px' }} onClick={() => setMenuOpen(false)}>Pricing</a>
            <button className="btn-primary" onClick={() => { setMenuOpen(false); handleCall(); }}>Start Roasting</button>
            <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-muted)', fontSize: '13px' }}><span className="pulse-dot"></span> 1,247 people roasted today</p>
        </div>
      )}

      {/* SECTION 2 - HERO */}
      <section className="hero">
        <div className="hero-glow-1"></div>
        <div className="hero-glow-2"></div>
        {/* Floating Embers */}
        <div className="hero-particles">
          {Array.from({length: 15}).map((_, i) => (
            <div key={i} style={{
              position: 'absolute', width: '3px', height: '3px', background: 'var(--accent-primary)', borderRadius: '50%',
              left: `${Math.random() * 100}%`,
              bottom: `-20px`,
              opacity: Math.random() * 0.15 + 0.05,
              animation: `float-up ${20 + Math.random() * 15}s linear infinite ${Math.random() * -20}s`
            }} />
          ))}
          <style>{`@keyframes float-up { 0% { transform: translateY(0) translateX(0); } 100% { transform: translateY(-120vh) translateX(${Math.random() * 100 > 50 ? 50 : -50}px); } }`}</style>
        </div>

        <div className="container hero-container">
          <div className="hero-left fade-up">
            <div className="eyebrow font-mono">
              <div className="eyebrow-line"></div>
              // VERBAL SPARRING FOR STRESS RELIEF
            </div>
            <h1 className="hero-title font-hero">
              STRESSED?<br/>FIND A STRANGER.<br/><span className="accent">TRASH TALK.</span><br/>FEEL BETTER<span className="accent">.</span>
            </h1>
            <p className="hero-subtitle font-body">
              A safe, anonymous space to roast, vent, and get it all out with willing strangers. No judgment. No consequences. Just a microphone and permission to let loose.
            </p>
            <div className="hero-buttons">
              <button className="btn-primary" onClick={handleCall}>Find a Sparring Partner</button>
              <a href="#how"><button className="btn-ghost">See how it works</button></a>
            </div>
            <div className="mobile-buttons" style={{ display: 'none' }}>
               <button className="btn-primary" onClick={handleCall}>Find a Sparring Partner</button>
               <a href="#how" style={{ width: '100%' }}><button className="btn-ghost" style={{ width: '100%' }}>See how it works</button></a>
            </div>
            <div className="social-proof-line">
              <span className="pulse-dot" style={{width: 8, height: 8}}></span>
              <span className="white">1,247</span> people roasted today &middot; Average call: <span className="white">4m 32s</span>
            </div>
          </div>

          <div className="hero-right fade-up" style={{ transitionDelay: '0.2s' }}>
            <div className="call-btn-wrapper">
              {!connecting ? (
                <>
                  <div className="call-ring-1"></div>
                  <div className="call-ring-2"></div>
                  <div className="call-ring-3"></div>
                  <div className="call-halo"></div>
                  <div className="call-button-core" onClick={handleCall}>
                    <PhoneIcon />
                  </div>
                </>
              ) : (
                <>
                   <div style={{ width: '220px', height: '64px', borderRadius: '32px', background: 'var(--accent-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, position: 'relative' }}>
                      <span className="font-body" style={{ color: 'white', fontWeight: 600, fontSize: '16px' }}>Connecting...</span>
                   </div>
                   <div style={{ position: 'absolute', width: '224px', height: '68px', borderRadius: '34px', border: '2px solid color-mix(in srgb, var(--success) 40%, transparent)', borderTopColor: 'var(--success)', animation: 'spin 1s linear infinite' }} />
                   <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                </>
              )}
            </div>
            {!connecting && (
              <div className="call-btn-text">
                <h3 className="font-heading">TAP TO CALL</h3>
                <p className="font-mono">connect with a stranger instantly</p>
              </div>
            )}

            {/* Floating micro-stats */}
            <div className="float-stat tr font-mono">🎙 14 in queue</div>
            <div className="float-stat bl font-mono">⚡ ~12s wait</div>
            <div className="float-stat l font-mono">🔥 2.4k calls today</div>
          </div>
        </div>
      </section>

      {/* SECTION 3 - TRUST BAR */}
      <section className="trust-bar fade-up">
        <div className="container trust-flex font-mono">
          <div className="trust-item">⭐ <span className="white">4.8</span> rating</div>
          <div className="trust-divider"></div>
          <div className="trust-item">👥 <span className="white">50K+</span> users</div>
          <div className="trust-divider"></div>
          <div className="trust-item">🎙 <span className="white">2.4M</span> calls made</div>
          <div className="trust-divider"></div>
          <div className="trust-item">🔒 <span className="white">100%</span> anonymous</div>
          <div className="trust-divider"></div>
          <div className="trust-item">🧠 Therapist-informed</div>
        </div>
      </section>

      {/* SECTION 4 - MOCKUP */}
      <section className="mockup-section fade-up">
        <div className="container">
          <div className="section-head">
            <h2 className="font-heading">What a RageRoom call looks like</h2>
            <p className="font-body">No video. No profile pics. Just raw, anonymous audio.</p>
          </div>

          <div className="mockup-wrapper">
            <div className="callout left fade-up" style={{ transitionDelay: '0.2s' }}>
              "You have the personality of a wet napkin and the ambition of a speed bump."
            </div>

            <div className="call-card-mockup fade-up" style={{ transitionDelay: '0.1s' }}>
              <div className="live-badge font-mono">
                <span className="pulse-dot" style={{ background: 'var(--error)', marginRight: 0, width: 6, height: 6}}></span> LIVE CALL
              </div>
              
              <div className="audio-vis">
                <div className="avatar-ring left">A
                  <div className="audio-bars">
                    <div className="bar"></div><div className="bar"></div><div className="bar"></div><div className="bar"></div>
                  </div>
                </div>
                <div style={{ color: 'var(--accent-primary)' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                     <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                </div>
                <div className="avatar-ring right">B
                   <div className="audio-bars">
                    <div className="bar"></div><div className="bar"></div><div className="bar"></div><div className="bar"></div>
                  </div>
                </div>
              </div>

              <div className="timer-block">
                <h3 className="font-hero">03:42</h3>
                <p className="font-mono">of 5:00</p>
              </div>

              <div className="action-row">
                <button className="action-btn mute"><MuteIcon /></button>
                <button className="action-btn fire"><FlameIcon /></button>
                <button className="action-btn end"><EndCallIcon /></button>
              </div>
            </div>

            <div className="callout right fade-up" style={{ transitionDelay: '0.3s' }}>
              "Bold words from someone whose search history probably includes 'how to be interesting.'"
            </div>
          </div>
          
          <p className="font-body" style={{ fontStyle: 'italic', color: 'var(--text-muted)', marginTop: '48px' }}>
            Both strangers. Both laughing. Both feeling better.
          </p>
        </div>
      </section>

      {/* SECTION 5 - SCIENCE */}
      <section id="science" className="science-section fade-up">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow font-mono" style={{ justifyContent: 'center', marginBottom: 16 }}>// THE SCIENCE</div>
            <h2 className="font-heading">Your brain was built for this</h2>
            <p className="font-body">Peer-reviewed psychology meets primal instinct. Here's why controlled verbal sparring is genuinely therapeutic.</p>
          </div>

          <div className="science-grid">
            {[
              {
                title: "Cortisol drops in real-time",
                desc: "Vocalizing frustration directly activates your parasympathetic nervous system. Studies show cortisol levels can drop measurably within 4-6 minutes of expressive release. That's exactly one RageRoom call.",
                src: "Journal of Behavioral Medicine",
                icon: "🧠"
              },
              {
                title: "Suppression makes it worse",
                desc: "Research from Harvard shows that people who suppress anger experience higher baseline anxiety. Anger doesn't disappear when you ignore it — it metastasizes. Controlled release through verbal expression is the clinically supported alternative.",
                src: "Harvard Health Publishing",
                icon: "⚡"
              },
              {
                title: "Trash talk triggers laughter",
                desc: "Roasting and comedy share identical neurochemical pathways. The escalation-to-absurdity pattern in trash talk reliably triggers endorphin and oxytocin release. 89% of RageRoom calls end with both parties laughing.",
                src: "Internal analytics, 2024",
                icon: "🎭"
              },
              {
                title: "Build emotional armor",
                desc: "Regularly engaging in low-stakes verbal confrontation builds what psychologists call 'ego resilience' — the ability to take hits without crumbling. It's exposure therapy for your ego, and it genuinely makes you harder to rattle in real life.",
                src: "Ego Resilience Theory, Block & Block",
                icon: "🛡️"
              },
              {
                title: "Strangers unlock honesty",
                desc: "The 'stranger on a train' phenomenon is well-documented: humans are more authentic with people they'll never see again. RageRoom leverages this — you can be fully honest because there are zero social consequences.",
                src: "Simmel's Stranger Theory",
                icon: "👁️‍🗨️"
              },
              {
                title: "Active > Passive",
                desc: "Doomscrolling provides passive numbing. Verbal expression provides active release. Your nervous system knows the difference. One leaves you feeling empty; the other leaves you feeling lighter. Choose the one that actually works.",
                src: "ACT Framework",
                icon: "📱"
              }
            ].map((card, i) => (
               <div key={i} className="card sci-card fade-up" style={{ transitionDelay: `${i * 0.1}s` }}>
                 <div className="icon-pad">{card.icon}</div>
                 <h3 className="font-heading">{card.title}</h3>
                 <p className="font-body">{card.desc}</p>
                 <span className="font-mono">{card.src}</span>
               </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 - HOW IT WORKS */}
      <section id="how" style={{ background: 'var(--bg-primary)' }} className="fade-up">
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="eyebrow font-mono" style={{ justifyContent: 'center' }}>// GET STARTED</div>
          <h2 className="font-heading" style={{ fontSize: '40px', color: 'white', marginBottom: '16px' }}>Three taps. Instant release.</h2>
          <p className="font-body" style={{ color: 'var(--text-secondary)', fontSize: '18px', maxWidth: '600px', margin: '0 auto' }}>
            No signup essays. No profile building. No swiping. Just press, match, roast.
          </p>

          <div className="steps-row">
            <div className="dashed-line"></div>
            
            <div className="step-item fade-up">
              <div className="step-num font-hero">01</div>
              <h3 className="font-heading">Smash the button</h3>
              <p className="font-body">Tap the call button. That's it. You're instantly placed in the live queue with other people who are ready to spar.</p>
            </div>
            
            <div className="step-item fade-up" style={{ transitionDelay: '0.2s' }}>
              <div className="step-num font-hero">02</div>
              <h3 className="font-heading">Get matched in seconds</h3>
              <p className="font-body">Our matching system pairs you with another willing participant almost instantly. Both of you chose to be here. Consent is built in.</p>
            </div>
            
            <div className="step-item fade-up" style={{ transitionDelay: '0.4s' }}>
              <div className="step-num font-hero">03</div>
              <h3 className="font-heading">Let it all out</h3>
              <p className="font-body">5 minutes on the clock. No topics off-limits (within community guidelines). Say what you need to say. Hang up lighter.</p>
            </div>
          </div>

          <div className="match-badge font-mono fade-up">
             <span style={{ color: 'var(--accent-primary)' }}>⚡ 12 seconds</span> average match time
          </div>
        </div>
      </section>

      {/* SECTION 7 - FOMO PULSE BAR */}
      <section className="fomo-section fade-up">
        <div className="fomo-bar">
          <div className="fomo-overlay"></div>
          <div className="container fomo-container">
            <div className="fomo-left">
               <h4 className="font-heading"><span className="pulse-dot"></span> RageRoom is live</h4>
               <p className="font-body">Calls happening right now across 40+ countries</p>
            </div>
            <div className="fomo-center">
              <div className="num font-hero">{queueCount}</div>
              <span className="font-body">people in the queue right now</span>
            </div>
            <div className="fomo-right">
              <a href="#" className="font-body" onClick={handleCall}>Join the queue &rarr;</a>
              <p className="font-body">Free. Instant. Anonymous.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 - TESTIMONIALS */}
      <section style={{ background: 'var(--bg-primary)' }} className="fade-up">
        <div className="container text-center">
           <div className="eyebrow font-mono" style={{ justifyContent: 'center' }}>// WHAT THEY'RE SAYING</div>
           <h2 className="font-heading" style={{ fontSize: '40px', color: 'white', marginBottom: '16px' }}>Post-call reactions</h2>
           <p className="font-body" style={{ color: 'var(--text-secondary)', fontSize: '18px', maxWidth: '600px', margin: '0 auto 64px auto' }}>
             Real feedback from real strangers who came to fight and left feeling great.
           </p>

           <div className="test-masonry">
             <div className="card test-card fade-up">
               <p className="font-body">"I called this stranger a 'sentient participation trophy' and they hit me back with 'at least I got a trophy.' I've been laughing for 20 minutes."</p>
               <div className="divz"></div>
               <div className="test-bot font-mono"><span>Anonymous &middot; 3 hours ago</span><span style={{color: 'var(--accent-primary)', fontSize: 14}}>🔥🔥🔥🔥🔥</span></div>
             </div>
             <div className="card test-card fade-up">
               <p className="font-body">"I was having the worst day at work. 5 minutes of roasting a stranger and I literally felt my shoulders drop. This app is therapy disguised as chaos."</p>
               <div className="divz"></div>
               <div className="test-bot font-mono"><span>Anonymous &middot; 5 hours ago</span><span style={{color: 'var(--accent-primary)', fontSize: 14}}>🔥🔥🔥🔥🔥</span></div>
             </div>
             <div className="card test-card staff fade-up">
               <div className="staff-badge font-mono">STAFF PICK</div>
               <p className="font-body">"Two strangers screaming insults at each other and then saying 'yo that was actually really fun, you're cool' is the most human interaction I've had in months."</p>
               <div className="divz"></div>
               <div className="test-bot font-mono"><span>Anonymous &middot; 1 day ago</span><span style={{color: 'var(--accent-primary)', fontSize: 14}}>🔥🔥🔥🔥🔥</span></div>
             </div>
             <div className="card test-card fade-up">
               <p className="font-body">"My therapist told me to find healthy outlets for anger. Pretty sure she didn't mean this, but it works better than journaling."</p>
               <div className="divz"></div>
               <div className="test-bot font-mono"><span>Anonymous &middot; 2 days ago</span><span style={{color: 'var(--accent-primary)', fontSize: 14}}>🔥🔥🔥🔥🔥</span></div>
             </div>
             <div className="card test-card fade-up">
               <p className="font-body">"Got matched with someone who roasted my voice, my timing, and my 'audible lack of vitamin D.' I've never felt more alive."</p>
               <div className="divz"></div>
               <div className="test-bot font-mono"><span>Anonymous &middot; 1 week ago</span><span style={{color: 'var(--accent-primary)', fontSize: 14}}>🔥🔥🔥🔥🔥</span></div>
             </div>
             <div className="card test-card fade-up">
               <p className="font-body">"I'm a couples therapist. I use this app after sessions. Don't tell my clients."</p>
               <div className="divz"></div>
               <div className="test-bot font-mono"><span>Therapist &middot; 1 week ago</span><span style={{color: 'var(--accent-primary)', fontSize: 14}}>🔥🔥🔥🔥🔥</span></div>
             </div>
           </div>
        </div>
      </section>

      {/* SECTION 9 - GUIDELINES */}
      <section className="rules-section fade-up">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 className="font-heading" style={{ fontSize: '32px', color: 'white', marginBottom: '12px' }}>Chaos with consent</h2>
          <p className="font-body" style={{ color: 'var(--text-secondary)', fontSize: '16px', marginBottom: '48px' }}>RageRoom has rules. They exist to keep this fun for everyone.</p>

          <div className="rules-grid">
            <div className="rule-item fade-up">
              <div className="rule-icon">✅</div>
              <div className="rule-text">
                <h4 className="font-heading">Mutual consent required.</h4>
                <p className="font-body">Both people opted in. Either can hang up anytime.</p>
              </div>
            </div>
            <div className="rule-item fade-up">
              <div className="rule-icon">🚫</div>
              <div className="rule-text">
                <h4 className="font-heading">No hate speech.</h4>
                <p className="font-body">Roast the person, not their identity.</p>
              </div>
            </div>
            <div className="rule-item fade-up">
              <div className="rule-icon">🔒</div>
              <div className="rule-text">
                <h4 className="font-heading">Always anonymous.</h4>
                <p className="font-body">No personal info shared. Ever.</p>
              </div>
            </div>
            <div className="rule-item fade-up">
              <div className="rule-icon">🎯</div>
              <div className="rule-text">
                <h4 className="font-heading">It's about release, not abuse.</h4>
                <p className="font-body">Cross the line and you're out.</p>
              </div>
            </div>
          </div>
          
          <div style={{ marginTop: '48px' }}>
             <a href="#" className="font-body" style={{ color: 'var(--accent-primary)', fontSize: '14px' }}>Read full community guidelines &rarr;</a>
          </div>
        </div>
      </section>

      {/* SECTION 10 - PRICING */}
      <section id="pricing" style={{ background: 'var(--bg-primary)' }} className="fade-up">
        <div className="container text-center">
           <div className="eyebrow font-mono" style={{ justifyContent: 'center' }}>// PRICING</div>
           <h2 className="font-heading" style={{ fontSize: '40px', color: 'white', marginBottom: '16px' }}>Stupidly simple pricing</h2>
           <p className="font-body" style={{ color: 'var(--text-secondary)', fontSize: '18px', marginBottom: '64px' }}>
             Start for free. Upgrade when you're addicted.
           </p>

           <div className="pricing-grid">
             <div className="card price-card fade-up">
               <div style={{ textAlign: 'left' }}>
                  <span className="tag font-mono">FREE FOREVER</span>
                  <h3 className="font-heading">Venter</h3>
                  <div className="price-num font-hero">$0<sub>/month</sub></div>
                  <div className="price-div"></div>
                  <ul className="feat-list font-body">
                    <li><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Unlimited calls per day</li>
                    <li><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> 5 minutes per call</li>
                    <li><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Random matching</li>
                    <li><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Fully anonymous</li>
                    <li><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Community guidelines</li>
                  </ul>
                  <button className="btn-ghost" style={{ width: '100%' }}>Start for free</button>
               </div>
             </div>

             <div className="card price-card pro fade-up" style={{ transitionDelay: '0.2s' }}>
               <div className="most-pop font-mono">MOST POPULAR</div>
               <div style={{ textAlign: 'left' }}>
                  <span className="tag font-mono">PRO</span>
                  <h3 className="font-heading">Rager</h3>
                  <div className="price-num font-hero">$4.99<sub>/month</sub></div>
                  <p className="font-body" style={{fontStyle: 'italic', color: 'var(--text-muted)', fontSize: 13, marginTop: -8}}>Less than one angry coffee</p>
                  <div className="price-div"></div>
                  <ul className="feat-list font-body">
                    <li><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Everything in free</li>
                    <li><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Up to 30 minutes per call</li>
                    <li><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> <strong style={{color:'white'}}>Rematch</strong> — request same partner</li>
                    <li><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> <strong style={{color:'white'}}>Priority queue</strong> — jump to front</li>
                    <li><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> <strong style={{color:'white'}}>Rage Stats</strong> — track calls</li>
                    <li><svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg> Custom voice effects <span className="soon font-mono">SOON</span></li>
                  </ul>
                  <button className="btn-primary" style={{ width: '100%' }}>Upgrade to Rager</button>
               </div>
             </div>
           </div>

           <p className="font-body" style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '32px' }}>
             No credit card required to start. Cancel pro anytime.<br/>Roast refund policy: non-existent (you already said it).
           </p>
        </div>
      </section>

      {/* SECTION 11 - FINAL CTA */}
      <section className="final-cta fade-up">
        <div className="final-glow"></div>
        {/* Embers */}
        <div className="hero-particles">
          {Array.from({length: 15}).map((_, i) => (
            <div key={i} style={{
              position: 'absolute', width: '3px', height: '3px', background: 'var(--accent-primary)', borderRadius: '50%',
              left: `${Math.random() * 100}%`,
              bottom: `-20px`,
              opacity: Math.random() * 0.15 + 0.05,
              animation: `float-up ${20 + Math.random() * 15}s linear infinite ${Math.random() * -20}s`
            }} />
          ))}
        </div>

        <div className="container final-cta-wrap">
          <h2 className="font-hero">YOUR STRESS ISN'T GOING TO <span className="accent">YELL</span> AT ITSELF<span className="accent">.</span></h2>
          <p className="font-body">Join thousands of humans who discovered that screaming at a stranger is weirdly therapeutic.</p>
          
          <div className="call-btn-wrapper" style={{ margin: '0 auto 24px auto' }}>
             {!connecting ? (
                <>
                  <div className="call-ring-1"></div>
                  <div className="call-ring-2"></div>
                  <div className="call-ring-3"></div>
                  <div className="call-halo"></div>
                  <div className="call-button-core" onClick={handleCall}>
                    <PhoneIcon />
                  </div>
                </>
              ) : (
                <>
                   <div style={{ width: '220px', height: '64px', borderRadius: '32px', background: 'var(--accent-deep)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2, position: 'relative' }}>
                      <span className="font-body" style={{ color: 'white', fontWeight: 600, fontSize: '16px' }}>Connecting...</span>
                   </div>
                   <div style={{ position: 'absolute', width: '224px', height: '68px', borderRadius: '34px', border: '2px solid color-mix(in srgb, var(--success) 40%, transparent)', borderTopColor: 'var(--success)', animation: 'spin 1s linear infinite' }} />
                </>
              )}
          </div>
          {!connecting && (
            <div className="call-btn-text" style={{ marginBottom: '32px' }}>
              <h3 className="font-heading">TAP TO CALL</h3>
            </div>
          )}

          <p className="font-mono" style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '16px' }}>
            Free. Anonymous. Instant. No signup required.
          </p>
          <div className="social-proof-line" style={{ justifyContent: 'center' }}>
             <span className="pulse-dot" style={{width: 8, height: 8}}></span>
             <span className="white">1,247</span> people roasted today
          </div>
        </div>
      </section>

      {/* SECTION 12 - FOOTER */}
      <footer className="footer fade-up">
        <div className="container">
          <div className="ftg">
            <div className="ft-left">
              <div className="ft-logo font-hero"><span className="rage" style={{color: 'var(--accent-primary)'}}>RAGE</span><span className="room" style={{color: 'white'}}>ROOM</span></div>
              <p className="font-body">Built for humans who feel things.</p>
              <div className="socials">
                 <a href="#">X</a>
                 <a href="#">Ig</a>
                 <a href="#">Tt</a>
              </div>
            </div>

            <div className="ft-mid">
              <div className="ft-col font-body">
                <h5>Product</h5>
                <a href="#how">How it works</a>
                <a href="#pricing">Pricing</a>
                <a href="#">Download app <span className="soon font-mono">SOON</span></a>
                <a href="#">Status page</a>
              </div>
              <div className="ft-col font-body">
                <h5>Company</h5>
                <a href="#">About</a>
                <a href="#">Blog</a>
                <a href="#">Careers <span className="hiring font-mono">HIRING</span></a>
                <a href="#">Press kit</a>
              </div>
              <div className="ft-col font-body">
                <h5>Legal</h5>
                <a href="#">Privacy Policy</a>
                <a href="#">Terms of Service</a>
                <a href="#">Community Guidelines</a>
                <a href="#">Cookie Policy</a>
              </div>
            </div>
          </div>
          
          <div className="ft-bot font-body">
            <div>© 2025 RageRoom. All roasts reserved.</div>
            <div style={{ fontStyle: 'italic' }}>Made with frustration, late nights, and an unreasonable amount of orange.</div>
            <div>
              <select style={{ background: 'transparent', border: '1px solid var(--border-subtle)', color: 'var(--text-muted)', padding: '4px 8px', borderRadius: '4px', outline: 'none' }}>
                <option value="en">English</option>
                <option value="es">Español</option>
              </select>
            </div>
          </div>
        </div>
      </footer>

      {/* MOBILE BOTTOM NAV */}
      <div className={`mobile-bottom-bar ${showBottomNav ? 'visible' : ''}`}>
        <button className="mobile-bot-btn font-body" onClick={handleCall}>
          <span style={{ marginRight: 8, fontSize: 18 }}>🎙</span> Call a Stranger
        </button>
      </div>

      {/* AUTH MODAL */}
      <AuthModal
        isOpen={showAuth}
        onClose={closeAuthModal}
        onSuccess={handleAuthSuccess}
        defaultTab={authTab}
      />

      {/* PAGE TRANSITION */}
      {transitioning && (
        <div style={{
          position: 'fixed', inset: 0, background: 'var(--bg-primary)', zIndex: 9999,
          animation: 'page-transition 800ms ease forwards'
        }} />
      )}
      <style>{`
        @keyframes page-transition {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
      `}</style>
    </>
  );
}

export default App;
