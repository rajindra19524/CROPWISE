import React from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

export default class LoginForm extends React.Component {
    state = {
        email: '',
        password: '',
        loading: false,
    };

    handleChange = (e) => {
        this.setState({ [e.target.name]: e.target.value });
    };

    handleSubmit = async (e) => {
        e.preventDefault();
        this.setState({ loading: true });

        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', {
                email: this.state.email,
                password: this.state.password
            });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            this.setState({ loading: false });

            Swal.fire({
                icon: 'success',
                title: 'Login successful!',
                showConfirmButton: false,
                timer: 1200
            }).then(() => {
                window.location.href = "/";
            });
        } catch (err) {
            this.setState({ loading: false });
            Swal.fire({
                icon: 'error',
                title: 'Login Failed',
                text: err.response?.data?.message || "Login failed. Check your credentials.",
                confirmButtonColor: "#00a86b"
            });
        }
    };

    render() {
        const { email, password, loading } = this.state;

        return (
            <div style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(120deg,#f6f9ff 0,#e2eafc 100%)"
            }}>
                <div style={{
                    background: "#fff",
                    borderRadius: 16,
                    boxShadow: "0 4px 24px 0 rgba(60,72,100,.1)",
                    padding: "40px 38px 36px 38px",
                    width: 420,
                    maxWidth: "97vw"
                }}>
                    <div style={{
                        textAlign: "center", marginBottom: 30
                    }}>
                        <div style={{
                            fontSize: 52,
                            color: "#00a86b",
                            marginBottom: 4
                        }}>
                            <i className="fas fa-user-circle" />
                        </div>
                        <div style={{
                            fontWeight: 700, fontSize: 27, marginBottom: 8
                        }}>
                            Welcome Back!
                        </div>
                        <div style={{ fontSize: 16, color: "#808191" }}>
                            Sign in to continue
                        </div>
                    </div>
                    <form onSubmit={this.handleSubmit}>
                        <div style={{ marginBottom: 22 }}>
                            <label style={{ fontWeight: 600, fontSize: 15, color: "#333" }}>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={email}
                                onChange={this.handleChange}
                                required
                                placeholder="you@email.com"
                                style={{
                                    width: "100%",
                                    padding: "14px 16px",
                                    marginTop: 4,
                                    border: "1px solid #e3e6ee",
                                    borderRadius: 9,
                                    fontSize: 16,
                                    outline: "none"
                                }}
                            />
                        </div>
                        <div style={{ marginBottom: 18 }}>
                            <label style={{ fontWeight: 600, fontSize: 15, color: "#333" }}>Password</label>
                            <input
                                type="password"
                                name="password"
                                value={password}
                                onChange={this.handleChange}
                                required
                                placeholder="Your password"
                                style={{
                                    width: "100%",
                                    padding: "14px 16px",
                                    marginTop: 4,
                                    border: "1px solid #e3e6ee",
                                    borderRadius: 9,
                                    fontSize: 16,
                                    outline: "none"
                                }}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                width: "100%",
                                padding: "13px 0",
                                border: "none",
                                borderRadius: 9,
                                fontWeight: 700,
                                fontSize: 18,
                                background: "#00a86b",
                                color: "#fff",
                                marginTop: 12,
                                boxShadow: "0 2px 6px 0 rgba(0,168,107,0.10)",
                                transition: "background 0.2s"
                            }}
                        >
                            {loading ? "Logging in..." : "Login"}
                        </button>
                    </form>
                </div>
            </div>
        );
    }
}
