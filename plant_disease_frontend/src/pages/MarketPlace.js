import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import Market from '../components/blog/Market';
import FooterOne from '../common/footer/FooterOne';
import HeaderOne from '../common/header/HeaderOne';

const MarketPlace = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="Market Place"
                currentPage="market place" 
            />
            <Market />
            <FooterOne />
        </>
    )
}

export default MarketPlace;