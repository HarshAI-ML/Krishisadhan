import React, { useEffect, useMemo, useState } from "react";
import "./Dashboard.css";
import { Link } from "react-router-dom";

const EmptyState = () => (
  <div className="empty">
    <h3>No listings yet</h3>
    <p>Create your first equipment listing to start earning.</p>
    <Link to="/hire" className="btn primary">Post Equipment</Link>
  </div>
);

const StatCard = ({ label, value, hint }) => (
  <div className="stat">
    <div className="stat-value">{value}</div>
    <div className="stat-label">{label}</div>
    {hint && <div className="stat-hint">{hint}</div>}
  </div>
);

const ListingCard = ({ item, onDelete }) => (
  <div className="listing">
    <div className="thumb">
      {item.preview ? <img src={item.preview} alt={item.title} /> : <div className="thumb-fallback">📷</div>}
    </div>
    <div className="meta">
      <div className="title-row">
        <h4>{item.title}</h4>
        <span className="chip">{item.category}</span>
      </div>
      <div className="sub">₹{item.pricePerDay}/day • {item.location}</div>
      <div className="dates">{item.availabilityStart || "—"} → {item.availabilityEnd || "—"}</div>
      <div className="actions-row">
        <Link to={`/hire`} className="btn secondary">Edit</Link>
        <button className="btn danger" onClick={() => onDelete(item.id)}>Delete</button>
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const [listings, setListings] = useState([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("my_listings") || "[]");
    setListings(data);
  }, []);

  const stats = useMemo(() => {
    const total = listings.length;
    const dailyRevenue = listings.reduce((s, it) => s + (parseFloat(it.pricePerDay) || 0), 0);
    const categoriesCovered = new Set(listings.map((l) => l.category)).size;
    return {
      total,
      dailyRevenue,
      categoriesCovered,
    };
  }, [listings]);

  const handleDelete = (id) => {
    const next = listings.filter((l) => l.id !== id);
    setListings(next);
    localStorage.setItem("my_listings", JSON.stringify(next));
  };

  return (
    <div className="dash">
      <div className="dash-header">
        <h1>Your Dashboard</h1>
        <p>Manage your equipment listings, track performance, and stay updated.</p>
      </div>

      <div className="stats">
        <StatCard label="Active Listings" value={stats.total} />
        <StatCard label="Potential Daily Revenue" value={`₹${stats.dailyRevenue}`} hint="Sum of prices/day" />
        <StatCard label="Categories Covered" value={stats.categoriesCovered} />
      </div>

      <div className="dash-actions">
        <Link to="/hire" className="btn primary">Post Equipment</Link>
      </div>

      {listings.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid-list">
          {listings.map((item) => (
            <ListingCard key={item.id} item={item} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;


