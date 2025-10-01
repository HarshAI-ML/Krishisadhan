import React from "react";
import "./services.css";
import PopularCategories from "../popular/PopularCategories";
import WhyChooseUs from "../why/WhyChooseUs";
import FAQ from "../faq/FAQ";

const OurServices = () => {
  const services = [
    { title: "Equipment Rental", description: "Rent farming equipment with ease." },
    { title: "Market Access", description: "Connect with buyers and sellers." },
  ];

  return (
    <div className="our-services-container">
      <h2 className="our-services-title">Our Services</h2>
      <div className="services-grid">
        {services.map((service, index) => (
          <div key={index} className="service-item">
            <h3 className="service-title">{service.title}</h3>
            <p className="service-description">{service.description}</p>
          </div>
        ))}
      </div>
      <p className="services-coming">More services coming soon…</p>
      <PopularCategories />
      <WhyChooseUs />
      <FAQ />
    </div>
  );
};

export default OurServices;
