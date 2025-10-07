import React, { useState } from 'react';
import './Contact.css';

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Create mailto link with form data
    const subject = encodeURIComponent(formData.subject || 'Inquiry from Krishisadhan Platform');
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
    );
    
    window.location.href = `mailto:krishisadhan@gmail.com?subject=${subject}&body=${body}`;
  };

  return (
    <div className="contact-container">
      <div className="contact-header">
        <h1>Contact Us</h1>
        <p>We're here to help! Get in touch with us for any queries or feedback.</p>
      </div>

      <div className="contact-content">
        <div className="contact-info">
          <div className="info-card">
            <div className="info-icon">
              <span>📧</span>
            </div>
            <div className="info-content">
              <h3>Email Support</h3>
              <p>For any queries related to platform or general feedback, write an email to:</p>
              <a href="mailto:krishisadhan@gmail.com" className="contact-link">
                krishisadhan@gmail.com
              </a>
              <p className="info-note">We typically respond within 24 hours</p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">
              <span>📞</span>
            </div>
            <div className="info-content">
              <h3>Phone Support</h3>
              <p>Call us directly for immediate assistance:</p>
              <a href="tel:+919158564790" className="contact-link">
                +91 9158564790
              </a>
              <p className="info-note">Available Mon-Fri, 9:00 AM - 6:00 PM</p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">
              <span>🏢</span>
            </div>
            <div className="info-content">
              <h3>Platform Support</h3>
              <p>Get help with:</p>
              <ul className="support-list">
                <li>Equipment rental queries</li>
                <li>Payment and booking issues</li>
                <li>Account management</li>
                <li>Technical support</li>
                <li>General feedback</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="contact-form-section">
          <div className="form-card">
            <h2>Send us a Message</h2>
            <p>Fill out the form below and we'll get back to you soon!</p>
            
            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Your Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Your Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="subject">Subject</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What is this regarding?"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="message">Message</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Please describe your query or feedback in detail..."
                  rows="6"
                  required
                ></textarea>
              </div>

              <button type="submit" className="submit-btn">
                Send Message via Email
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="contact-footer">
        <div className="footer-content">
          <h3>Krishisadhan</h3>
          <p>Empowering farmers through technology and equipment sharing</p>
          <div className="quick-contact">
            <a href="mailto:krishisadhan@gmail.com" className="quick-link">
              📧 krishisadhan@gmail.com
            </a>
            <a href="tel:+919158564790" className="quick-link">
              📞 +91 9158564790
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
