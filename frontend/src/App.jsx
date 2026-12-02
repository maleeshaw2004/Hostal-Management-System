import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { TechnicianWorklistPage } from './modules/technicians/pages/TechnicianWorklistPage';
import { TechnicianJobDetailPage } from './modules/technicians/pages/TechnicianJobDetailPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/technician/worklist" replace />} />
        <Route path="/technician/worklist" element={<TechnicianWorklistPage />} />
        <Route path="/technician/jobs/:jobId" element={<TechnicianJobDetailPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
