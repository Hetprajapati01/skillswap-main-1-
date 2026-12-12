import { Link } from 'react-router-dom';

const popular = ['Design', 'Languages', 'Music', 'Technology', 'Cooking', 'Photography'];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <i/> A COMMUNITY THAT GROWS TOGETHER
          </span>

          <h1>
            Your next skill<br/>
            is <em>closer than</em><br/>
            you think.
          </h1>

          <p>
            Trade what you know for what you want to learn. No money, no pressure. Just people helping people grow.
          </p>

          <div className="hero-actions">
            <Link className="button button-dark" to="/browse">
              Explore skills <span>↗</span>
            </Link>
            <Link className="text-link" to="/register">
              Start swapping <span>→</span>
            </Link>
          </div>

          <div className="hero-proof">
            <div className="proof-avatars">
              <b>J</b>
              <b>M</b>
              <b>A</b>
              <b>+</b>
            </div>
            <span>
              <strong>2,400+</strong> skills shared this month
            </span>
          </div>
        </div>

        <div className="hero-art">
          <div className="orbit orbit-one"/>
          <div className="orbit orbit-two"/>
          <div className="swap-symbol">
            ↗<span>↙</span>
          </div>

          <div className="floating-note note-top">
            <span>↗</span>
            <div>
              <strong>YOU TEACH</strong>
              <b>Photography</b>
            </div>
          </div>

          <div className="floating-note note-bottom">
            <span className="note-lime">↙</span>
            <div>
              <strong>YOU LEARN</strong>
              <b>Spanish</b>
            </div>
          </div>

          <div className="hero-caption">A little give. A lot of grow.</div>
        </div>
      </section>

      <section className="section how-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">SIMPLE BY DESIGN</span>
            <h2>
              Good things happen<br/>
              when we <em>trade.</em>
            </h2>
          </div>
          <p>
            Learning is better together. Here’s how to make your first exchange happen.
          </p>
        </div>

        <div className="steps">
          <article>
            <span className="step-number">01</span>
            <div className="step-icon">✳</div>
            <h3>Share your skills</h3>
            <p>
              Tell the community what you can teach and what you’re excited to learn.
            </p>
          </article>

          <article>
            <span className="step-number">02</span>
            <div className="step-icon">↔</div>
            <h3>Find your match</h3>
            <p>
              Discover people whose skills and curiosity line up with yours.
            </p>
          </article>

          <article>
            <span className="step-number">03</span>
            <div className="step-icon">✦</div>
            <h3>Swap & grow</h3>
            <p>
              Make a plan, share what you know, and pick up something new.
            </p>
          </article>
        </div>
      </section>

      <section className="popular">
        <div>
          <span className="eyebrow">A WORLD OF POSSIBILITY</span>
          <h2>
            What are you<br/>
            <em>curious about?</em>
          </h2>
        </div>

        <div className="popular-list">
          {popular.map((s, i) => (
            <Link key={s} to={`/browse?skill=${encodeURIComponent(s)}`}>
              <span>0{i + 1}</span>
              {s}
              <b>↗</b>
            </Link>
          ))}
        </div>
      </section>

      <section className="cta">
        <div>
          <span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
          <h2>
            Know something.<br/>
            Learn <em>anything.</em>
          </h2>
        </div>

        <Link className="button button-lime" to="/register">
          Create your free profile <span>↗</span>
        </Link>
      </section>
    </>
  );
}