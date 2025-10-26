import React from 'react';
import PageHeader from '@/components/shared/pageHeader/PageHeader';
import Footer from '@/components/shared/Footer';
import UpdateProductForm from '@/components/products/UpdateProductForm';

const UpdateProducts = () => {
    const role = localStorage.getItem("role");

    if (role !== "Seller") {
        return (
            <div className="main-content d-flex flex-column justify-content-center align-items-center" style={{ minHeight: "80vh" }}>
                <h2 className="text-danger fw-bold">Access Denied</h2>
                <p className="text-muted">You have no access to this content.</p>
            </div>
        );
    }
    return (
        <>
            <PageHeader >
            </PageHeader>
            <div className='main-content'>
                <div className='row'>
                    <UpdateProductForm title={"Update Products"} />
                </div>
            </div>
            <Footer />
        </>
    );
}

export default UpdateProducts;