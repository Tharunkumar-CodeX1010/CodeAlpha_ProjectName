import { Link } from "react-router-dom";
import {
  Disc3,
  ArrowRight,
  Music2,
  Users,
  Share2,
  Search,
  Heart,
  MessageCircle,
  Bookmark,
  Play,
  Headphones,
} from "lucide-react";

const FEATURED = [
  { src: "/covers/midnight-drive.svg", title: "Midnight Drive", artist: "Kai Rivers", rot: "-5deg" },
  { src: "/covers/monsoon-rain.svg", title: "Monsoon Rain", artist: "Raga & Rhyme", rot: "4deg" },
  { src: "/covers/crimson-skies.svg", title: "Crimson Skies", artist: "The Amplifiers", rot: "-2deg" },
  { src: "/covers/palm-court.svg", title: "Palm Court", artist: "Blue Note Collective", rot: "6deg" },
];

const MOMENTS = [
  {
    name: "Priya Sharma",
    user: "@priya",
    text: "City lights + boom bap = the only equation I need.",
    tag: "#HipHop",
    time: "2h",
    likes: 28,
    comments: 6,
    cover: "/covers/concrete-poetry.svg",
    track: "Concrete Poetry",
    artist: "Boom Bap Theory",
  },
  {
    name: "Maya Iyer",
    user: "@maya",
    text: "Late night coding hits different with this one.",
    tag: "#LoFi",
    time: "5h",
    likes: 42,
    comments: 9,
    cover: "/covers/midnight-drive.svg",
    track: "Midnight Drive",
    artist: "Kai Rivers",
  },
];

const VALUES = [
  { icon: Music2, title: "Music", text: "Share the song. Every post can carry a track." },
  { icon: Users, title: "People", text: "Follow listeners who match your frequency." },
  { icon: Share2, title: "Sharing", text: "Turn a listen into a conversation in one tap." },
  { icon: Search, title: "Discovery", text: "Find songs, artists and hashtags worth hearing." },
];

const Landing = () => {
  return (
    <div className="landing">
      <header className="landing__header">
        <Link to="/" className="brand">
          <span className="brand__mark">
            <Disc3 size={22} strokeWidth={1.8} />
          </span>
          <span className="brand__text">CONNECTLY</span>
        </Link>
        <nav className="landing__nav">
          <Link to="/login" className="btn btn--ghost">Sign in</Link>
          <Link to="/register" className="btn btn--primary">Join Connectly</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero__copy">
          <p className="hero__kicker">
            <Headphones size={14} /> A music-first social network
          </p>
          <h1 className="hero__title">
            Find your <em>sound.</em>
            <br />
            Find your <em>people.</em>
          </h1>
          <p className="hero__lede">
            Discover songs, share music moments, and connect with people who
            listen like you.
          </p>
          <div className="hero__cta">
            <Link to="/register" className="btn btn--primary btn--lg">
              Join Connectly <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn btn--outline btn--lg">
              Discover Music
            </Link>
          </div>
          <div className="hero__proof">
            <span>Posts</span>
            <span>Likes</span>
            <span>Comments</span>
            <span>Follows</span>
            <span>Polls</span>
          </div>
        </div>

        <div className="hero__wall" aria-hidden="true">
          <div className="hero__grid">
            {FEATURED.map((c, i) => (
              <figure key={c.title} className="hero__card" style={{ "--rot": c.rot }}>
                <img src={c.src} alt="" />
                <figcaption>
                  <strong>{c.title}</strong>
                  <span>{c.artist}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="hero__wall-note">The Sound Wall — tonight's rotation.</p>
        </div>
      </section>

      <section className="values">
        {VALUES.map((v) => (
          <div className="value" key={v.title}>
            <v.icon size={22} strokeWidth={1.6} />
            <h3>{v.title}</h3>
            <p>{v.text}</p>
          </div>
        ))}
      </section>

      <section className="moments">
        <div className="section-head">
          <h2 className="section-head__title">Music moments, live</h2>
          <p className="section-head__sub">
            Real posts from people like you. This is the Connectly feed.
          </p>
        </div>

        <div className="moments__grid">
          {MOMENTS.map((m) => (
            <article className="moment-card" key={m.track}>
              <header className="moment-card__head">
                <span className="moment-card__avatar">{m.name[0]}</span>
                <div>
                  <strong>{m.name}</strong>
                  <span>{m.user} · {m.time}</span>
                </div>
              </header>
              <p className="moment-card__text">
                {m.text} <span className="hash">{m.tag}</span>
              </p>
              <div className="moment-card__track">
                <img src={m.cover} alt={m.track} />
                <div>
                  <strong>{m.track}</strong>
                  <span>{m.artist}</span>
                </div>
                <button className="icon-btn icon-btn--solid" aria-label="Play preview">
                  <Play size={16} />
                </button>
              </div>
              <footer className="moment-card__foot">
                <span><Heart size={16} /> {m.likes}</span>
                <span><MessageCircle size={16} /> {m.comments}</span>
                <span><Bookmark size={16} /></span>
              </footer>
            </article>
          ))}
        </div>
      </section>

      <section className="cta-strip">
        <h2>Your playlists have a community.</h2>
        <p>Every song you love is a conversation waiting to happen.</p>
        <Link to="/register" className="btn btn--primary btn--lg">
          Start sharing <ArrowRight size={18} />
        </Link>
      </section>

      <footer className="landing__footer">
        <div className="brand brand--light">
          <span className="brand__mark"><Disc3 size={18} /></span>
          <span className="brand__text">CONNECTLY</span>
        </div>
        <p>Find your sound. Find your people.</p>
        <p className="landing__footer-legal">Built for the CodeAlpha Social Media Platform task.</p>
      </footer>
    </div>
  );
};

export default Landing;
