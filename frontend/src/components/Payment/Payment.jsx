import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { rentalsAPI } from '../../utils/api';
import './Payment.css';

const Payment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems = [], totalAmount = 0, digitalSignature = '', agreementAccepted = false } = location.state || {};
  
  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [paymentBreakdown, setPaymentBreakdown] = useState({});

  useEffect(() => {
    if (!agreementAccepted || cartItems.length === 0) {
      navigate('/rent');
      return;
    }
    
    calculatePaymentBreakdown();
  }, [cartItems, agreementAccepted, navigate]);

  const calculatePaymentBreakdown = () => {
    let totalDeposit = 0;
    let totalRent = 0;
    
    const itemBreakdowns = cartItems.map(item => {
      const dailyPrice = parseFloat(item.daily_price || 0);
      const deposit = dailyPrice > 2000 ? 10000 : 7000;
      
      // Calculate rental days
      const startDate = new Date(item.start_date);
      const endDate = new Date(item.end_date);
      const rentalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
      const rentAmount = dailyPrice * rentalDays;
      
      totalDeposit += deposit;
      totalRent += rentAmount;
      
      return {
        ...item,
        deposit,
        rentalDays,
        rentAmount
      };
    });
    
    setPaymentBreakdown({
      items: itemBreakdowns,
      totalDeposit,
      totalRent,
      totalPayment: totalDeposit + totalRent
    });
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setLoading(true);
    setError('');
    
    try {
      if (paymentMethod === 'razorpay') {
        const scriptLoaded = await loadRazorpayScript();
        
        if (!scriptLoaded) {
          setError('Failed to load payment gateway. Please try again.');
          setLoading(false);
          return;
        }
        
        // For demo purposes, we'll simulate the payment
        const options = {
          key: 'rzp_test_demo', // Demo key - replace with actual key
          amount: paymentBreakdown.totalPayment * 100, // Amount in paise
          currency: 'INR',
          name: 'Krishisadhan Equipment Rental',
          description: 'Equipment Rental Payment',
          image: '/locales/images/kisanlogo.webp',
          handler: function (response) {
            handlePaymentSuccess(response.razorpay_payment_id);
          },
          prefill: {
            name: digitalSignature,
            email: 'user@example.com',
            contact: '9999999999'
          },
          notes: {
            booking_type: 'equipment_rental',
            digital_signature: digitalSignature
          },
          theme: {
            color: '#3498db'
          },
          modal: {
            ondismiss: function() {
              setLoading(false);
            }
          }
        };
        
        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
      } else {
        // Simulate other payment methods
        setTimeout(() => {
          handlePaymentSuccess('demo_payment_' + Date.now());
        }, 2000);
      }
    } catch (error) {
      console.error('Payment error:', error);
      setError('Payment failed. Please try again.');
      setLoading(false);
    }
  };

  const handlePaymentSuccess = async (paymentId) => {
    try {
      // Create bookings in the database
      const bookingPromises = paymentBreakdown.items.map(item => 
        rentalsAPI.createBooking({
          equipment: item.equipment,
          start_date: item.start_date,
          end_date: item.end_date
        })
      );
      
      await Promise.all(bookingPromises);
      
      // Persist confirmed bookings locally for availability adjustments on Rent page
      try {
        const existingConfirmed = JSON.parse(localStorage.getItem('confirmed_bookings') || '[]');
        const newConfirmed = paymentBreakdown.items.map(item => ({
          equipment: item.equipment,
          start_date: item.start_date,
          end_date: item.end_date,
          created_at: new Date().toISOString(),
        }));
        localStorage.setItem('confirmed_bookings', JSON.stringify([...existingConfirmed, ...newConfirmed]));
      } catch (e) {
        // Ignore localStorage errors to not block payment success flow
      }

      // Store payment details in localStorage for dashboard
      const paymentRecord = {
        id: Date.now(),
        paymentId,
        items: paymentBreakdown.items,
        totalDeposit: paymentBreakdown.totalDeposit,
        totalRent: paymentBreakdown.totalRent,
        totalPayment: paymentBreakdown.totalPayment,
        digitalSignature,
        paymentDate: new Date().toISOString(),
        status: 'paid'
      };
      
      const existingPayments = JSON.parse(localStorage.getItem('user_payments') || '[]');
      localStorage.setItem('user_payments', JSON.stringify([paymentRecord, ...existingPayments]));
      
      // Navigate to success page
      navigate('/payment-success', {
        state: {
          paymentId,
          paymentRecord
        }
      });
      
    } catch (error) {
      console.error('Booking creation error:', error);
      setError('Payment successful but booking failed. Please contact support.');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0 || !agreementAccepted) {
    return (
      <div className="payment-container">
        <div className="error-state">
          <h2>Invalid Access</h2>
          <p>Please complete the booking agreement first.</p>
          <button onClick={() => navigate('/rent')} className="btn primary">
            Start Booking Process
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-container">
      <div className="payment-header">
        <h1>Payment</h1>
        <p>Complete your equipment rental payment</p>
      </div>

      <div className="payment-content">
        <div className="payment-summary">
          <h2>Payment Summary</h2>
          
          {paymentBreakdown.items && paymentBreakdown.items.map((item, index) => (
            <div key={index} className="payment-item">
              <div className="item-info">
                <h3>{item.name}</h3>
                <p>Duration: {item.start_date} to {item.end_date} ({item.rentalDays} days)</p>
                <p>Daily Rate: ₹{item.daily_price}</p>
              </div>
              <div className="item-costs">
                <div className="cost-line">
                  <span>Rental Amount:</span>
                  <span>₹{item.rentAmount?.toLocaleString()}</span>
                </div>
                <div className="cost-line">
                  <span>Security Deposit:</span>
                  <span>₹{item.deposit?.toLocaleString()}</span>
                </div>
              </div>
            </div>
          ))}
          
          <div className="payment-totals">
            <div className="total-line">
              <span>Total Rental Amount:</span>
              <span>₹{paymentBreakdown.totalRent?.toLocaleString()}</span>
            </div>
            <div className="total-line">
              <span>Total Security Deposit:</span>
              <span>₹{paymentBreakdown.totalDeposit?.toLocaleString()}</span>
            </div>
            <div className="total-line grand-total">
              <span>Grand Total:</span>
              <span>₹{paymentBreakdown.totalPayment?.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="payment-methods">
          <h2>Payment Method</h2>
          
          <div className="payment-options">
            <label className="payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="razorpay"
                checked={paymentMethod === 'razorpay'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <div className="option-content">
                <div className="option-header">
                  <span className="option-name">Razorpay</span>
                  <span className="option-badges">
                    <span className="badge">UPI</span>
                    <span className="badge">Cards</span>
                    <span className="badge">NetBanking</span>
                  </span>
                </div>
                <p>Pay securely with UPI, Credit/Debit Cards, or Net Banking</p>
              </div>
            </label>

            <label className="payment-option">
              <input
                type="radio"
                name="paymentMethod"
                value="demo"
                checked={paymentMethod === 'demo'}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
              <div className="option-content">
                <div className="option-header">
                  <span className="option-name">Demo Payment</span>
                  <span className="badge">Test Mode</span>
                </div>
                <p>For testing purposes - simulates successful payment</p>
              </div>
            </label>
          </div>
        </div>

        <div className="agreement-confirmation">
          <div className="signature-display">
            <p><strong>Digital Signature:</strong> <em>{digitalSignature}</em></p>
            <p><strong>Agreement Date:</strong> {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="payment-actions">
          <button
            onClick={() => navigate('/booking-agreement', { state: { cartItems, totalAmount } })}
            className="btn secondary"
            disabled={loading}
          >
            Back to Agreement
          </button>
          <button
            onClick={handlePayment}
            className="btn primary payment-btn"
            disabled={loading}
          >
            {loading ? 'Processing Payment...' : `Pay ₹${paymentBreakdown.totalPayment?.toLocaleString()}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Payment;
