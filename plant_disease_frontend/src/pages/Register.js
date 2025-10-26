import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import FooterOne from '../common/footer/FooterOne';
import RegisterForm from '../components/service/RegisterForm';
import HeaderOne from '../common/header/HeaderOne';

const Register = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="Register"
                currentPage="Register" 
            />
            <RegisterForm />
            <FooterOne />
        </>
    )
}

export default Register;