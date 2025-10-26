import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import FooterOne from '../common/footer/FooterOne';
import HeaderOne from '../common/header/HeaderOne';
import SingleJobRecommendationNew from '../components/service/SingleJobRecommendationNew';

const JobRecommendationNew = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="Job Portal"
                currentPage="Job Portal" 
            />
            <SingleJobRecommendationNew />
            <FooterOne />
        </>
    )
}

export default JobRecommendationNew;