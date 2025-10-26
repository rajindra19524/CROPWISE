import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import FooterOne from '../common/footer/FooterOne';
import HeaderOne from '../common/header/HeaderOne';
import PlantCheckerSection from '../components/service/PlantCheckerSection';

const CheckPlant = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="Plant Disease Checker"
                currentPage="Plant Disease Checker" 
            />
            <PlantCheckerSection />
            <FooterOne />
        </>
    )
}

export default CheckPlant;