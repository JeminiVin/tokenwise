
import Link from "next/link";

const features = [
  {
    icon: "⚡",
    title: "Smart Model Switching",
    desc: "Find cost-efficient AI models that meet your workload's quality requirements.",
    tag: "MODEL INTELLIGENCE",
  },
  {
    icon: "◈",
    title: "Cost Intelligence",
    desc: "Understand your AI spending with detailed token-level cost analysis.",
    tag: "COST ANALYTICS",
  },
  {
    icon: "⌘",
    title: "Intelligent Routing",
    desc: "Route simpler requests to smaller models without unnecessary expenses.",
    tag: "SMART ROUTING",
  },
  {
    icon: "▤",
    title: "Prompt Caching",
    desc: "Discover opportunities to reduce costs from repeated prompt prefixes.",
    tag: "COST REDUCTION",
  },
  {
    icon: "↗",
    title: "Batch Optimization",
    desc: "Calculate potential savings from requests that can be processed asynchronously.",
    tag: "PERFORMANCE",
  },
  {
    icon: "◎",
    title: "Shareable Reports",
    desc: "Save and share optimization insights through accessible public reports.",
    tag: "REPORTING",
  },
];

const steps = [
  {
    number: "01",
    icon: "⌘",
    title: "Describe your workload",
    desc: "Add your AI models, token usage and workload requirements.",
  },
  {
    number: "02",
    icon: "◈",
    title: "Analyze your costs",
    desc: "Evaluate your current spending and identify optimization opportunities.",
  },
  {
    number: "03",
    icon: "↗",
    title: "Discover savings",
    desc: "Explore smarter configurations and potential cost reductions.",
  },
];

const bars = [38, 55, 43, 68, 49, 76, 61, 85, 65, 93, 74, 100];

export default function Home() {
  return (
    <main className="tw-home">

      {/* NAVBAR */}
      <nav className="tw-navbar">
        <div className="container tw-nav-inner">
          <Link href="/" className="tw-brand">
            <span className="tw-brand-icon">T</span>
            Token<span className="tw-brand-accent">Wise</span>
            <span className="tw-brand-dot">.</span>
          </Link>

          <div className="tw-nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#about">About</a>
          </div>

          <div className="d-flex align-items-center gap-3">
            <Link href="/analyze" className="tw-nav-cta">
              Analyze Workload <span>↗</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="tw-hero">
        <div className="tw-hero-glow tw-glow-one" />
        <div className="tw-hero-glow tw-glow-two" />
        <div className="tw-grid-bg" />

        <div className="container tw-hero-container">

          <div className="tw-hero-content">
            <div className="tw-eyebrow tw-animate-up">
              <span className="tw-live-dot" />
              AI COST INTELLIGENCE PLATFORM
              <span className="tw-eyebrow-arrow">↗</span>
            </div>

            <h1 className="tw-animate-up tw-delay-1">
              Stop Overpaying
              <br />
              for <span className="tw-gradient">AI Intelligence.</span>
            </h1>

            <p className="tw-hero-description tw-animate-up tw-delay-2">
              Your AI infrastructure deserves smarter economics.
              Analyze LLM workloads, uncover hidden inefficiencies,
              and discover opportunities to optimize every token.
            </p>

            <div className="tw-hero-actions tw-animate-up tw-delay-3">
              <Link href="/analyze" className="tw-primary-btn">
                Analyze Your AI Costs
                <span>↗</span>
              </Link>

              <a href="#features" className="tw-secondary-btn">
                Explore Platform
                <span>↓</span>
              </a>
            </div>

            <div className="tw-hero-trust tw-animate-up tw-delay-4">
              <span>✓ Workload-level insights</span>
              <span className="tw-trust-divider" />
              <span>✓ Smarter model economics</span>
            </div>
          </div>

          {/* DASHBOARD PREVIEW */}
          <div className="tw-dashboard-wrap tw-animate-up tw-delay-3">

            <div className="tw-dashboard-orbit" />

            <div className="tw-dashboard">

              <div className="tw-dashboard-header">
                <div className="d-flex align-items-center gap-3">
                  <div className="tw-dashboard-logo">T</div>
                  <div>
                    <div className="tw-dashboard-title">
                      Cost Intelligence
                    </div>
                    <div className="tw-dashboard-subtitle">
                      Workload overview
                    </div>
                  </div>
                </div>

                <span className="tw-preview-badge">
                  <span /> DEMO PREVIEW
                </span>
              </div>

              <div className="tw-dashboard-heading">
                <div>
                  <h5>AI Spending Overview</h5>
                  <p>Illustrative optimization scenario</p>
                </div>
                <span className="tw-period-badge">Monthly</span>
              </div>

              <div className="row g-3">
                <div className="col-6 col-md-4">
                  <div className="tw-stat-card">
                    <div className="tw-stat-icon">◈</div>
                    <small>Current Cost</small>
                    <h4>$2,450</h4>
                    <span>Baseline spend</span>
                  </div>
                </div>

                <div className="col-6 col-md-4">
                  <div className="tw-stat-card">
                    <div className="tw-stat-icon">↘</div>
                    <small>Optimized Cost</small>
                    <h4>$1,420</h4>
                    <span>Potential scenario</span>
                  </div>
                </div>

                <div className="col-12 col-md-4">
                  <div className="tw-stat-card tw-savings-card">
                    <div className="tw-stat-icon">✦</div>
                    <small>Potential Savings</small>
                    <h4>$1,030</h4>
                    <span>42% illustrative reduction</span>
                  </div>
                </div>
              </div>

              <div className="tw-chart-panel">
                <div className="tw-chart-header">
                  <div>
                    <h6>Cost optimization trend</h6>
                    <p>Illustrative workload comparison</p>
                  </div>
                  <span className="tw-chart-label">12 PERIODS</span>
                </div>

                <div className="tw-chart-bars">
                  {bars.map((height, index) => (
                    <div className="tw-chart-column" key={index}>
                      <div
                        className="tw-chart-bar"
                        style={{
                          height: `${height}%`,
                          animationDelay: `${index * 70}ms`,
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div className="tw-chart-axis">
                  <span>START</span>
                  <span>PROGRESS</span>
                  <span>END</span>
                </div>
              </div>

              <div className="tw-dashboard-bottom">
                <span className="tw-bottom-icon">✦</span>
                <div>
                  <strong>Optimize your AI infrastructure</strong>
                  <p>Make every token work smarter.</p>
                </div>
                <span className="tw-bottom-arrow">↗</span>
              </div>

              <div className="tw-demo-note">
                All dashboard figures are illustrative, not actual customer results.
              </div>
            </div>

            <div className="tw-floating-card tw-float-top">
              <span className="tw-float-icon">⚡</span>
              <div>
                <small>Optimization</small>
                <strong>Cost efficiency</strong>
              </div>
            </div>

            <div className="tw-floating-card tw-float-bottom">
              <span className="tw-float-icon tw-float-green">✓</span>
              <div>
                <small>Analysis engine</small>
                <strong>Ready to analyze</strong>
              </div>
            </div>

          </div>
        </div>

        <div className="tw-hero-bottom">
          <span>BUILT FOR INTELLIGENT AI SPENDING</span>
          <div />
          <span>ANALYZE · OPTIMIZE · SAVE</span>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="tw-section tw-features">
        <div className="container">

          <div className="tw-section-heading">
            <div className="tw-section-label">THE TOKENWISE ADVANTAGE</div>

            <h2>
              Intelligence behind
              <br />
              <span className="tw-gradient">every token.</span>
            </h2>

            <p>
              Powerful optimization capabilities designed to make
              your LLM infrastructure more cost-efficient.
            </p>
          </div>

          <div className="row g-4">
            {features.map((feature, index) => (
              <div className="col-md-6 col-lg-4" key={feature.title}>
                <article
                  className="tw-feature-card"
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  <div className="tw-feature-top">
                    <div className="tw-feature-icon">
                      {feature.icon}
                    </div>
                    <span>{feature.tag}</span>
                  </div>

                  <h3>{feature.title}</h3>
                  <p>{feature.desc}</p>

                  <div className="tw-feature-bottom">
                    <span>EXPLORE CAPABILITY</span>
                    <span className="tw-feature-arrow">↗</span>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="tw-section tw-process">
        <div className="container">

          <div className="tw-section-heading">
            <div className="tw-section-label">SIMPLE BY DESIGN</div>

            <h2>
              From AI workload
              <br />
              to <span className="tw-gradient">smarter spending.</span>
            </h2>

            <p>
              A straightforward approach to understanding and
              improving your AI infrastructure costs.
            </p>
          </div>

          <div className="row g-4 tw-process-row">
            {steps.map((step, index) => (
              <div className="col-md-4" key={step.number}>
                <article className="tw-process-card">
                  <div className="tw-process-number">
                    {step.number}
                  </div>

                  <div className="tw-process-icon">
                    {step.icon}
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>

                  {index !== 2 && (
                    <div className="tw-process-arrow">→</div>
                  )}
                </article>
              </div>
            ))}
          </div>

          <div className="tw-process-cta">
            <Link href="/analyze" className="tw-primary-btn">
              Start Your Analysis <span>↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ABOUT / CTA */}
      <section id="about" className="tw-cta-section">
        <div className="container">
          <div className="tw-cta-box">
            <div className="tw-cta-glow" />

            <div className="tw-cta-content">
              <div className="tw-section-label">
                MAKE EVERY TOKEN COUNT
              </div>

              <h2>
                Your AI costs can
                <br />
                <span className="tw-gradient">work smarter.</span>
              </h2>

              <p>
                Take a closer look at your LLM workload.
                Find optimization opportunities and make
                more informed infrastructure decisions.
              </p>

              <Link href="/analyze" className="tw-cta-button">
                Analyze Your Workload
                <span>↗</span>
              </Link>

              <div className="tw-cta-caption">
                Start exploring your AI cost optimization opportunities.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="tw-footer">
        <div className="container">
          <div className="tw-footer-main">

            <div>
              <Link href="/" className="tw-brand">
                <span className="tw-brand-icon">T</span>
                Token<span className="tw-brand-accent">Wise</span>
                <span className="tw-brand-dot">.</span>
              </Link>

              <p className="tw-footer-description">
                Smarter economics for the AI era.
                Understand, optimize and manage your LLM costs.
              </p>
            </div>

            <div className="tw-footer-links">
              <span>EXPLORE</span>
              <a href="#features">Features</a>
              <a href="#how-it-works">How it works</a>
              <Link href="/analyze">Analyze Workload</Link>
            </div>

            <div className="tw-footer-links">
              <span>GET STARTED</span>
              <Link href="/analyze">Cost Analysis</Link>
              <a href="#about">About TokenWise</a>
            </div>
          </div>

          <div className="tw-footer-bottom">
            <span>© 2026 TokenWise. All rights reserved.</span>
            <span>Built for smarter AI spending. ✦</span>
          </div>
        </div>
      </footer>

    </main>
  );
}
