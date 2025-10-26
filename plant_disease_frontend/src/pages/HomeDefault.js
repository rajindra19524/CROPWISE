import React from "react";
import HeaderOne from "../common/header/HeaderOne";
import HeroOne from "../components/hero/HeroOne";
import WhyChooseOne from "../components/why-choose-us/WhyChooseOne";
import AboutOne from "../components/about/AboutOne";
import BrandOne from "../components/brand/BrandOne";
import ContactOne from "../components/contact/ContactOne";
import WorkProcessOne from "../components/work-process/WorkProcessOne";
import FooterOne from '../common/footer/FooterOne';
import AboutTwo from "../components/about/AboutTwo";
import AboutThree from "../components/about/AboutThree";
import WhyChooseTwo from "../components/why-choose-us/WhyChooseTwo";

const HomeDefault = () => {
    return (
        <>
            <HeaderOne />
            <HeroOne />
            <WhyChooseOne />
            <AboutOne />
            <AboutThree/>
            <AboutTwo />
            <WhyChooseTwo />   
            <BrandOne />
            <ContactOne />
            <WorkProcessOne />
            <FooterOne />
        </>
    )
}

export default HomeDefault;