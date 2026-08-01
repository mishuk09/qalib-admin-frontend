import { Route, Routes } from 'react-router';
import SignIn from './components/Auth/SignIn';
import SignUp from './components/Auth/SignUp';
import Layout from './pages/Home/Layout';
import ProtectedRoute from './components/utills/ProtectedRoute';

// Import other components...
import Dashboard from './components/Auth/Dashboard';
import Home from './components/Home/Home';
import PsoRun from './components/NewArrival/PsoRun';

function App() {
  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route path='/signin' element={<SignIn />} />
        <Route path='/signup' element={<SignUp />} />
     
        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>

            <Route path='/' element={<Home />} />
            <Route path='/dashboadr' element={<Dashboard />} /> 
            
            {/* New Arrival Section */}
            <Route path='/new' element={<PsoRun />} /> 
          </Route>
        </Route>
      </Routes>
    </div>
  );
}

export default App;
