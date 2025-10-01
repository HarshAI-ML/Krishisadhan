import React from "react";

const WhyChooseUs = () => {
  const points = [
    { head: "Verified Listings", text: "All equipment and owners are vetted for safety and reliability." },
    { head: "Transparent Pricing", text: "No hidden fees. Compare rates and book with confidence." },
    { head: "Secure Payments", text: "Protected transactions with digital receipts and support." },
    { head: "Local Support", text: "Help when you need it, from booking to returns." },
  ];

  return (
    <section className="why-section">
      <h3 className="why-title">Why choose us</h3>
      <div className="why-grid">
        {points.map((p) => (
          <div key={p.head} className="why-item">
            <h4 className="why-head">{p.head}</h4>
            <p className="why-text">{p.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default WhyChooseUs;

