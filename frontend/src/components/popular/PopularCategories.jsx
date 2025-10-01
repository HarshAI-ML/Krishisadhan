import React from "react";

const PopularCategories = () => {
  const categories = [
    {
      label: "Tractors",
      img: "https://tse1.mm.bing.net/th/id/OIP.jaJYcNxBCW9e-rHcZ5JSOAHaGU?pid=Api&P=0&h=180",
    },
    {
      label: "Rotavators",
      img: "https://tse2.mm.bing.net/th/id/OIP.Mdoow3lFsdA1hJslu-StnQHaFU?pid=Api&P=0&h=180",
    },
    {
      label: "Harvesters",
      img: "https://tse1.mm.bing.net/th/id/OIP.slg6Z2wmEuPiklXDC77r3QHaEK?pid=Api&P=0&h=180",
    },
    {
      label: "Sprayers",
      img: "https://tse4.mm.bing.net/th/id/OIP.isjUVEg608w48XV318W2cAHaJM?pid=Api&P=0&h=180",
    },
  ];

  return (
    <section className="popular-section">
      <h3 className="popular-title">Popular Categories</h3>
      <p className="popular-subtitle">Browse equipment by category</p>
      <div className="popular-grid">
        {categories.map((c) => (
          <div key={c.label} className="popular-card">
            <div className="popular-img-wrap">
              <img src={c.img} alt={`${c.label} category`} />
            </div>
            <div className="popular-card-footer">
              <span className="popular-label">{c.label}</span>
              <span className="popular-cta">Explore →</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PopularCategories;

