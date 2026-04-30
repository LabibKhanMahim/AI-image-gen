import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/Layout';

// Pages
import Home from './pages/Home';
import Generate from './pages/Generate';
import Editor from './pages/Editor';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import History from './pages/History';
import Login from './pages/Login';
import About from './pages/About';

const DummyPage = ({ title }: { title: string }) => (
  <div className="max-w-4xl mx-auto py-12 text-center">
    <h1 className="text-3xl font-display font-bold mb-4">{title}</h1>
    <p className="text-gray-400">Content coming soon...</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/generate" element={<Generate />} />
          <Route path="/edit" element={<Editor />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/about" element={<About />} />
          <Route path="/terms" element={<DummyPage title="Terms & Conditions" />} />
          <Route path="/privacy" element={<DummyPage title="Privacy Policy" />} />
          <Route path="/contact" element={<DummyPage title="Contact Us" />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  );
}

export default App;
