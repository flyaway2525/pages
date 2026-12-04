import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';
import Works from './pages/Works';
import Blog from './pages/Blog';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import WordGame from './pages/WordGame';
import DataDerby from './pages/DataDerby';
import ArtCraneGame from './pages/ArtCraneGame';
import QuantumGomoku from './pages/QuantumGomoku';
import EchoDodge from './pages/EchoDodge';
import ToroGame from './pages/ToroGame';
import ColorBomb from './pages/ColorBomb';
import GeniusIq from './pages/GeniusIq';
import GiftExchange from './pages/GiftExchange';
import './App.css';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/works" element={<Works />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/word-game" element={<WordGame />} />
      <Route path="/data-derby" element={<DataDerby />} />
      <Route path="/art-crane-game" element={<ArtCraneGame />} />
      <Route path="/quantum-gomoku" element={<QuantumGomoku />} />
      <Route path="/echo-dodge" element={<EchoDodge />} />
      <Route path="/toro" element={<ToroGame />} />
      <Route path="/color-bomb" element={<ColorBomb />} />
      <Route path="/genius-iq" element={<GeniusIq />} />
      <Route path="/gift-exchange" element={<GiftExchange />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
