import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import CounterOne from '../components/counter/CounterOne';
import FooterOne from '../common/footer/FooterOne';
import HeaderOne from '../common/header/HeaderOne';
import WorkProcessOne from '../components/work-process/WorkProcessOne';
import AboutCropPredict from '../components/service/AboutCropPredict';
import WhyChooseTwo from '../components/why-choose-us/WhyChooseTwo';

const CropPredict = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="Crop Predict"
                currentPage="Crope Predict" 
            />
            <WorkProcessOne />
            <WhyChooseTwo />
            <AboutCropPredict />
            <CounterOne />
            <FooterOne />
        </>
    )
}

export default CropPredict;