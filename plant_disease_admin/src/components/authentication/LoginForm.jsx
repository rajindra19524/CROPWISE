import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../../contentApi/authApi';
import { setToken } from '../../utils/token';
import Swal from 'sweetalert2';

const LoginForm = ({ registerPath, resetPath }) => {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setLoading(true);

        Swal.fire({
            title: 'Please wait...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            const { token, user } = await loginUser(email, password);

            if (user.usertype == "User") {
                Swal.fire({
                    icon: 'error',
                    title: 'Access Denied',
                    text: 'You are not an admin or Seller. Please login with an Seller account.',
                });
                setLoading(false);
                return;
            }

            setToken(token, user._id, user.username);
            localStorage.setItem("role", user.usertype);

            await Swal.fire({
                icon: 'success',
                title: 'Login Successful',
                text: `Welcome back, ${user.username || 'User'}!`,
                timer: 1500,
                showConfirmButton: false,
            });

            navigate('/'); 
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Login Failed',
                text: error.response?.data?.message || 'Invalid credentials',
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <h2 className="fs-20 fw-bolder mb-4">Login</h2>
            <h4 className="fs-13 fw-bold mb-2">Login to your account</h4>
            <p className="fs-12 fw-medium text-muted">
                Thank you for get back <strong>CropWise </strong> Admin applications.
            </p>

            <form className="w-100 mt-4 pt-2" onSubmit={handleSubmit}>
                {errorMsg && <div className="alert alert-danger">{errorMsg}</div>}

                <div className="mb-4">
                    <input
                        type="email"
                        className="form-control"
                        placeholder="Email or Username"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>
                <div className="mb-3">
                    <input
                        type="password"
                        className="form-control"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                <div className="mt-5">
                    <button type="submit" className="btn btn-lg btn-primary w-100">Login</button>
                </div>
            </form>

        </>
    );
};

export default LoginForm;
