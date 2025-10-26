import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import FooterOne from '../common/footer/FooterOne';
import SingleCropPrediction from '../components/service/SingleCropPrediction';
import HeaderOne from '../common/header/HeaderOne';

const CropPrediction = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="Crop Prediction"
                currentPage="Crop Prediction" 
            />
            <SingleCropPrediction />
            <FooterOne />
        </>
    )
}

export default CropPrediction;