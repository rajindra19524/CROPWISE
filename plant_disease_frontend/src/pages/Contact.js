import React from 'react';
import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import ContactForm from '../components/contact/ContactForm';
import ContactMap from '../components/contact/ContactMap';
import FooterOne from '../common/footer/FooterOne';
import HeaderOne from '../common/header/HeaderOne';

const Contact = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="Contact Us"
                currentPage="Contact" 
            />
            <ContactForm />
            <ContactMap />
            <FooterOne />
        </>
    )
}

export default Contact;