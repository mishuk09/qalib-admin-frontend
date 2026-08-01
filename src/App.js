import { Route, Routes } from 'react-router-dom';
import SignIn from './components/Auth/SignIn';
import SignUp from './components/Auth/SignUp';
import ProtectedRoute from './components/utills/ProtectedRoute';
import UniversalNavbar from './components/utills/UniversalNavbar';

// Import other components...
import Dashboard from './components/Auth/Dashboard';
import Home from './components/Home/Home';
import PsoRun from './components/NewArrival/PsoRun';
import HomeLanding from './pages/Home/HomeLanding';
import AddResource from './pages/Resources/AddResource';
import ShowResource from './pages/Resources/ShowResource';

function App() {
  return (
    <div className="App">
      <UniversalNavbar />
      <Routes>
        {/* Public Routes */}
        <Route path='/signin' element={<SignIn />} />
        <Route path='/signup' element={<SignUp />} />
     
        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path='/' element={<HomeLanding />} />
          <Route path='/users' element={<Home />} />
          <Route path='/dashboadr' element={<Dashboard />} /> 
          <Route path='/new' element={<PsoRun />} /> 
          <Route path='/add-resource' element={<AddResource />} />
          <Route path='/show-resource' element={<ShowResource />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;
