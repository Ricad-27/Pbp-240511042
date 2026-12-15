import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import ProtectedRoute from './components/ProtectedRoute';
import { Layout, Toast } from './components/Layout';
import Calculator from './pages/Calculator';
import { ForgotPassword, Login, Register } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Programs from './pages/Programs';
import Profile from './pages/Profile';
import './styles/index.css';

function ScrollManager() {
  const location = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'auto' }); }, [location.pathname]);
  return null;
}

function RoutedApp() {
  return <>
    <ScrollManager/>
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/kalkulator" replace/>}/>
        <Route path="/kalkulator" element={<Calculator/>}/>
        <Route path="/masuk" element={<Login/>}/>
        <Route path="/daftar" element={<Register/>}/>
        <Route path="/lupa" element={<ForgotPassword/>}/>
        <Route element={<ProtectedRoute/>}>
          <Route path="/dashboard" element={<Dashboard/>}/>
          <Route path="/diet" element={<Programs/>}/>
          <Route path="/gemuk" element={<Programs/>}/>
          <Route path="/profil" element={<Profile/>}/>
        </Route>
        <Route path="*" element={<Navigate to="/kalkulator" replace/>}/>
      </Routes>
    </Layout>
    <Toast/>
  </>;
}

export default function App() {
  return <AppProvider><HashRouter><RoutedApp/></HashRouter></AppProvider>;
}
