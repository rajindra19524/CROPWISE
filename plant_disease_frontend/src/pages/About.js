import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import AboutThree from '../components/about/AboutThree';
import ServiceThree from '../components/service/ServiceThree';
import CounterOne from '../components/counter/CounterOne';
import FooterOne from '../common/footer/FooterOne';
import HeaderOne from '../common/header/HeaderOne';
import WorkProcessOne from '../components/work-process/WorkProcessOne';

const About = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="About Us"
                currentPage="About Us" 
            />
            <WorkProcessOne />
            <AboutThree />
            <ServiceThree />
            <CounterOne />
            <FooterOne />
        </>
    )
}

export default About;