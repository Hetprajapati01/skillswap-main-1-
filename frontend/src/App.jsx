
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Browse from './pages/Browse';
import UserDetail from './pages/UserDetail';
import Requests from './pages/Requests';
import Chat from './pages/Chat';

function NotFound() {
  return (
    <main className="page-shell empty-state">
      <div>404</div>
      <h1>That page wandered off.</h1>
      <p>There are plenty more useful things to find.</p>
      <a className="button button-dark" href="/">
        Back home ↗
      </a>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/browse" element={<Browse />} />
          <Route path="/users/:id" element={<UserDetail />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/chat" element={<Chat />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>

        <Footer />
        <Toaster
          position="top-right"
          toastOptions={{ duration: 3500 }}
        />
      </AuthProvider>
    </BrowserRouter>
  );
}
