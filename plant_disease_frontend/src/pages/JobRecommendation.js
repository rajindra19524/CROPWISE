import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import FooterOne from '../common/footer/FooterOne';
import SingleJobRecommendation from '../components/service/SingleJobRecommendation';
import HeaderOne from '../common/header/HeaderOne';

const JobRecommendation = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="Job Portal"
                currentPage="Job Portal" 
            />
            <SingleJobRecommendation />
            <FooterOne />
        </>
    )
}

export default JobRecommendation;