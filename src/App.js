import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import './App.css';
/* New imports: the two modules you asked to add */
import PostnatalCare from './components/PostnatalCare';
import VaccinationEPI from './components/vaccination/VaccinationEPI';
import LMPSection from './components/LMPSection';
import UltrasoundInput from './components/UltrasoundInput';
import Results from './components/Results';
import ANCSchedule from './components/ANCSchedule';
import DangerSigns from './components/DangerSigns';
import MaternalHealth from './components/maternal/MaternalHealth';
import VaccinationCare from './components/vaccination/VaccinationCare';
import { toGregorian, toEthiopian } from 'ethiopian-date';
import { validateEthiopianDate } from './utils/ethiopianDate';

// Helper function to calculate trimester classification
const getTrimesterClassification = (weeks) => {
  if (weeks < 14) {
    return { number: 1, name: 'First Trimester', weeks: '0 – 13 weeks 6 days' };
  } else if (weeks < 28) {
    return { number: 2, name: 'Second Trimester', weeks: '14 – 27 weeks 6 days' };
  } else {
    return { number: 3, name: 'Third Trimester', weeks: '28 – 41 weeks 6 days' };
  }
};

// Helper function to calculate detailed term classification (Ethiopian MOH guidelines)
const getTermClassification = (weeks, days) => {
  // Step 1: If GA < 28 weeks → Extreme Preterm (do NOT classify as term)
  if (weeks < 28) {
    return {
      status: 'Extreme Preterm',
      category: 'Preterm',
      description: '<28 weeks',
      color: 'danger'
    };
  }

  // Step 2: Preterm Classification (GA 28–36+6)
  // Very Early Preterm: 28 – 32+6 weeks (28 weeks 0 days to 32 weeks 6 days)
  if (weeks >= 28 && weeks < 33) {
    return {
      status: 'Very Early Preterm',
      category: 'Preterm',
      description: '28 – 32 weeks 6 days',
      color: 'warning'
    };
  }
  // Early Preterm: 33 – 34+6 weeks (33 weeks 0 days to 34 weeks 6 days)
  else if (weeks >= 33 && weeks < 35) {
    return {
      status: 'Early Preterm',
      category: 'Preterm',
      description: '33 – 34 weeks 6 days',
      color: 'warning'
    };
  }
  // Late Preterm: 35 – 36+6 weeks (35 weeks 0 days to 36 weeks 6 days)
  else if (weeks >= 35 && weeks < 37) {
    return {
      status: 'Late Preterm',
      category: 'Preterm',
      description: '35 – 36 weeks 6 days',
      color: 'warning'
    };
  }

  // Step 3: Term Classification (GA ≥ 37)
  // Early Term: 37 – 38+6 weeks (37 weeks 0 days to 38 weeks 6 days)
  else if (weeks >= 37 && weeks < 39) {
    return {
      status: 'Early Term',
      category: 'Term',
      description: '37 – 38 weeks 6 days',
      color: 'success'
    };
  }
  // Full Term: 39 – 40+6 weeks (39 weeks 0 days to 40 weeks 6 days)
  else if (weeks >= 39 && weeks < 41) {
    return {
      status: 'Full Term',
      category: 'Term',
      description: '39 – 40 weeks 6 days',
      color: 'success'
    };
  }
  // Late Term: 41 – 41+6 weeks (41 weeks 0 days to 41 weeks 6 days)
  else if (weeks === 41 && days <= 6) {
    return {
      status: 'Late Term',
      category: 'Term',
      description: '41 – 41 weeks 6 days',
      color: 'success'
    };
  }
  // Postterm: ≥42 weeks
  else {
    return {
      status: 'Postterm',
      category: 'Postterm',
      description: '≥42 weeks',
      color: 'info'
    };
  }
};

function App() {
  const [edd, setEdd] = useState(() => {
    // Load EDD from localStorage if available
    const savedEdd = localStorage.getItem('edd');
    return savedEdd ? JSON.parse(savedEdd) : null;
  });

  const [ga, setGa] = useState(() => {
    // Load GA from localStorage if available
    const savedGa = localStorage.getItem('ga');
    return savedGa ? JSON.parse(savedGa) : null;
  });

  const [motherName, setMotherName] = useState(() => {
    // Load mother's name from localStorage if available
    return localStorage.getItem('motherName') || '';
  });

  const [error, setError] = useState(null);
  const [calculationMethod, setCalculationMethod] = useState('lmp'); // 'lmp' or 'ultrasound'
  const [method] = useState('lmp');
  
  const calculateEDDandGA = (lmpDate) => {
    try {
      setError(null);

      validateEthiopianDate(lmpDate, 'LMP date');

      const lmpGregorian = toGregorian(lmpDate.year, lmpDate.month, lmpDate.day);
      const lmpDateObj = new Date(lmpGregorian[0], lmpGregorian[1] - 1, lmpGregorian[2]);

      if (isNaN(lmpDateObj.getTime())) {
        throw new Error('Invalid date entered');
      }

      const eddDateObj = new Date(lmpDateObj);
      eddDateObj.setDate(eddDateObj.getDate() + 280);

      const eddEthiopian = toEthiopian(
        eddDateObj.getFullYear(),
        eddDateObj.getMonth() + 1,
        eddDateObj.getDate()
      );

      const today = new Date();
      const diffTime = today - lmpDateObj;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      const weeks = Math.floor(diffDays / 7);
      const days = diffDays % 7;

      if (weeks < 0 || (weeks === 0 && days < 0)) {
        throw new Error('LMP date cannot be in the future');
      }

      // Calculate trimester and term classification using helper functions
      const trimester = getTrimesterClassification(weeks);
      const termClassification = getTermClassification(weeks, days);

      setEdd({
        year: eddEthiopian[0],
        month: eddEthiopian[1],
        day: eddEthiopian[2]
      });

      setGa({
        weeks: weeks,
        days: days,
        trimester: trimester,
        termClassification: termClassification
      });
    } catch (err) {
      setError(err.message || 'An error occurred during calculation');
      setEdd(null);
      setGa(null);
    }
  };

  const calculateFromUltrasound = (ultrasoundData) => {
    try {
      setError(null);

      const { previousVisitDate, previousGA, currentDate } = ultrasoundData;

      validateEthiopianDate(previousVisitDate, 'Previous visit date');
      validateEthiopianDate(currentDate, 'Current date');

      // Validate GA
      if (previousGA.weeks < 0 || previousGA.weeks > 42) {
        throw new Error('Previous GA weeks must be between 0 and 42');
      }

      if (previousGA.days < 0 || previousGA.days >= 7) {
        throw new Error('Previous GA days must be between 0 and 6');
      }

      // Convert dates to Gregorian
      const prevGregorian = toGregorian(previousVisitDate.year, previousVisitDate.month, previousVisitDate.day);
      const prevDateObj = new Date(prevGregorian[0], prevGregorian[1] - 1, prevGregorian[2]);

      const currGregorian = toGregorian(currentDate.year, currentDate.month, currentDate.day);
      const currDateObj = new Date(currGregorian[0], currGregorian[1] - 1, currGregorian[2]);

      if (isNaN(prevDateObj.getTime()) || isNaN(currDateObj.getTime())) {
        throw new Error('Invalid date entered');
      }

      // Check if current date is after previous visit date
      if (currDateObj <= prevDateObj) {
        throw new Error('Current date must be after previous visit date');
      }

      // Calculate time difference in days
      const diffTime = currDateObj - prevDateObj;
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      // Calculate previous GA in total days
      const previousGADays = (previousGA.weeks * 7) + previousGA.days;

      // Calculate current GA in total days
      const currentGADays = previousGADays + diffDays;

      // Convert to weeks and days
      const currentWeeks = Math.floor(currentGADays / 7);
      const currentDays = currentGADays % 7;

      // Calculate EDD: Current Date + (40 weeks - Current GA)
      // EDD = Current Date + (280 days - Current GA in days)
      const daysUntilEDD = 280 - currentGADays;
      const eddDateObj = new Date(currDateObj);
      eddDateObj.setDate(eddDateObj.getDate() + daysUntilEDD);

      // Convert EDD to Ethiopian
      const eddEthiopian = toEthiopian(
        eddDateObj.getFullYear(),
        eddDateObj.getMonth() + 1,
        eddDateObj.getDate()
      );

      // Calculate trimester and term classification using helper functions
      const trimester = getTrimesterClassification(currentWeeks);
      const termClassification = getTermClassification(currentWeeks, currentDays);

      setEdd({
        year: eddEthiopian[0],
        month: eddEthiopian[1],
        day: eddEthiopian[2]
      });

      setGa({
        weeks: currentWeeks,
        days: currentDays,
        trimester: trimester,
        termClassification: termClassification,
        method: 'ultrasound',
        previousVisitDate: previousVisitDate,
        previousGA: previousGA,
        currentDate: currentDate
      });
    } catch (err) {
      setError(err.message || 'An error occurred during calculation');
      setEdd(null);
      setGa(null);
    }
  };

  // Save to localStorage when state changes
  useEffect(() => {
    if (edd) {
      localStorage.setItem('edd', JSON.stringify(edd));
    }
  }, [edd]);

  useEffect(() => {
    if (ga) {
      localStorage.setItem('ga', JSON.stringify(ga));
    }
  }, [ga]);

  const handleNameChange = (e) => {
    const name = e.target.value;
    setMotherName(name);
    localStorage.setItem('motherName', name);
  };

  // Navigation component for the header
  const Navigation = () => {
    const location = useNavigate();
    const path = useLocation().pathname;

    const isActive = (route) => path === route;

    return (
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-brand" onClick={() => location('/')} style={{ cursor: 'pointer' }}>
            <span className="brand-icon">🤱</span>
            <span className="brand-name">MaternalCare</span>
          </div>
          <div className="nav-links">
            <Link
              to="/"
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
              onClick={(e) => {
                if (isActive('/')) e.preventDefault();
              }}
            >
              Home
            </Link>
            <Link
              to="/maternal-health"
              className={`nav-link ${path.startsWith('/maternal-health') ? 'active' : ''}`}
            >
              Maternal Health
            </Link>
            <Link
              to="/vaccination"
              className={`nav-link ${path.startsWith('/vaccination') ? 'active' : ''}`}
            >
              Vaccination
            </Link>
            <Link
              to="/anc-schedule"
              className={`nav-link ${path === '/anc-schedule' ? 'active' : ''}`}
            >
              ANC Schedule
            </Link>
            <Link
              to="/danger-signs"
              className={`nav-link ${path === '/danger-signs' ? 'active' : ''}`}
            >
              Danger Signs
            </Link>
            <Link
              to="/postnatal-care"
              className={`nav-link ${path.startsWith('/postnatal-care') ? 'active' : ''}`}
            >
              Postnatal Care
            </Link>
            <Link
              to="/vaccination-epi"
              className={`nav-link ${path.startsWith('/vaccination-epi') ? 'active' : ''}`}
            >
              Vaccination Epi
            </Link>
          </div>
        </div>
      </nav>
    );
  };

  // Layout component to wrap all pages
  const Layout = ({ children }) => {
    return (
      <div className="app-layout">
        <Navigation />
        <main className="main-content">
          {children}
        </main>
        <Footer />
      </div>
    );
  };

  // Footer component
  const Footer = () => (
    <footer className="app-footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3 className="footer-title">MaternalCare</h3>
          <p className="footer-tagline">Empowering Maternal Health</p>
          <p className="footer-description">
            Accurate pregnancy calculations using the Ethiopian calendar.
            Supporting healthcare providers and expecting mothers with precision tools.
          </p>
        </div>
        <div className="footer-section">
          <h4 className="footer-heading">Quick Links</h4>
          <ul className="footer-links">
            <li><Link to="/prenatal-care">Prenatal Care</Link></li>
            <li><Link to="/maternal-health">Maternal Health</Link></li>
            <li><Link to="/vaccination">Vaccination</Link></li>
            <li><Link to="/anc-schedule">ANC Schedule</Link></li>
          </ul>
        </div>
        <div className="footer-section">
          <h4 className="footer-heading">Contact</h4>
          <ul className="footer-links">
            <li><span className="detail-label">Name:</span> Regasa Feyisa</li>
            <li><span className="detail-label">Email:</span> <a href="mailto:regasafeyisa522@gmail.com">regasafeyisa522@gmail.com</a></li>
            <li><span className="detail-label">Phone:</span> <a href="tel:0900657025">0900657025</a></li>
            <li><span className="detail-label">Address:</span>Shegar Administration Burayu Sub-city</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p className="copyright">
          © {new Date().getFullYear()} Regasa. All rights reserved. Made with ❤️ in Ethiopia
        </p>
      </div>
    </footer>
  );

  // Home page component
  const HomePage = () => (
    <div className="App">
      <div className="hero-section">
        <div className="hero-content">
          <span className="category-badge">🇪🇹 Ethiopian Calendar</span>
          <h1 className="hero-title">Pregnancy Calculator</h1>
          <p className="hero-description">
            Calculate your Estimated Due Date (EDD) and Gestational Age (GA) using the Ethiopian calendar.
            Choose between LMP (Last Menstrual Period) or Ultrasound method for accurate pregnancy tracking.
          </p>
        </div>
      </div>

      <div className="tool-container">
        <div className="form-group" style={{ marginBottom: '1rem', maxWidth: '400px', margin: '0 auto 2rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Mother's Name:</label>
          <input
            type="text"
            value={motherName}
            onChange={handleNameChange}
            placeholder="Enter mother's name"
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '1rem',
              transition: 'border-color 0.3s ease'
            }}
          />
        </div>

        <div className="method-selector">
          <button
            type="button"
            className={`method-btn ${method === 'lmp' ? 'active' : ''}`}
            onClick={() => setCalculationMethod('lmp')}
          >
            LMP Method
          </button>
          <button
            type="button"
            className={`method-btn ${method === 'ultrasound' ? 'active' : ''}`}
            onClick={() => setCalculationMethod('ultrasound-sound')}
          >
            Ultrasound Method
          </button>
        </div>

        {calculationMethod === 'lmp' ? (
          <LMPSection onCalculate={calculateEDDandGA} />
        ) : (
          <div className="ultrasound-container">
            <h2 className="tool-title">Calculate from Previous Visit</h2>
            <p className="tool-subtitle">Enter previous visit date, GA at that visit, and current date to calculate current GA and EDD</p>
            <UltrasoundInput onCalculate={calculateFromUltrasound} />
          </div>
        )}
        {error && <div className="error-message">{error}</div>}

        {edd && ga && <Results edd={edd} ga={ga} />}
      </div>
    </div>
  );

  // Main App component with routing
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout><HomePage /></Layout>} />
        <Route
          path="/maternal-health"
          element={
            <Layout>
              <MaternalHealth
                motherName={motherName}
                ga={ga}
                edd={edd}
              />
            </Layout>
          }
        />
        <Route
          path="/vaccination"
          element={
            <Layout>
              <VaccinationCare
                motherName={motherName}
                ga={ga}
              />
            </Layout>
          }
        />
        <Route
          path="/anc-schedule"
          element={
            <Layout>
              <ANCSchedule ga={ga} />
            </Layout>
          }
        />
        <Route
          path="/danger-signs"
          element={
            <Layout>
              <DangerSigns />
            </Layout>
          }
        />
        <Route
          path="/postnatal-care"
          element={
            <Layout>
              <PostnatalCare />
            </Layout>
          }
        />
        <Route
          path="/vaccination-epi"
          element={
            <Layout>
              <VaccinationEPI />
            </Layout>
          }
        />
        <Route path="*" element={<Layout><HomePage /></Layout>} />
      </Routes>
    </Router>
  );
}

export default App;

