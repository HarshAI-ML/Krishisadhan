import React, { useState } from "react";
import "./faq.css";

const FAQ = () => {
  const items = [
    { q: "Is there a security deposit?", a: "Some listings may require a refundable deposit. It’s clearly shown before you confirm the booking." },
    { q: "What if equipment gets damaged?", a: "Report damages immediately. The responsibility depends on the agreement and inspection reports at handover/return." },
    { q: "Can I cancel a booking?", a: "Yes. Free cancellations are allowed within a grace period; after that, nominal charges may apply." },
    { q: "Do I need ID verification?", a: "Yes, valid government ID and basic KYC are required for both renters and owners." },
    { q: "Is delivery available?", a: "Many owners offer delivery and pickup at additional cost. You can filter for delivery-enabled listings." },
    { q: "How do pickup and return work?", a: "Meet at the scheduled time for inspection, handover the equipment, and repeat inspection on return to close the booking." },
    { q: "When is support available?", a: "Support is available 8 AM–8 PM on working days, with limited emergency assistance after hours." },
  ];

  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="faq-section">
      <h3 className="faq-title">FAQs</h3>
      <div className="faq-list">
        {items.map((item, idx) => (
          <div key={item.q} className={`faq-item ${openIndex === idx ? "open" : ""}`}>
            <button className="faq-question" onClick={() => setOpenIndex(openIndex === idx ? -1 : idx)} aria-expanded={openIndex === idx}>
              <span>{item.q}</span>
              <span className="faq-icon">{openIndex === idx ? "−" : "+"}</span>
            </button>
            <div className="faq-answer" style={{ maxHeight: openIndex === idx ? "240px" : 0 }}>
              <p>{item.a}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FAQ;


