import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ScrollToTop from "react-scroll-to-top";
import WOW from 'wowjs';
import { FaAngleUp } from "react-icons/fa";

//Pages
import HomeDefault from "./pages/HomeDefault";
import About from "./pages/About";

import Contact from "./pages/Contact";
import ScrollToTopRoute from './components/scroll-to-top-route/ScrollToTopRoute';

import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import 'swiper/css/effect-fade';
import CheckPlant from './pages/CheckPlant';
import GradeChecker from './pages/GradeChecker';
import CropPrediction from './pages/CropPrediction';
import Login from './pages/Login';
import Register from './pages/Register';
import ProfilePage from './pages/ProfilePage';
import JobRecommendation from './pages/JobRecommendation';
import MarketPlace from './pages/MarketPlace';
import JobAddRecommendation from './pages/JobAddRecommendation';
import JobRecommendationNew from './pages/JobRecommendationNew';

function App() {
  useEffect(() => {
    new WOW.WOW({
        live: false
      }).init();
    }, []
  );
  return (
    <Router>
      <ScrollToTopRoute />
        <Routes>
            <Route path={`${process.env.PUBLIC_URL}/`} exact element={<HomeDefault />} />
            <Route path={`${process.env.PUBLIC_URL}/check-plant`} exact element={<CheckPlant />} />
            <Route path={`${process.env.PUBLIC_URL}/crop-predict`} exact element={<CropPrediction />} />
            <Route path={`${process.env.PUBLIC_URL}/veggie-inspect`} exact element={<GradeChecker />} />
            <Route path={`${process.env.PUBLIC_URL}/login`} exact element={<Login />} />
            <Route path={`${process.env.PUBLIC_URL}/register`} exact element={<Register />} />
            <Route path={`${process.env.PUBLIC_URL}/profile`} exact element={<ProfilePage />} />
            <Route path={`${process.env.PUBLIC_URL}/job-seeker`} exact element={<JobRecommendationNew />} />
            <Route path={`${process.env.PUBLIC_URL}/market-place`} exact element={<MarketPlace />} />
            <Route path={`${process.env.PUBLIC_URL}/about`} exact element={<About />} />
            <Route path={`${process.env.PUBLIC_URL}/contact`} exact element={<Contact />} />
    
        </Routes>
        <ScrollToTop className="scrollUp" smooth top="1500" component={<FaAngleUp />} />
    </Router>
  );
}

export default App;