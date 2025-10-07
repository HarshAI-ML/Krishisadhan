import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import './Chatbot.css';

const Chatbot = () => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Predefined questions and answers
  const predefinedQuestions = {
    en: {
      "How to list equipment?": "To list your equipment:\n1. Click on 'List Equipment' in the navigation\n2. Fill out the equipment details form\n3. Upload photos of your equipment\n4. Set your daily rental price\n5. Specify availability dates\n6. Submit the form\n\nYour equipment will be visible to renters immediately!",
      
      "How to rent equipment?": "To rent equipment:\n1. Go to the 'Rent' page\n2. Browse available equipment\n3. Use filters to find what you need\n4. Click on equipment to view details\n5. Check availability for your dates\n6. Add to cart and proceed to checkout\n7. Complete the booking process\n\nYou'll receive confirmation and contact details!",
      
      "How to change language?": "To change the language:\n1. Look for the language dropdown in the top navigation\n2. Click on 'English' or 'हिंदी'\n3. The entire website will switch to your selected language\n4. The chatbot will also change to your selected language\n\nYou can switch languages anytime!",
      
      "What are the terms and conditions?": "Our terms and conditions include:\n• Equipment must be returned in the same condition\n• Rental periods are calculated in full days\n• Payment is required before equipment pickup\n• Insurance coverage for equipment damage\n• Cancellation policy: 24 hours notice required\n• Late return fees may apply\n\nFor complete terms, please contact our support team.",
      
      "How are we secure?": "We ensure security through:\n• SSL encryption for all transactions\n• Secure payment processing\n• User identity verification\n• Equipment condition documentation\n• Insurance coverage for all rentals\n• 24/7 customer support\n• Secure data storage and privacy protection\n\nYour safety and security are our top priorities!",
      
      "How are we trusted?": "We build trust through:\n• Verified user profiles and reviews\n• Equipment quality assurance\n• Transparent pricing with no hidden fees\n• Secure payment processing\n• Insurance coverage for all rentals\n• 24/7 customer support\n• Money-back guarantee for service issues\n• Regular equipment maintenance checks\n\nJoin thousands of satisfied customers!",
      
      "In which cities are we available?": "We are currently available in:\n• Delhi and NCR\n• Mumbai, Maharashtra\n• Bangalore, Karnataka\n• Chennai, Tamil Nadu\n• Kolkata, West Bengal\n• Hyderabad, Telangana\n• Pune, Maharashtra\n• Ahmedabad, Gujarat\n• Jaipur, Rajasthan\n• Chandigarh, Punjab\n\nWe're expanding to more cities soon!",
      
      "What are the system requirements?": "To use our app, you need:\n• A smartphone or computer with internet\n• Modern web browser (Chrome, Firefox, Safari)\n• Stable internet connection\n• Camera for equipment photos (when listing)\n• GPS location services (for location-based search)\n• JavaScript enabled in your browser\n\nNo special software installation required!"
    },
    hi: {
      "उपकरण कैसे सूचीबद्ध करें?": "अपना उपकरण सूचीबद्ध करने के लिए:\n1. नेविगेशन में 'उपकरण सूचीबद्ध करें' पर क्लिक करें\n2. उपकरण विवरण फॉर्म भरें\n3. अपने उपकरण की तस्वीरें अपलोड करें\n4. अपनी दैनिक किराया कीमत निर्धारित करें\n5. उपलब्धता तिथियां निर्दिष्ट करें\n6. फॉर्म सबमिट करें\n\nआपका उपकरण तुरंत किरायेदारों को दिखाई देगा!",
      
      "उपकरण कैसे किराए पर लें?": "उपकरण किराए पर लेने के लिए:\n1. 'किराए पर लें' पेज पर जाएं\n2. उपलब्ध उपकरण ब्राउज़ करें\n3. फिल्टर का उपयोग करके अपनी जरूरत का सामान खोजें\n4. विवरण देखने के लिए उपकरण पर क्लिक करें\n5. अपनी तिथियों के लिए उपलब्धता जांचें\n6. कार्ट में जोड़ें और चेकआउट पर आगे बढ़ें\n7. बुकिंग प्रक्रिया पूरी करें\n\nआपको पुष्टि और संपर्क विवरण मिलेगा!",
      
      "भाषा कैसे बदलें?": "भाषा बदलने के लिए:\n1. शीर्ष नेविगेशन में भाषा ड्रॉपडाउन देखें\n2. 'English' या 'हिंदी' पर क्लिक करें\n3. पूरी वेबसाइट आपकी चुनी गई भाषा में बदल जाएगी\n4. चैटबॉट भी आपकी चुनी गई भाषा में बदल जाएगा\n\nआप कभी भी भाषा बदल सकते हैं!",
      
      "नियम और शर्तें क्या हैं?": "हमारी नियम और शर्तें शामिल हैं:\n• उपकरण उसी स्थिति में वापस किया जाना चाहिए\n• किराया अवधि पूरे दिनों में गणना की जाती है\n• उपकरण पिकअप से पहले भुगतान आवश्यक है\n• उपकरण क्षति के लिए बीमा कवरेज\n• रद्दीकरण नीति: 24 घंटे की सूचना आवश्यक\n• देर से वापसी शुल्क लागू हो सकता है\n\nपूर्ण नियमों के लिए, कृपया हमारी सहायता टीम से संपर्क करें।",
      
      "हम कैसे सुरक्षित हैं?": "हम सुरक्षा सुनिश्चित करते हैं:\n• सभी लेनदेन के लिए SSL एन्क्रिप्शन\n• सुरक्षित भुगतान प्रसंस्करण\n• उपयोगकर्ता पहचान सत्यापन\n• उपकरण स्थिति प्रलेखन\n• सभी किराये के लिए बीमा कवरेज\n• 24/7 ग्राहक सहायता\n• सुरक्षित डेटा भंडारण और गोपनीयता सुरक्षा\n\nआपकी सुरक्षा हमारी सर्वोच्च प्राथमिकता है!",
      
      "हम पर कैसे भरोसा करें?": "हम भरोसा बनाते हैं:\n• सत्यापित उपयोगकर्ता प्रोफाइल और समीक्षाएं\n• उपकरण गुणवत्ता आश्वासन\n• छुपी फीस के बिना पारदर्शी मूल्य निर्धारण\n• सुरक्षित भुगतान प्रसंस्करण\n• सभी किराये के लिए बीमा कवरेज\n• 24/7 ग्राहक सहायता\n• सेवा मुद्दों के लिए पैसे वापसी की गारंटी\n• नियमित उपकरण रखरखाव जांच\n\nहजारों संतुष्ट ग्राहकों में शामिल हों!",
      
      "हम किन शहरों में उपलब्ध हैं?": "हम वर्तमान में उपलब्ध हैं:\n• दिल्ली और एनसीआर\n• मुंबई, महाराष्ट्र\n• बैंगलोर, कर्नाटक\n• चेन्नई, तमिलनाडु\n• कोलकाता, पश्चिम बंगाल\n• हैदराबाद, तेलंगाना\n• पुणे, महाराष्ट्र\n• अहमदाबाद, गुजरात\n• जयपुर, राजस्थान\n• चंडीगढ़, पंजाब\n\nहम जल्द ही और शहरों में विस्तार कर रहे हैं!",
      
      "सिस्टम आवश्यकताएं क्या हैं?": "हमारे ऐप का उपयोग करने के लिए, आपको चाहिए:\n• इंटरनेट के साथ स्मार्टफोन या कंप्यूटर\n• आधुनिक वेब ब्राउज़र (Chrome, Firefox, Safari)\n• स्थिर इंटरनेट कनेक्शन\n• उपकरण तस्वीरों के लिए कैमरा (सूचीबद्ध करते समय)\n• स्थान-आधारित खोज के लिए GPS स्थान सेवाएं\n• आपके ब्राउज़र में JavaScript सक्षम\n\nकोई विशेष सॉफ्टवेयर स्थापना आवश्यक नहीं!"
    }
  };

  // Get current language questions
  const getCurrentQuestions = () => {
    return Object.keys(predefinedQuestions[i18n.language] || predefinedQuestions.en);
  };

  // Get answer for a question
  const getAnswer = (question) => {
    const currentLang = i18n.language;
    return predefinedQuestions[currentLang]?.[question] || predefinedQuestions.en[question] || "I'm sorry, I don't have an answer for that question. Please contact our support team for assistance.";
  };

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{
        id: 1,
        text: t('chatbot.welcome'),
        isBot: true,
        timestamp: new Date()
      }]);
    }
  }, [t, messages.length]);

  // Update messages when language changes
  useEffect(() => {
    if (messages.length > 0) {
      setMessages([{
        id: 1,
        text: t('chatbot.welcome'),
        isBot: true,
        timestamp: new Date()
      }]);
    }
  }, [i18n.language, t]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputValue,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate bot typing delay
    setTimeout(() => {
      const answer = getAnswer(inputValue);
      const botMessage = {
        id: Date.now() + 1,
        text: answer,
        isBot: true,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000);
  };

  const handleQuestionClick = (question) => {
    const userMessage = {
      id: Date.now(),
      text: question,
      isBot: false,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);

    // Simulate bot typing delay
    setTimeout(() => {
      const answer = getAnswer(question);
      const botMessage = {
        id: Date.now() + 1,
        text: answer,
        isBot: true,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="chatbot-container">
      {/* Chat Button */}
      <div className={`chatbot-toggle ${isOpen ? 'open' : ''}`} onClick={toggleChat}>
        <div className="chatbot-icon">
          {isOpen ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </div>
        <span className="chatbot-label">
          {t('chatbot.chat')}
        </span>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div className="chatbot-title">
              <div className="chatbot-avatar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="chatbot-title-text">
                <h3>{t('chatbot.title')}</h3>
                <span className="chatbot-status">
                  {t('chatbot.status')}
                </span>
              </div>
            </div>
          </div>

          <div className="chatbot-messages">
            {messages.map((message) => (
              <div key={message.id} className={`message ${message.isBot ? 'bot' : 'user'}`}>
                <div className="message-content">
                  <div className="message-text">
                    {message.text.split('\n').map((line, index) => (
                      <div key={index}>
                        {line}
                        {index < message.text.split('\n').length - 1 && <br />}
                      </div>
                    ))}
                  </div>
                  <div className="message-time">
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="message bot">
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions */}
          <div className="chatbot-quick-questions">
            <div className="quick-questions-title">
              {t('chatbot.quickQuestions')}
            </div>
            <div className="quick-questions-list">
              {getCurrentQuestions().slice(0, 4).map((question, index) => (
                <button
                  key={index}
                  className="quick-question-btn"
                  onClick={() => handleQuestionClick(question)}
                >
                  {question}
                </button>
              ))}
            </div>
          </div>

          <div className="chatbot-input">
            <div className="input-container">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={t('chatbot.placeholder')}
                className="chatbot-input-field"
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim()}
                className="chatbot-send-btn"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
