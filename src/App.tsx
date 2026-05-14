

import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';


import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import PatientIntake from './pages/PatientIntake';
import Patients from './pages/Patients';
import VisitDetail from './pages/VisitDetail';
import Analytics from './pages/Analytics';



function App() {

  return (
   <>
        <Router>
         <Routes>
<Route element={<AppLayout />}>
  <Route path="/" element={<Dashboard />} />
  <Route path="/intake" element={<PatientIntake />} />
  <Route path="/patients" element={<Patients />} />
  <Route path="/analytics" element={<Analytics />} />
  <Route path="/visit/:id" element={<VisitDetail />} />
</Route>

    </Routes>
        </Router>
        {/* <Toaster /> */}
     </>
  )
}

export default App