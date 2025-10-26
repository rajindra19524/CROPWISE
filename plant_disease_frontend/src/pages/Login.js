import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import FooterOne from '../common/footer/FooterOne';
import LoginForm from '../components/service/LoginForm';
import HeaderOne from '../common/header/HeaderOne';

const Login = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="Login"
                currentPage="Login" 
            />
            <LoginForm />
            <FooterOne />
        </>
    )
}

export default Login;