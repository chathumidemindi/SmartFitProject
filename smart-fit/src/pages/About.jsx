const AboutPage = () => (
  <section className="about">
    <header className="catalog-header">
      <h1>About SmartFit</h1>
      <p>SmartFit is an academic prototype reimagining how fashion e-commerce can feel thoughtful, welcoming, and transparent.</p>
    </header>

    <div className="about-grid">
      <article>
        <h2>Our Story</h2>
        <p>
          SmartFit was created to explore how virtual try-on and curated storytelling can remove friction from online shopping. We focus on blending tactile design cues with responsive technology so every visitor can picture their next outfit with confidence.
        </p>
      </article>

      <article>
        <h2>Project Vision</h2>
        <p>
          The experience highlights a clear customer journey: discover signature looks, preview garments on inclusive avatars, save favorites, and glide through a guided checkout. Each feature is intentionally rule-based, making it easy to understand why recommendations surface.
        </p>
      </article>

      <article>
        <h2>What&apos;s Next</h2>
        <p>
          Future iterations will swap placeholder data for live services, introduce collaborative wardrobe planning, and connect to real payment providers. Hooks are already in place so these integrations can land without disrupting the polished front-end experience.
        </p>
      </article>
    </div>
  </section>
);

export default AboutPage;
