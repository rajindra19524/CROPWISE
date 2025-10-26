import Breadcrumb from '../common/breadcrumb/Breadcrumb';
import SingleGraderManagement from '../components/service/SingleGradeManagement';
import FooterOne from '../common/footer/FooterOne';
import HeaderOne from '../common/header/HeaderOne';

const GradeChecker = () => {
    return (
        <>
            <HeaderOne />
            <Breadcrumb 
                heading="Veggie Inspector"
                currentPage="Veggie Inspector" 
            />
            <SingleGraderManagement />
            <FooterOne />
        </>
    )
}

export default GradeChecker;