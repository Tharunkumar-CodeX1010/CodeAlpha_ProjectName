import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { PlayerProvider } from "./context/PlayerContext.jsx";
import AppLayout from "./layouts/AppLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Landing from "./pages/Landing.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Home from "./pages/Home.jsx";
import Discover from "./pages/Discover.jsx";
import Music from "./pages/Music.jsx";
import Saved from "./pages/Saved.jsx";
import Profile from "./pages/Profile.jsx";
import Search from "./pages/Search.jsx";
import Notifications from "./pages/Notifications.jsx";
import Hashtag from "./pages/Hashtag.jsx";
import PostDetail from "./pages/PostDetail.jsx";
import Spinner from "./components/Spinner.jsx";

const RootRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner full />;
  return user ? <Navigate to="/home" replace /> : <Navigate to="/" replace />;
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <PlayerProvider>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/home" element={<Home />} />
                <Route path="/discover" element={<Discover />} />
                <Route path="/music" element={<Music />} />
                <Route path="/saved" element={<Saved />} />
                <Route path="/profile/:username" element={<Profile />} />
                <Route path="/search" element={<Search />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/hashtag/:tag" element={<Hashtag />} />
                <Route path="/post/:id" element={<PostDetail />} />
              </Route>

              <Route path="*" element={<RootRedirect />} />
            </Routes>
          </PlayerProvider>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
