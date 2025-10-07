import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './BookingAgreement.css';

const BookingAgreement = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems = [], totalAmount = 0 } = location.state || {};
  
  const [agreementAccepted, setAgreementAccepted] = useState(false);
  const [digitalSignature, setDigitalSignature] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignatureSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!agreementAccepted) {
      setError('Please accept the rental agreement to proceed.');
      return;
    }
    
    if (!fullName.trim()) {
      setError('Please enter your full name for digital signature.');
      return;
    }
    
    if (fullName.trim().length < 3) {
      setError('Please enter a valid full name (at least 3 characters).');
      return;
    }
    
    setLoading(true);
    
    // Simulate processing time
    setTimeout(() => {
      setLoading(false);
      
      // Navigate to payment page with booking details
      navigate('/payment', {
        state: {
          cartItems,
          totalAmount,
          digitalSignature: fullName.trim(),
          agreementAccepted: true
        }
      });
    }, 1500);
  };

  const calculateDeposit = (item) => {
    const dailyPrice = parseFloat(item.daily_price || 0);
    // Big equipment (>2000/day) = 10k deposit, Small equipment = 7k deposit
    return dailyPrice > 2000 ? 10000 : 7000;
  };

  const totalDeposit = cartItems.reduce((sum, item) => sum + calculateDeposit(item), 0);

  if (cartItems.length === 0) {
    return (
      <div className="booking-agreement-container">
        <div className="error-state">
          <h2>No Items to Book</h2>
          <p>Please add items to your cart before proceeding to booking.</p>
          <button onClick={() => navigate('/rent')} className="btn primary">
            Browse Equipment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-agreement-container">
      <div className="agreement-header">
        <h1>Rental Agreement</h1>
        <p>Please review the terms and conditions before proceeding with your booking</p>
      </div>

      <div className="booking-summary">
        <h2>Booking Summary</h2>
        <div className="items-list">
          {cartItems.map((item, index) => (
            <div key={index} className="booking-item">
              <div className="item-details">
                <h3>{item.name}</h3>
                <p>Duration: {item.start_date} to {item.end_date}</p>
                <p>Daily Rate: ₹{item.daily_price}</p>
                <p>Security Deposit: ₹{calculateDeposit(item).toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="summary-totals">
          <div className="total-line">
            <span>Total Security Deposit:</span>
            <span>₹{totalDeposit.toLocaleString()}</span>
          </div>
          <div className="total-line">
            <span>Estimated Rental Amount:</span>
            <span>₹{totalAmount.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="agreement-content">
        <h2>Terms and Conditions</h2>
        <div className="agreement-text">
          <h3>1. Rental Terms</h3>
          <p>• The equipment must be returned in the same condition as received</p>
          <p>• Any damage beyond normal wear and tear will be charged from the security deposit</p>
          <p>• Late returns will incur additional charges as per daily rental rate</p>
          
          <h3>2. Security Deposit</h3>
          <p>• Security deposit of ₹10,000 for heavy equipment (daily rate > ₹2,000)</p>
          <p>• Security deposit of ₹7,000 for standard equipment (daily rate ≤ ₹2,000)</p>
          <p>• Deposit will be refunded within 7 business days after equipment return</p>
          
          <h3>3. Payment Terms</h3>
          <p>• First rental payment must be made at the time of booking</p>
          <p>• Security deposit is required before equipment pickup</p>
          <p>• All payments are non-refundable except security deposit</p>
          
          <h3>4. Liability and Insurance</h3>
          <p>• Renter is responsible for equipment safety during rental period</p>
          <p>• Equipment theft or total loss will be charged at replacement cost</p>
          <p>• Basic insurance is included, additional coverage available</p>
          
          <h3>5. Cancellation Policy</h3>
          <p>• Cancellations 24 hours before pickup: Full refund</p>
          <p>• Cancellations within 24 hours: 50% cancellation fee</p>
          <p>• No-show: Full payment forfeited</p>
        </div>
      </div>

      <form onSubmit={handleSignatureSubmit} className="signature-form">
        <div className="agreement-checkbox">
          <label className="checkbox-container">
            <input
              type="checkbox"
              checked={agreementAccepted}
              onChange={(e) => setAgreementAccepted(e.target.checked)}
            />
            <span className="checkmark"></span>
            I have read and agree to the above terms and conditions
          </label>
        </div>

        <div className="digital-signature">
          <h3>Digital Signature</h3>
          <p>Please enter your full name as your digital signature to accept this agreement:</p>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter your full name"
            className="signature-input"
            disabled={!agreementAccepted}
          />
          {fullName && (
            <div className="signature-preview">
              <p>Digital Signature: <em>{fullName}</em></p>
              <p className="signature-date">Date: {new Date().toLocaleDateString()}</p>
            </div>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/rent')}
            className="btn secondary"
          >
            Back to Cart
          </button>
          <button
            type="submit"
            className="btn primary"
            disabled={!agreementAccepted || !fullName.trim() || loading}
          >
            {loading ? 'Processing...' : 'Accept Agreement & Proceed to Payment'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookingAgreement;
