import React, { useState, useEffect } from 'react';
import './News.css';

const News = () => {
  const [activeCard, setActiveCard] = useState(0);
  
  // Sample farming technology news data
  const farmingNews = [
    {
      id: 1,
      title: "AI-Powered Crop Monitoring Revolution",
      description: "Advanced AI systems are now helping farmers monitor crop health in real-time using satellite imagery and drone technology.",
      image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=250&fit=crop",
      category: "AI Technology",
      date: "2024-10-01",
      readTime: "3 min read"
    },
    {
      id: 2,
      title: "Smart Irrigation Systems Save 40% Water",
      description: "IoT-enabled irrigation systems with soil moisture sensors are helping farmers reduce water consumption while increasing crop yields.",
      image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&h=250&fit=crop",
      category: "Smart Farming",
      date: "2024-09-28",
      readTime: "4 min read"
    },
    {
      id: 3,
      title: "Precision Agriculture with GPS Technology",
      description: "GPS-guided tractors and precision planting equipment are revolutionizing farming efficiency and reducing operational costs.",
      image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=400&h=250&fit=crop",
      category: "Precision Tech",
      date: "2024-09-25",
      readTime: "5 min read"
    },
    {
      id: 4,
      title: "Drone Technology for Pest Management",
      description: "Agricultural drones equipped with multispectral cameras can detect pest infestations early, enabling targeted treatment.",
      image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&h=250&fit=crop",
      category: "Drone Tech",
      date: "2024-09-22",
      readTime: "4 min read"
    },
    {
      id: 5,
      title: "Blockchain in Agricultural Supply Chain",
      description: "Blockchain technology is ensuring transparency and traceability in the agricultural supply chain from farm to consumer.",
      image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&h=250&fit=crop",
      category: "Blockchain",
      date: "2024-09-20",
      readTime: "6 min read"
    },
    {
      id: 6,
      title: "Vertical Farming: The Future of Agriculture",
      description: "Indoor vertical farms using LED lighting and hydroponic systems are producing crops year-round with 95% less water.",
      image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&h=250&fit=crop",
      category: "Indoor Farming",
      date: "2024-09-18",
      readTime: "7 min read"
    }
  ];

  // Technology flashcards data
  const techFlashcards = [
    {
      id: 1,
      title: "IoT Sensors",
      description: "Smart sensors monitor soil moisture, temperature, and nutrient levels",
      icon: "🌡️",
      benefits: ["Real-time monitoring", "Automated irrigation", "Data-driven decisions"]
    },
    {
      id: 2,
      title: "Satellite Imaging",
      description: "High-resolution satellite data for crop health analysis",
      icon: "🛰️",
      benefits: ["Large-scale monitoring", "Early problem detection", "Yield prediction"]
    },
    {
      id: 3,
      title: "Machine Learning",
      description: "AI algorithms predict weather patterns and optimize farming",
      icon: "🤖",
      benefits: ["Weather forecasting", "Crop optimization", "Risk assessment"]
    },
    {
      id: 4,
      title: "GPS Guidance",
      description: "Precision navigation for tractors and farming equipment",
      icon: "📍",
      benefits: ["Accurate planting", "Reduced overlap", "Fuel efficiency"]
    }
  ];

  // Auto-rotate flashcards
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveCard((prev) => (prev + 1) % techFlashcards.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [techFlashcards.length]);

  return (
    <div className="news-container">
      <div className="news-header">
        <h1>Agricultural Technology News</h1>
        <p>Stay updated with the latest innovations in farming technology</p>
      </div>

      {/* Technology Flashcards Section */}
      <section className="flashcards-section">
        <h2>Latest Technology Trends</h2>
        <div className="flashcards-container">
          {techFlashcards.map((card, index) => (
            <div 
              key={card.id}
              className={`flashcard ${index === activeCard ? 'active' : ''}`}
              onClick={() => setActiveCard(index)}
            >
              <div className="card-icon">{card.icon}</div>
              <h3>{card.title}</h3>
              <p>{card.description}</p>
              <div className="benefits">
                {card.benefits.map((benefit, idx) => (
                  <span key={idx} className="benefit-tag">{benefit}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flashcard-indicators">
          {techFlashcards.map((_, index) => (
            <button
              key={index}
              className={`indicator ${index === activeCard ? 'active' : ''}`}
              onClick={() => setActiveCard(index)}
            />
          ))}
        </div>
      </section>

      {/* News Articles Section */}
      <section className="news-articles">
        <h2>Recent News & Updates</h2>
        <div className="news-grid">
          {farmingNews.map((article) => (
            <article key={article.id} className="news-card">
              <div className="news-image">
                <img src={article.image} alt={article.title} />
                <div className="category-badge">{article.category}</div>
              </div>
              <div className="news-content">
                <div className="news-meta">
                  <span className="date">{new Date(article.date).toLocaleDateString()}</span>
                  <span className="read-time">{article.readTime}</span>
                </div>
                <h3>{article.title}</h3>
                <p>{article.description}</p>
                <button className="read-more-btn">Read More</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Quick Stats Section */}
      <section className="quick-stats">
        <h2>Technology Impact</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">40%</div>
            <div className="stat-label">Water Savings</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">25%</div>
            <div className="stat-label">Yield Increase</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">60%</div>
            <div className="stat-label">Cost Reduction</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">80%</div>
            <div className="stat-label">Efficiency Gain</div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default News;
