import React from 'react';
import { Link, useNavigate } from "react-router-dom";

const Nav = () => {
    const [isLogged, setIsLogged] = React.useState(!!localStorage.getItem('token'));
    const navigate = useNavigate();

    React.useEffect(() => {
        const sync = () => setIsLogged(!!localStorage.getItem('token'));
        window.addEventListener('storage', sync);
        return () => window.removeEventListener('storage', sync);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsLogged(false);
        navigate('/'); 
    };

    return (
        <ul className="main-menu__list">
            <li className="dropdown current">
                <Link to={process.env.PUBLIC_URL + `/`}>Home <span className="line"></span></Link>
            </li>
            <li><Link to={process.env.PUBLIC_URL + `/about`}>About <span className="line"></span></Link></li>
            <li className="dropdown">
                <Link to={process.env.PUBLIC_URL + `#`}>Services <span className="line"></span></Link>
                <ul>
                    <li><Link to={process.env.PUBLIC_URL + `/crop-predict`}>Best Crop Prediction</Link></li>
                    <li><Link to={process.env.PUBLIC_URL + `/check-plant`}>Plant Health Checker</Link></li>
                    <li><Link to={process.env.PUBLIC_URL + `/veggie-inspect`}>Veggie Inspector</Link></li>
                    <li><Link to={process.env.PUBLIC_URL + `/Job-seeker`}>Job Portal</Link></li>
                </ul>
            </li>
            <li><Link to={process.env.PUBLIC_URL + `/market-place`}>Market Place <span className="line"></span></Link></li>
            <li><Link to={process.env.PUBLIC_URL + `/contact`}>Contact <span className="line"></span></Link></li>

            {!isLogged && (
                <>
                    <li><Link to={process.env.PUBLIC_URL + `/login`}>Login <span className="line"></span></Link></li>
                    <li><Link to={process.env.PUBLIC_URL + `/register`}>Register <span className="line"></span></Link></li>
                </>
            )}
            {isLogged && (
                <li><Link to={process.env.PUBLIC_URL + `/profile`}>Profile <span className="line"></span></Link></li>
            )}
            {isLogged && (
                <li>
                    <a href="/" onClick={handleLogout}>
                        Logout <span className="line"></span>
                    </a>
                </li>
            )}
        </ul>
    );
};

export default Nav;
