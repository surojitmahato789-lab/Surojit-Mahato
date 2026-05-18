import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './views/Dashboard';
import TrashLens from './views/TrashLens';
import BreathSafe from './views/BreathSafe';
import DietAdvisor from './views/DietAdvisor';
import Atmosphere from './views/Atmosphere';
import EcoSwap from './views/EcoSwap';
import PollutionMap from './views/PollutionMap';
import CrisisCenter from './views/CrisisCenter';
import Profile from './views/Profile';
import Activities from './views/Activities';

export default function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/trashlens" element={<TrashLens />} />
          <Route path="/breathsafe" element={<BreathSafe />} />
          <Route path="/diet" element={<DietAdvisor />} />
          <Route path="/atmosphere" element={<Atmosphere />} />
          <Route path="/ecoswap" element={<EcoSwap />} />
          <Route path="/pollution" element={<PollutionMap />} />
          <Route path="/activities" element={<Activities />} />
          <Route path="/crisis" element={<CrisisCenter />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </Layout>
    </Router>
  );
}
