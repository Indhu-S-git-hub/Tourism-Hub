import { BrowserRouter, Routes, Route } from "react-router-dom";
import Splash from "./pages/Splash";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import ExplorePage from "./pages/ExplorePage"; 
import StaysPage from "./pages/StaysPage";
import EcoTravel from "./pages/EcoTravel";  
import Profile from "./pages/Profile";
import Guide from "./pages/Guide"; 
import MentorDetails from "./pages/MentorDetails";
import BecomeMentor from "./pages/BecomeMentor";
import BookMentor from "./pages/BookMentor";
import MyBookings from "./pages/MyBookings"; // ✅ GUIDE PAGE IMPORT ADDED

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/guides" element={<Guide />} />
        <Route path="/stays" element={<StaysPage />} />
        <Route path="/eco" element={<EcoTravel />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/mentor/:id" element={<MentorDetails />} />
        <Route path="/become-mentor" element={<BecomeMentor />} />
        <Route path="/book-mentor/:id" element={<BookMentor />} />
        <Route path="/my-bookings" element={<MyBookings />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;