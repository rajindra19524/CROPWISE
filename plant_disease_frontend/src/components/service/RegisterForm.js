import React from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

export default class RegisterForm extends React.Component {
    state = {
        username: '',
        email: '',
        password: '',
        firstname: '',
        lastname: '',
        address: '',
        gender: '',
        age: '',
        contactNumber: '',
        loading: false,
    };

    handleChange = (e) => {
        this.setState({ [e.target.name]: e.target.value });
    };

    handleSubmit = async (e) => {
        e.preventDefault();
        this.setState({ loading: true });

        const { username, email, password, firstname, lastname, address, gender, age, contactNumber } = this.state;

        try {
            await axios.post('http://localhost:5000/api/auth/register', {
                username,
                email,
                password,
                firstname,
                lastname,
                address,
                gender,
                age: Number(age),
                contactNumber,
                status: "active"
            });

            this.setState({ loading: false });
            Swal.fire({
                icon: 'success',
                title: 'Registration successful!',
                showConfirmButton: false,
                timer: 1500
            }).then(() => {
                window.location.href = "/login";
            });
        } catch (err) {
            this.setState({ loading: false });
            Swal.fire({
                icon: 'error',
                title: 'Registration Failed',
                text: err.response?.data?.message || "Something went wrong. Please try again.",
                confirmButtonColor: "#00a86b"
            });
        }
    };

    render() {
        const { username, email, password, firstname, lastname, address, gender, age, contactNumber, loading } = this.state;

        return (
            <div style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(120deg,#f6f9ff 0,#e2eafc 100%)"
            }} >
                <div style={{
                    background: "#fff",
                    borderRadius: 16,
                    boxShadow: "0 4px 24px 0 rgba(60,72,100,.1)",
                    padding: "36px 38px 28px 38px",
                    width: 440,
                    maxWidth: "97vw"
                }} className='mt-5 mb-5' >
                    <div style={{
                        textAlign: "center", marginBottom: 25
                    }}>
                        <div style={{
                            fontSize: 52,
                            color: "#00a86b",
                            marginBottom: 4
                        }}>
                            <i className="fas fa-user-plus" />
                        </div>
                        <div style={{
                            fontWeight: 700, fontSize: 27, marginBottom: 8
                        }}>
                            Create Your Account
                        </div>
                        <div style={{ fontSize: 16, color: "#808191" }}>
                            Register below to get started!
                        </div>
                    </div>
                    <form onSubmit={this.handleSubmit}>
                        <div style={{ marginBottom: 15 }}>
                            <label style={labelStyle}>Username</label>
                            <input
                                type="text"
                                name="username"
                                value={username}
                                onChange={this.handleChange}
                                required
                                placeholder="Pick a username"
                                style={inputStyle}
                            />
                        </div>
                        <div style={{ marginBottom: 15 }}>
                            <label style={labelStyle}>Email</label>
                            <input
                                type="email"
                                name="email"
                                value={email}
                                onChange={this.handleChange}
                                required
                                placeholder="you@email.com"
                                style={inputStyle}
                            />
                        </div>
                        <div style={{ marginBottom: 15 }}>
                            <label style={labelStyle}>Password</label>
                            <input
                                type="password"
                                name="password"
                                value={password}
                                onChange={this.handleChange}
                                required
                                placeholder="Your password"
                                style={inputStyle}
                            />
                        </div>
                        <div style={{ marginBottom: 15, display: "flex", gap: 10 }}>
                            <div style={{ flex: 1 }}>
                                <label style={labelStyle}>First Name</label>
                                <input
                                    type="text"
                                    name="firstname"
                                    value={firstname}
                                    onChange={this.handleChange}
                                    required
                                    placeholder="First name"
                                    style={inputStyle}
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={labelStyle}>Last Name</label>
                                <input
                                    type="text"
                                    name="lastname"
                                    value={lastname}
                                    onChange={this.handleChange}
                                    required
                                    placeholder="Last name"
                                    style={inputStyle}
                                />
                            </div>
                        </div>
                        <div style={{ marginBottom: 15 }}>
                            <label style={labelStyle}>Address</label>
                            <input
                                type="text"
                                name="address"
                                value={address}
                                onChange={this.handleChange}
                                required
                                placeholder="Your address"
                                style={inputStyle}
                            />
                        </div>
                        <div style={{ marginBottom: 15, display: "flex", gap: 10 }}>
                            <div style={{ flex: 1 }}>
                                <label style={labelStyle}>Gender</label>
                                <select
                                    name="gender"
                                    value={gender}
                                    onChange={this.handleChange}
                                    required
                                    style={inputStyle}
                                >
                                    <option value="">Select</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={labelStyle}>Age</label>
                                <input
                                    type="number"
                                    name="age"
                                    value={age}
                                    onChange={this.handleChange}
                                    required
                                    min="1"
                                    placeholder="Your age"
                                    style={inputStyle}
                                />
                            </div>
                        </div>
                        <div style={{ marginBottom: 18 }}>
                            <label style={labelStyle}>Contact Number</label>
                            <input
                                type="text"
                                name="contactNumber"
                                value={contactNumber}
                                onChange={this.handleChange}
                                required
                                placeholder="07xxxxxxxx"
                                style={inputStyle}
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
                                marginTop: 8,
                                boxShadow: "0 2px 6px 0 rgba(0,168,107,0.10)",
                                transition: "background 0.2s"
                            }}
                        >
                            {loading ? "Registering..." : "Register"}
                        </button>
                    </form>
                </div>
            </div>
        );
    }
}

const labelStyle = { fontWeight: 600, fontSize: 15, color: "#333" };
const inputStyle = {
    width: "100%",
    padding: "14px 16px",
    marginTop: 4,
    border: "1px solid #e3e6ee",
    borderRadius: 9,
    fontSize: 16,
    outline: "none"
};
