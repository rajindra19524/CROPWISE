import React from 'react';
import PageHeader from '@/components/shared/pageHeader/PageHeader';
import Footer from '@/components/shared/Footer';
import AddJobForm from '@/components/jobs/AddJobForm';

const AddJobs = () => {
    const role = localStorage.getItem("role");

    if (role !== "Admin") {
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
                    <AddJobForm title={"Add Jobs"} />
                </div>
            </div>
            <Footer />
        </>
    );
}

export default AddJobs;