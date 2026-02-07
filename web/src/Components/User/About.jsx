import { Link } from 'react-router-dom';
import './About.css';
import Header from '../shared/Header';

export default function About() {
  return (
    <div className="about-container">
      <Header />

      {/* Header Section */}
      <div className="about-header">
        <h1>About PiperSmart</h1>
        <p>Your comprehensive solution for black pepper farming and disease management</p>
      </div>

      {/* Main Content */}
      <div className="about-content">
        {/* Black Pepper Section */}
        <section className="about-section">
          <h2>🌶️ About Black Pepper</h2>
          <div className="section-content">
            <div className="text-content">
              <p>
                Black pepper (Piper nigrum) is one of the world's most important and oldest spices,
                originating from the Malabar Coast of India. Known as the "King of Spices," it has
                been a cornerstone of global trade for centuries.
              </p>
              <p>
                The PiperSmart platform is designed specifically for black pepper farmers, providing
                cutting-edge tools for disease identification, weather monitoring, and community
                support to ensure healthy and productive pepper plantations.
              </p>
            </div>
            <div className="image-placeholder">
              <img src="../../../plant.jpg" alt="Black Pepper Plant" />
            </div>
          </div>
        </section>

        {/* System Features Section */}
        <section className="about-section">
          <h2>🚀 Our System</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Leaf Analysis</h3>
              <p>Advanced AI-powered disease detection using leaf image analysis</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🌤️</div>
              <h3>Weather Monitoring</h3>
              <p>Real-time weather data and forecasts for optimal farming decisions</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🗺️</div>
              <h3>Macromapping</h3>
              <p>Comprehensive mapping tools for plantation management</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💬</div>
              <h3>Community Forum</h3>
              <p>Connect with fellow farmers and share knowledge</p>
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="about-section">
          <h2>🎯 Our Mission</h2>
          <div className="mission-content">
            <p>
              At PiperSmart, we believe in empowering black pepper farmers with technology
              to overcome challenges and maximize their yields. Our platform combines
              traditional farming wisdom with modern AI and data-driven insights.
            </p>
            <p>
              We are committed to sustainable farming practices, disease prevention, and
              building a supportive community of farmers who can learn from each other
              and thrive together.
            </p>
          </div>
        </section>

        {/* Developers Section */}
        <section className="about-section">
          <h2>👨‍💻 Our Developers</h2>
          <div className="developers-list">
            <div className="developer">
              <h3>Even Lloyd S. Billoned</h3>
            </div>
            <div className="developer">
              <h3>Yhanskie Adriel D. Cipriano</h3>
            </div>
            <div className="developer">
              <h3>Jenard D. Inojales</h3>
            </div>
            <div className="developer">
              <h3>Lord Cedric O. Villa</h3>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="about-section cta-section">
          <h2>Ready to Get Started?</h2>
          <p>Join thousands of farmers who trust PiperSmart for their black pepper farming needs.</p>
          <div className="cta-buttons">
            <Link to="/register" className="btn-primary">Get Started</Link>
            <Link to="/forum" className="btn-secondary">Join Community</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
