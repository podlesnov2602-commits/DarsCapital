import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';

// Global Styles
import '@/App.css';
import './index.css';
import './styles/estate.css';
import './styles/luxury.css';
import './styles/favorites.css';

// Components
import Layout from './components/Layout';
import { FavoritesProvider } from './components/Favorites';
import { isQuizDomain, QuizWidget } from './components/QuizWidget';

// Pages
import HomePage from './pages/HomePage';
import FavoritesPage from './pages/FavoritesPage';
import CategoryPage from './pages/CategoryPage';
import PropertyDetail from './pages/PropertyDetail';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <div className="App font-sans bg-background text-foreground min-h-screen">
      <Toaster position="top-center" richColors />
      <BrowserRouter>
        <Routes>
          {isQuizDomain() && <Route path="/quiz" element={<QuizWidget />} />}
          <Route path="/" element={<FavoritesProvider><Layout /></FavoritesProvider>}>
            <Route index element={<HomePage />} />
            <Route path="apartments" element={<CategoryPage key="apartment" category="apartment" />} />
            <Route path="villas" element={<CategoryPage key="villa" category="villa" />} />
            <Route path="commerce" element={<CategoryPage key="commerce" category="commerce" />} />
            <Route path="favorites" element={<FavoritesPage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="property/:id" element={<PropertyDetail />} />
            <Route path="object/:id" element={<PropertyDetail />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
