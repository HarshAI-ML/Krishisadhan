import React from "react";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import "./carousel.css";
import { Link } from "react-router-dom";

const ImageCarousel = () => {
  return (
    <div className="carousel-container">
      <div className="hero-overlay">
        <h1 className="hero-title">Smart Farming, Simple Rentals</h1>
        <p className="hero-subtitle">Find, hire, or list farm equipment in minutes.</p>
        <div className="hero-ctas">
          <Link className="hero-cta primary" to="/rent">Explore Equipment</Link>
          <Link className="hero-cta secondary" to="/hire">List Your Equipment</Link>
        </div>
      </div>
      <Carousel
        showThumbs={false}
        infiniteLoop
        autoPlay
        interval={3500}
        stopOnHover
        dynamicHeight={false}
        showStatus={false}
        swipeable
        emulateTouch
      >
        <div>
          <img src="/locales/images/carousel1.jfif" alt="Rent farm equipment like tractors and attachments" />
        </div>
        <div>
          <img src="https://images.pexels.com/photos/325944/pexels-photo-325944.jpeg" alt="Harvesting crop" />
        </div>
        <div>
          <img src="https://images.pexels.com/photos/1443868/pexels-photo-1443868.jpeg" alt="Green farmlands" />
        </div>
      </Carousel>
    </div>
  );
};

export default ImageCarousel;
