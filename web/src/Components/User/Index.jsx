import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Index.css';
import Header from '../shared/Header';
import Footer from '../shared/Footer';
import bp1 from '../../../../picturesofbp/bp1.jpg';
import bp2 from '../../../../picturesofbp/bp2.jpg';
import bp3 from '../../../../picturesofbp/bp3.jpg';
import bp4 from '../../../../picturesofbp/bp4.jpg';
import bp5 from '../../../../picturesofbp/bp5.jpg';
import bp6 from '../../../../picturesofbp/bp6.jpg';

export default function Index() {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: 'Black Pepper Disease Detection',
      description: 'Advanced AI-powered analysis for early disease detection in black pepper crops',
      image: bp1,
    },
    {
      title: 'Protect Your Crops',
      description: 'Identify diseases early and take preventive measures to save your harvest',
      image: bp2,
    },
    {
      title: 'Smart Farming Solutions',
      description: 'Using machine learning to support sustainable pepper farming practices',
      image: bp3,
    },
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className="index-container">
      {/* Header */}
      <Header />

      {/* Hero Carousel */}
      <section className="hero">
        <div className="carousel">
          <div className="carousel-slide" style={{ backgroundImage: `url(${slides[currentSlide].image})` }}>
            <div className="carousel-overlay">
              <div className="carousel-content">
                <h2>{slides[currentSlide].title}</h2>
                <p>{slides[currentSlide].description}</p>
              </div>
            </div>
          </div>
          <button className="carousel-btn prev" onClick={prevSlide}>❮</button>
          <button className="carousel-btn next" onClick={nextSlide}>❯</button>
          <div className="carousel-indicators">
            {slides.map((_, index) => (
              <span
                key={index}
                className={`indicator ${index === currentSlide ? 'active' : ''}`}
                onClick={() => setCurrentSlide(index)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="about" id="about">
        <div className="about-content-wrapper">
          <img 
            src="https://undraw.co/api/illustration/agriculture?fill=22c55e" 
            alt="Smart Farming"
            className="about-illustration"
          />
          <div className="about-content">
            <h3>ABOUT PIPERSMART</h3>
            <p>
              PiperSmart is an innovative agricultural technology solution designed to help pepper farmers
              detect and manage diseases in their crops using advanced artificial intelligence and machine learning.
              Our platform provides early disease detection, enabling farmers to take timely action and protect their harvests.
            </p>
            <a href="#learn-more" className="read-more">Read more →</a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features" id="features">
        <h2>Key Features</h2>
        <div className="features-grid">
          <motion.div 
            className="feature-item"
            whileHover={{ y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <img src="https://undraw.co/api/illustration/detection?fill=22c55e" alt="Disease Detection" className="feature-img" />
            <h3>Disease Detection</h3>
            <p>Advanced AI analysis of pepper leaves for disease identification</p>
          </motion.div>
          <motion.div 
            className="feature-item"
            whileHover={{ y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <img src="https://undraw.co/api/illustration/analytics?fill=22c55e" alt="Expert Analysis" className="feature-img" />
            <h3>Expert Analysis</h3>
            <p>Get comprehensive disease analysis and treatment recommendations</p>
          </motion.div>
          <motion.div 
            className="feature-item"
            whileHover={{ y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <img src="https://undraw.co/api/illustration/mobile_devices?fill=22c55e" alt="Smart Solutions" className="feature-img" />
            <h3>Smart Solutions</h3>
            <p>Access PiperSmart on any device, anywhere on your farm</p>
          </motion.div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="how-it-works" id="how-it-works">
        <h2>How It Works</h2>
        <div className="steps">
          {[1, 2, 3, 4].map((step, idx) => (
            <motion.div
              key={idx}
              className="step"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
            >
              <div className="step-number">{step}</div>
              <h4>{['Capture Image', 'Upload', 'AI Analysis', 'Get Results'][idx]}</h4>
              <p>{['Take a photo of the affected pepper leaf', 'Upload the image to PiperSmart', 'Our AI analyzes the image instantly', 'Receive disease diagnosis and treatment advice'][idx]}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <motion.section 
        className="cta"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <h2>Ready to Protect Your Pepper Crops?</h2>
        <p>Join thousands of farmers using PiperSmart</p>
        <Link to="/register" className="btn-primary">Get Started Today</Link>
      </motion.section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
