import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { BuyCredits } from './modes/BuyCredits';
import { SellCredits } from './modes/SellCredits';
import { CalculateGuide } from './modes/CalculateGuide';
import { Contribute } from './modes/Contribute';
import { ResearchHub } from './modes/ResearchHub';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/calculate" replace />} />
        <Route path="/buy" element={<BuyCredits />} />
        <Route path="/sell" element={<SellCredits />} />
        <Route path="/calculate" element={<CalculateGuide />} />
        <Route path="/contribute" element={<Contribute />} />
        <Route path="/research" element={<ResearchHub />} />
      </Route>
    </Routes>
  );
}
