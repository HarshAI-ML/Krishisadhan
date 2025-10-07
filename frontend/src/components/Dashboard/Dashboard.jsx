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
  const [rentedEquipment, setRentedEquipment] = useState([]);
  const [activeTab, setActiveTab] = useState('listings');

  useEffect(() => {
    const listingsData = JSON.parse(localStorage.getItem("my_listings") || "[]");
    const paymentsData = JSON.parse(localStorage.getItem("user_payments") || "[]");
    setListings(listingsData);
    setRentedEquipment(paymentsData);
  }, []);

  const stats = useMemo(() => {
    const totalListings = listings.length;
    const dailyRevenue = listings.reduce((s, it) => s + (parseFloat(it.pricePerDay) || 0), 0);
    const categoriesCovered = new Set(listings.map((l) => l.category)).size;
    const totalRented = rentedEquipment.length;
    const totalSpent = rentedEquipment.reduce((s, payment) => s + payment.totalPayment, 0);
    
    return {
      totalListings,
      dailyRevenue,
      categoriesCovered,
      totalRented,
      totalSpent
    };
  }, [listings, rentedEquipment]);

  const handleDelete = (id) => {
    const next = listings.filter((l) => l.id !== id);
    setListings(next);
    localStorage.setItem("my_listings", JSON.stringify(next));
  };

  const downloadReceipt = (payment) => {
    const receiptContent = `
KRISHISADHAN EQUIPMENT RENTAL
==============================

Payment Receipt
---------------
Payment ID: ${payment.paymentId}
Date: ${new Date(payment.paymentDate).toLocaleDateString()}
Status: ${payment.status.toUpperCase()}

Equipment Details:
${payment.items.map(item => `
- ${item.name}
  Duration: ${item.start_date} to ${item.end_date}
  Days: ${item.rentalDays}
  Rental: ₹${item.rentAmount?.toLocaleString()}
  Deposit: ₹${item.deposit?.toLocaleString()}
`).join('')}

Payment Summary:
Total Rental Amount: ₹${payment.totalRent?.toLocaleString()}
Total Security Deposit: ₹${payment.totalDeposit?.toLocaleString()}
GRAND TOTAL: ₹${payment.totalPayment?.toLocaleString()}

Digital Signature: ${payment.digitalSignature}

Thank you for choosing Krishisadhan!
    `;
    
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt_${payment.paymentId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dash">
      <div className="dash-header">
        <h1>Your Dashboard</h1>
        <p>Manage your equipment listings, track bookings, and view receipts.</p>
      </div>

      <div className="stats">
        <StatCard label="Active Listings" value={stats.totalListings} />
        <StatCard label="Potential Daily Revenue" value={`₹${stats.dailyRevenue}`} hint="Sum of prices/day" />
        <StatCard label="Equipment Rented" value={stats.totalRented} />
        <StatCard label="Total Spent" value={`₹${stats.totalSpent?.toLocaleString()}`} hint="Including deposits" />
      </div>

      <div className="dash-tabs">
        <button 
          className={`tab-btn ${activeTab === 'listings' ? 'active' : ''}`}
          onClick={() => setActiveTab('listings')}
        >
          My Listings ({stats.totalListings})
        </button>
        <button 
          className={`tab-btn ${activeTab === 'rented' ? 'active' : ''}`}
          onClick={() => setActiveTab('rented')}
        >
          Rented Equipment ({stats.totalRented})
        </button>
      </div>

      <div className="dash-actions">
        <Link to="/hire" className="btn primary">Post Equipment</Link>
        <Link to="/rent" className="btn secondary">Browse Equipment</Link>
      </div>

      {activeTab === 'listings' && (
        <>
          {listings.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid-list">
              {listings.map((item) => (
                <ListingCard key={item.id} item={item} onDelete={handleDelete} />
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'rented' && (
        <div className="rented-equipment">
          {rentedEquipment.length === 0 ? (
            <div className="empty">
              <h3>No rented equipment</h3>
              <p>You haven't rented any equipment yet.</p>
              <Link to="/rent" className="btn primary">Browse Equipment</Link>
            </div>
          ) : (
            <div className="payment-list">
              {rentedEquipment.map((payment) => (
                <div key={payment.id} className="payment-card">
                  <div className="payment-header">
                    <div className="payment-info">
                      <h3>Booking #{payment.paymentId.slice(-8)}</h3>
                      <p className="payment-date">{new Date(payment.paymentDate).toLocaleDateString()}</p>
                    </div>
                    <div className="payment-status">
                      <span className={`status-badge ${payment.status}`}>{payment.status.toUpperCase()}</span>
                      <span className="payment-amount">₹{payment.totalPayment?.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  <div className="equipment-items">
                    {payment.items.map((item, index) => (
                      <div key={index} className="equipment-item">
                        <div className="item-details">
                          <h4>{item.name}</h4>
                          <p>Duration: {item.start_date} to {item.end_date} ({item.rentalDays} days)</p>
                          <div className="item-costs">
                            <span>Rental: ₹{item.rentAmount?.toLocaleString()}</span>
                            <span>Deposit: ₹{item.deposit?.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="payment-summary">
                    <div className="summary-row">
                      <span>Total Rental:</span>
                      <span>₹{payment.totalRent?.toLocaleString()}</span>
                    </div>
                    <div className="summary-row">
                      <span>Security Deposit:</span>
                      <span>₹{payment.totalDeposit?.toLocaleString()}</span>
                    </div>
                    <div className="summary-row total">
                      <span>Grand Total:</span>
                      <span>₹{payment.totalPayment?.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  <div className="payment-actions">
                    <button 
                      className="btn outline"
                      onClick={() => downloadReceipt(payment)}
                    >
                      Download Receipt
                    </button>
                    <span className="digital-signature">
                      Signed: <em>{payment.digitalSignature}</em>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;


