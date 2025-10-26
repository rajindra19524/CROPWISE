import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import FooterOne from '../common/footer/FooterOne';
import HeaderOne from '../common/header/HeaderOne';
import Profile from '../components/service/Profile';

const ProfilePage = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="User Profile"
                currentPage="Profile" 
            />
            <Profile />
            <FooterOne />
        </>
    )
}

export default ProfilePage;