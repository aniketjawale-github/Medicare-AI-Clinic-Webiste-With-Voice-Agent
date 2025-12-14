import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { ServicesPage } from './pages/Services';
import { DoctorsPage } from './pages/Doctors';
import { InsurancePage } from './pages/Insurance';
import { BookingPage } from './pages/Booking';

function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/insurance" element={<InsurancePage />} />
          <Route path="/booking" element={<BookingPage />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}

export default App;