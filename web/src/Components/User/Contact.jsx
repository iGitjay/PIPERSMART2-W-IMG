import { Link, useNavigate } from 'react-router-dom';
import './Contact.css';

export default function Contact() {
  const navigate = useNavigate();

  return (
    <div className="contact-container">
      {/* Header Section */}
      <div className="contact-header">
        <button className="back-button" onClick={() => navigate(-1)}>← Back</button>
        <h1>Contact Us</h1>
        <p>Get in touch with the PiperSmart development team</p>
      </div>

      {/* Main Content */}
      <div className="contact-content">
        {/* Contact Information Section */}
        <section className="contact-section">
          <h2>📞 Contact Information</h2>
          <div className="contact-details">
            <div className="contact-item">
              <div className="contact-icon">📧</div>
              <div className="contact-info">
                <h3>Email</h3>
                <p>billonedlloyd@gmail.com</p>
              </div>
            </div>
            <div className="contact-item">
              <div className="contact-icon">📱</div>
              <div className="contact-info">
                <h3>Phone</h3>
                <p>09633769724</p>
              </div>
            </div>
            <div className="contact-item">
              <div className="contact-icon">📘</div>
              <div className="contact-info">
                <h3>Facebook</h3>
                <p>Yu lo</p>
              </div>
            </div>
          </div>
        </section>

        {/* Additional Info */}
        <section className="contact-section">
          <h2>💬 Get In Touch</h2>
          <p>
            Have questions about PiperSmart or need support? Feel free to reach out to us
            through any of the contact methods above. We're here to help with your black
            pepper farming needs.
          </p>
        </section>
      </div>
    </div>
  );
}
