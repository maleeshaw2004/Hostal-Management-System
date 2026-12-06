import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./ManagerRegister.css";

function ManagerRegister() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
        phone: "",
        propertyName: "",
        propertyType: "",
        address: "",
        city: "",
        description: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match!");
            return;
        }

        setLoading(true);

        try {

            const registrationData = {
                firstName: formData.firstName,
                lastName: formData.lastName,
                username: formData.username,
                email: formData.email,
                password: formData.password,
                phone: formData.phone,
                propertyName: formData.propertyName,
                propertyType: formData.propertyType,
                address: formData.address,
                city: formData.city,
                description: formData.description
            };

            await axios.post(
                "http://localhost:8080/api/auth/register/manager",
                registrationData
            );

            alert("Manager registration successful! Please login.");

            navigate("/login");

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="manager-register-container">

            <div className="manager-register-card">

                <h1>FIXORA</h1>

                <h2>Property Manager Registration</h2>

                <p>Create your manager account and register your property.</p>

                <form onSubmit={handleSubmit}>

                    <h3>Personal Details</h3>

                    <input
                        name="firstName"
                        placeholder="First Name"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="lastName"
                        placeholder="Last Name"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="email"
                        type="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="phone"
                        placeholder="Phone Number"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                    />

                    <h3>Login Details</h3>

                    <input
                        name="username"
                        placeholder="Username"
                        value={formData.username}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="password"
                        type="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="confirmPassword"
                        type="password"
                        placeholder="Confirm Password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                    />

                    <h3>Property Details</h3>

                    <input
                        name="propertyName"
                        placeholder="Property Name"
                        value={formData.propertyName}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="propertyType"
                        placeholder="Property Type"
                        value={formData.propertyType}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="address"
                        placeholder="Property Address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                    />

                    <input
                        name="city"
                        placeholder="City"
                        value={formData.city}
                        onChange={handleChange}
                        required
                    />

                    <textarea
                        name="description"
                        placeholder="Property Description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="4"
                    />

                    {error && (
                        <div className="manager-register-error">
                            {error}
                        </div>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? "Registering..." : "Register"}
                    </button>

                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                    >
                        Back to Login
                    </button>

                </form>

            </div>

        </div>
    );
}

export default ManagerRegister;