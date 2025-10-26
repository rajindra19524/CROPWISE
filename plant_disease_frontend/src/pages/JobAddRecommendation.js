import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import FooterOne from '../common/footer/FooterOne';
import HeaderOne from '../common/header/HeaderOne';
import SingleJobAddRecommendation from '../components/service/SingleJobAddRecommendation';

const JobAddRecommendation = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="Job seeker"
                currentPage="Job seeker" 
            />
            <SingleJobAddRecommendation />
            <FooterOne />
        </>
    )
}

export default JobAddRecommendation;