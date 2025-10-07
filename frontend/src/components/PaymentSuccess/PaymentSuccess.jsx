import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './PaymentSuccess.css';

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { paymentId = '', paymentRecord = {} } = location.state || {};

  if (!paymentId) {
    return (
      <div className="payment-success-container">
        <div className="error-state">
          <h2>Invalid Access</h2>
          <p>No payment information found.</p>
          <button onClick={() => navigate('/rent')} className="btn primary">
            Browse Equipment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-success-container">
      <div className="success-animation">
        <div className="checkmark-circle">
          <div className="checkmark"></div>
        </div>
      </div>

      <div className="success-content">
        <h1>Payment Successful!</h1>
        <p className="success-message">
          Your equipment rental booking has been confirmed. 
          You will receive a confirmation email shortly.
        </p>

        <div className="payment-details">
          <h2>Payment Details</h2>
          <div className="detail-grid">
            <div className="detail-item">
              <span className="label">Payment ID:</span>
              <span className="value">{paymentId}</span>
            </div>
            <div className="detail-item">
              <span className="label">Total Amount:</span>
              <span className="value">₹{paymentRecord.totalPayment?.toLocaleString()}</span>
            </div>
            <div className="detail-item">
              <span className="label">Security Deposit:</span>
              <span className="value">₹{paymentRecord.totalDeposit?.toLocaleString()}</span>
            </div>
            <div className="detail-item">
              <span className="label">Rental Amount:</span>
              <span className="value">₹{paymentRecord.totalRent?.toLocaleString()}</span>
            </div>
            <div className="detail-item">
              <span className="label">Payment Date:</span>
              <span className="value">{new Date(paymentRecord.paymentDate).toLocaleDateString()}</span>
            </div>
            <div className="detail-item">
              <span className="label">Status:</span>
              <span className="value status-paid">PAID</span>
            </div>
          </div>
        </div>

        <div className="booking-summary">
          <h2>Booked Equipment</h2>
          <div className="equipment-list">
            {paymentRecord.items?.map((item, index) => (
              <div key={index} className="equipment-item">
                <div className="equipment-info">
                  <h3>{item.name}</h3>
                  <p>Duration: {item.start_date} to {item.end_date}</p>
                  <p>Rental Days: {item.rentalDays}</p>
                </div>
                <div className="equipment-cost">
                  <span>₹{item.rentAmount?.toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="next-steps">
          <h2>What's Next?</h2>
          <div className="steps-grid">
            <div className="step-item">
              <div className="step-icon">📧</div>
              <div className="step-content">
                <h3>Confirmation Email</h3>
                <p>You'll receive a detailed booking confirmation via email</p>
              </div>
            </div>
            <div className="step-item">
              <div className="step-icon">📞</div>
              <div className="step-content">
                <h3>Contact from Owner</h3>
                <p>Equipment owner will contact you for pickup arrangements</p>
              </div>
            </div>
            <div className="step-item">
              <div className="step-icon">🚚</div>
              <div className="step-content">
                <h3>Equipment Pickup</h3>
                <p>Collect equipment on your scheduled start date</p>
              </div>
            </div>
            <div className="step-item">
              <div className="step-icon">💰</div>
              <div className="step-content">
                <h3>Deposit Refund</h3>
                <p>Security deposit refunded within 7 days after return</p>
              </div>
            </div>
          </div>
        </div>

        <div className="action-buttons">
          <button 
            onClick={() => navigate('/dashboard')}
            className="btn primary"
          >
            View Dashboard
          </button>
          <button 
            onClick={() => navigate('/rent')}
            className="btn secondary"
          >
            Book More Equipment
          </button>
          <button 
            onClick={() => window.print()}
            className="btn outline"
          >
            Print Receipt
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
