import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const Account = () => {
    const { user, login, register, logout, updateProfile, addAddress, forgotPassword } = useAuth();
    
    // Auth Forms state
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [registerEmail, setRegisterEmail] = useState('');
    const [registerPassword, setRegisterPassword] = useState('');
    const [registerFirstName, setRegisterFirstName] = useState('');
    const [registerLastName, setRegisterLastName] = useState('');
    
    const [showForgot, setShowForgot] = useState(false);
    const [forgotEmail, setForgotEmail] = useState('');

    const [authError, setAuthError] = useState('');
    const [authSuccess, setAuthSuccess] = useState('');

    // Dashboard Tabs & Forms state
    const [activeTab, setActiveTab] = useState('profile'); // profile, addresses, orders
    const [orders, setOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(false);
    
    // Profile update form state
    const [profileFirst, setProfileFirst] = useState('');
    const [profileLast, setProfileLast] = useState('');
    const [profilePhone, setProfilePhone] = useState('');

    // Address form state
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [addrState, setAddrState] = useState('');
    const [zipCode, setZipCode] = useState('');

    // Sync profile values when user loads
    useEffect(() => {
        if (user) {
            setProfileFirst(user.firstName || '');
            setProfileLast(user.lastName || '');
            setProfilePhone(user.phone || '9876543210');
            
            // Fetch order history
            fetchOrderHistory();
        }
    }, [user]);

    const fetchOrderHistory = async () => {
        setOrdersLoading(true);
        try {
            const token = localStorage.getItem("token");
            const response = await fetch("/api/checkout/history", {
                headers: {
                    Authorization: token
                }
            });
            if (response.ok) {
                const data = await response.json();
                setOrders(data);
            }
        } catch (err) {
            console.error("Error fetching order history:", err);
        } finally {
            setOrdersLoading(false);
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setAuthError('');
        setAuthSuccess('');
        try {
            await login(loginEmail, loginPassword);
            setAuthSuccess('Logged in successfully!');
        } catch (err) {
            setAuthError(err.message || 'Login failed. Please check your credentials.');
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setAuthError('');
        setAuthSuccess('');
        try {
            await register(registerEmail, registerPassword, registerFirstName, registerLastName);
            setAuthSuccess('Account registered and logged in successfully!');
        } catch (err) {
            setAuthError(err.message || 'Registration failed.');
        }
    };

    const handleForgot = async (e) => {
        e.preventDefault();
        setAuthError('');
        setAuthSuccess('');
        try {
            const msg = await forgotPassword(forgotEmail);
            setAuthSuccess(msg);
            setShowForgot(false);
        } catch (err) {
            setAuthError(err.message || 'Forgot password request failed.');
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setAuthError('');
        setAuthSuccess('');
        try {
            await updateProfile({
                firstName: profileFirst,
                lastName: profileLast,
                phone: profilePhone
            });
            setAuthSuccess('Profile updated successfully!');
        } catch (err) {
            setAuthError(err.message || 'Failed to update profile.');
        }
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        setAuthError('');
        setAuthSuccess('');
        try {
            await addAddress({
                street,
                city,
                state: addrState,
                zipCode
            });
            setAuthSuccess('Address saved successfully!');
            // Reset fields
            setStreet('');
            setCity('');
            setAddrState('');
            setZipCode('');
        } catch (err) {
            setAuthError(err.message || 'Failed to add address.');
        }
    };

    // Password visibility toggle helpers
    const [showPass, setShowPass] = useState(false);
    const [showRegisterPass, setShowRegisterPass] = useState(false);

    if (user) {
        // Render Profile Dashboard
        return (
            <section className="account py-80">
                <div className="container container-lg">
                    <div className="row gy-4">
                        {/* Dashboard Sidebar Tabs */}
                        <div className="col-lg-4">
                            <div className="border border-gray-100 rounded-16 p-24 bg-white shadow-sm">
                                <div className="text-center pb-24 border-bottom border-gray-100">
                                    <div className="w-80 h-80 bg-main-100 text-main-600 rounded-circle d-inline-flex align-items-center justify-content-center mb-16">
                                        <i className="ph ph-user text-4xl"></i>
                                    </div>
                                    <h6 className="text-xl mb-4">{user.firstName} {user.lastName}</h6>
                                    <p className="text-gray-500 text-sm">{user.email}</p>
                                </div>
                                <div className="d-flex flex-column gap-12 mt-24">
                                    <button 
                                        className={`btn text-start py-12 px-16 rounded-8 fw-semibold flex-align gap-12 ${activeTab === 'profile' ? 'btn-main' : 'text-neutral-900 hover-bg-gray-50'}`}
                                        onClick={() => { setActiveTab('profile'); setAuthError(''); setAuthSuccess(''); }}
                                    >
                                        <i className="ph ph-user-circle text-lg"></i> Profile Information
                                    </button>
                                    <button 
                                        className={`btn text-start py-12 px-16 rounded-8 fw-semibold flex-align gap-12 ${activeTab === 'addresses' ? 'btn-main' : 'text-neutral-900 hover-bg-gray-50'}`}
                                        onClick={() => { setActiveTab('addresses'); setAuthError(''); setAuthSuccess(''); }}
                                    >
                                        <i className="ph ph-map-pin text-lg"></i> Saved Addresses
                                    </button>
                                    <button 
                                        className={`btn text-start py-12 px-16 rounded-8 fw-semibold flex-align gap-12 ${activeTab === 'orders' ? 'btn-main' : 'text-neutral-900 hover-bg-gray-50'}`}
                                        onClick={() => { setActiveTab('orders'); setAuthError(''); setAuthSuccess(''); fetchOrderHistory(); }}
                                    >
                                        <i className="ph ph-shopping-bag text-lg"></i> Order History
                                    </button>
                                    <button 
                                        className="btn text-start py-12 px-16 rounded-8 fw-semibold text-danger flex-align gap-12 hover-bg-danger-50"
                                        onClick={logout}
                                    >
                                        <i className="ph ph-sign-out text-lg"></i> Logout
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Dashboard Tab Content */}
                        <div className="col-lg-8">
                            <div className="border border-gray-100 rounded-16 p-32 bg-white shadow-sm h-100">
                                
                                {authError && <div className="alert alert-danger mb-24">{authError}</div>}
                                {authSuccess && <div className="alert alert-success mb-24">{authSuccess}</div>}

                                {/* TAB 1: PROFILE EDIT */}
                                {activeTab === 'profile' && (
                                    <div>
                                        <h5 className="mb-24">Profile Information</h5>
                                        <form onSubmit={handleUpdateProfile}>
                                            <div className="row gy-20">
                                                <div className="col-md-6">
                                                    <label className="text-neutral-900 text-md mb-8 fw-medium">First Name</label>
                                                    <input 
                                                        type="text" 
                                                        className="common-input" 
                                                        value={profileFirst} 
                                                        onChange={(e) => setProfileFirst(e.target.value)} 
                                                        required 
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="text-neutral-900 text-md mb-8 fw-medium">Last Name</label>
                                                    <input 
                                                        type="text" 
                                                        className="common-input" 
                                                        value={profileLast} 
                                                        onChange={(e) => setProfileLast(e.target.value)} 
                                                        required 
                                                    />
                                                </div>
                                                <div className="col-12">
                                                    <label className="text-neutral-900 text-md mb-8 fw-medium">Email Address (Read-only)</label>
                                                    <input 
                                                        type="email" 
                                                        className="common-input bg-light" 
                                                        value={user.email} 
                                                        readOnly 
                                                    />
                                                </div>
                                                <div className="col-12">
                                                    <label className="text-neutral-900 text-md mb-8 fw-medium">Phone Number</label>
                                                    <input 
                                                        type="tel" 
                                                        className="common-input" 
                                                        value={profilePhone} 
                                                        onChange={(e) => setProfilePhone(e.target.value)} 
                                                        placeholder="9876543210"
                                                    />
                                                </div>
                                                <div className="col-12 mt-32">
                                                    <button type="submit" className="btn btn-main py-15 px-32">
                                                        Save Changes
                                                    </button>
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                )}

                                {/* TAB 2: ADDRESSES */}
                                {activeTab === 'addresses' && (
                                    <div>
                                        <h5 className="mb-24">Saved Addresses</h5>
                                        <div className="row gy-24 mb-40">
                                            {user.addresses && user.addresses.length > 0 ? (
                                                user.addresses.map((addr) => (
                                                    <div className="col-md-6" key={addr.id}>
                                                        <div className="border border-gray-200 rounded-12 p-16 position-relative">
                                                            {addr.isDefault && (
                                                                <span className="badge bg-main-600 text-white position-absolute top-12 end-12">Default</span>
                                                            )}
                                                            <p className="fw-semibold text-neutral-900 mb-8">{user.firstName} {user.lastName}</p>
                                                            <p className="text-gray-500 mb-4">{addr.street}</p>
                                                            <p className="text-gray-500 mb-4">{addr.city}, {addr.state} - {addr.zipCode}</p>
                                                            <p className="text-gray-500 mb-0">Phone: {profilePhone}</p>
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="col-12">
                                                    <p className="text-gray-400 text-center py-24">No addresses saved yet.</p>
                                                </div>
                                            )}
                                        </div>

                                        <h5 className="mb-24 border-top pt-32">Add New Address</h5>
                                        <form onSubmit={handleAddAddress}>
                                            <div className="row gy-20">
                                                <div className="col-12">
                                                    <label className="text-neutral-900 text-md mb-8 fw-medium">Street Address</label>
                                                    <input 
                                                        type="text" 
                                                        className="common-input" 
                                                        value={street} 
                                                        onChange={(e) => setStreet(e.target.value)} 
                                                        placeholder="House No, Suite, Street Name"
                                                        required 
                                                    />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="text-neutral-900 text-md mb-8 fw-medium">City</label>
                                                    <input 
                                                        type="text" 
                                                        className="common-input" 
                                                        value={city} 
                                                        onChange={(e) => setCity(e.target.value)} 
                                                        placeholder="City"
                                                        required 
                                                    />
                                                </div>
                                                <div className="col-md-3">
                                                    <label className="text-neutral-900 text-md mb-8 fw-medium">State</label>
                                                    <input 
                                                        type="text" 
                                                        className="common-input" 
                                                        value={addrState} 
                                                        onChange={(e) => setAddrState(e.target.value)} 
                                                        placeholder="State"
                                                        required 
                                                    />
                                                </div>
                                                <div className="col-md-3">
                                                    <label className="text-neutral-900 text-md mb-8 fw-medium">Zip Code</label>
                                                    <input 
                                                        type="text" 
                                                        className="common-input" 
                                                        value={zipCode} 
                                                        onChange={(e) => setZipCode(e.target.value)} 
                                                        placeholder="Zip code"
                                                        required 
                                                    />
                                                </div>
                                                <div className="col-12 mt-32">
                                                    <button type="submit" className="btn btn-main py-15 px-32">
                                                        Save Address
                                                    </button>
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                )}

                                {/* TAB 3: ORDER HISTORY */}
                                {activeTab === 'orders' && (
                                    <div>
                                        <h5 className="mb-24">Order History</h5>
                                        {ordersLoading ? (
                                            <p className="text-center py-40">Loading order history...</p>
                                        ) : orders.length > 0 ? (
                                            <div className="table-responsive">
                                                <table className="table table-hover border border-gray-100 rounded-8 overflow-hidden align-middle">
                                                    <thead className="table-light">
                                                        <tr>
                                                            <th className="py-16 px-20">Order ID</th>
                                                            <th className="py-16 px-20">Date</th>
                                                            <th className="py-16 px-20">Items</th>
                                                            <th className="py-16 px-20">Total</th>
                                                            <th className="py-16 px-20">Status</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {orders.map((ord) => (
                                                            <tr key={ord.id}>
                                                                <td className="py-16 px-20 font-monospace text-xs text-neutral-800">
                                                                    {ord.id.substring(6, 18)}...
                                                                </td>
                                                                <td className="py-16 px-20 text-sm">
                                                                    {new Date(ord.createdAt).toLocaleDateString()}
                                                                </td>
                                                                <td className="py-16 px-20 text-sm">
                                                                    {ord.items.map(it => `${it.name} (x${it.quantity})`).join(", ")}
                                                                </td>
                                                                <td className="py-16 px-20 text-sm fw-bold">
                                                                    ${ord.total.toFixed(2)}
                                                                </td>
                                                                <td className="py-16 px-20">
                                                                    <span className="badge bg-success-100 text-success-600 px-8 py-4">
                                                                        {ord.status}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <p className="text-gray-400 text-center py-24">You haven't placed any orders yet.</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    // Render Login/Signup Forms
    return (
        <section className="account py-80">
            <div className="container container-lg">
                {authError && <div className="alert alert-danger mb-32">{authError}</div>}
                {authSuccess && <div className="alert alert-success mb-32">{authSuccess}</div>}

                {showForgot ? (
                    <div className="row justify-content-center">
                        <div className="col-xl-6 col-lg-8">
                            <div className="border border-gray-100 hover-border-main-600 transition-1 rounded-16 px-24 py-40 bg-white shadow-sm">
                                <h6 className="text-xl mb-12">Forgot Password</h6>
                                <p className="text-gray-500 mb-32">Enter your email address and we'll send you a link to reset your password.</p>
                                <form onSubmit={handleForgot}>
                                    <div className="mb-24">
                                        <label htmlFor="forgotEmail" className="text-neutral-900 text-lg mb-8 fw-medium">
                                            Email Address <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            className="common-input"
                                            id="forgotEmail"
                                            placeholder="Enter email address"
                                            value={forgotEmail}
                                            onChange={(e) => setForgotEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="flex-align gap-24 flex-wrap mt-32">
                                        <button type="submit" className="btn btn-main py-15 px-32">
                                            Send Code
                                        </button>
                                        <button 
                                            type="button" 
                                            className="btn text-neutral-900 border border-gray-200 py-15 px-32 hover-bg-gray-50"
                                            onClick={() => { setShowForgot(false); setAuthError(''); setAuthSuccess(''); }}
                                        >
                                            Back to Login
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="row gy-4">
                        {/* Login Card Start */}
                        <div className="col-xl-6 pe-xl-5">
                            <div className="border border-gray-100 hover-border-main-600 transition-1 rounded-16 px-24 py-40 h-100 bg-white shadow-sm">
                                <h6 className="text-xl mb-32">Login</h6>
                                <form onSubmit={handleLogin}>
                                    <div className="mb-24">
                                        <label
                                            htmlFor="email"
                                            className="text-neutral-900 text-lg mb-8 fw-medium"
                                        >
                                            Email address <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            className="common-input"
                                            id="email"
                                            placeholder="Enter your email"
                                            value={loginEmail}
                                            onChange={(e) => setLoginEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-24">
                                        <label
                                            htmlFor="password"
                                            className="text-neutral-900 text-lg mb-8 fw-medium"
                                        >
                                            Password <span className="text-danger">*</span>
                                        </label>
                                        <div className="position-relative">
                                            <input
                                                type={showPass ? "text" : "password"}
                                                className="common-input"
                                                id="password"
                                                placeholder="Enter Password"
                                                value={loginPassword}
                                                onChange={(e) => setLoginPassword(e.target.value)}
                                                required
                                            />
                                            <span
                                                className={`toggle-password position-absolute top-50 inset-inline-end-0 me-16 translate-middle-y cursor-pointer ph ${showPass ? 'ph-eye' : 'ph-eye-slash'}`}
                                                onClick={() => setShowPass(!showPass)}
                                            />
                                        </div>
                                    </div>
                                    <div className="mb-24 mt-48">
                                        <div className="flex-align gap-48 flex-wrap">
                                            <button type="submit" className="btn btn-main py-18 px-40">
                                                Log in
                                            </button>
                                        </div>
                                    </div>
                                    <div className="mt-48">
                                        <button
                                            type="button"
                                            className="btn text-danger-600 text-sm fw-semibold p-0 border-0 bg-transparent hover-text-decoration-underline"
                                            onClick={() => { setShowForgot(true); setAuthError(''); setAuthSuccess(''); }}
                                        >
                                            Forgot your password?
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                        {/* Login Card End */}

                        {/* Register Card Start */}
                        <div className="col-xl-6">
                            <div className="border border-gray-100 hover-border-main-600 transition-1 rounded-16 px-24 py-40 bg-white shadow-sm">
                                <h6 className="text-xl mb-32">Register</h6>
                                <form onSubmit={handleRegister}>
                                    <div className="mb-24">
                                        <label
                                            htmlFor="firstName"
                                            className="text-neutral-900 text-lg mb-8 fw-medium"
                                        >
                                            First Name <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="common-input"
                                            id="firstName"
                                            placeholder="First Name"
                                            value={registerFirstName}
                                            onChange={(e) => setRegisterFirstName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-24">
                                        <label
                                            htmlFor="lastName"
                                            className="text-neutral-900 text-lg mb-8 fw-medium"
                                        >
                                            Last Name <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="common-input"
                                            id="lastName"
                                            placeholder="Last Name"
                                            value={registerLastName}
                                            onChange={(e) => setRegisterLastName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-24">
                                        <label
                                            htmlFor="emailTwo"
                                            className="text-neutral-900 text-lg mb-8 fw-medium"
                                        >
                                            Email address <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            className="common-input"
                                            id="emailTwo"
                                            placeholder="Enter Email Address"
                                            value={registerEmail}
                                            onChange={(e) => setRegisterEmail(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="mb-24">
                                        <label
                                            htmlFor="enter-password"
                                            className="text-neutral-900 text-lg mb-8 fw-medium"
                                        >
                                            Password <span className="text-danger">*</span>
                                        </label>
                                        <div className="position-relative">
                                            <input
                                                type={showRegisterPass ? "text" : "password"}
                                                className="common-input"
                                                id="enter-password"
                                                placeholder="Enter Password"
                                                value={registerPassword}
                                                onChange={(e) => setRegisterPassword(e.target.value)}
                                                required
                                            />
                                            <span
                                                className={`toggle-password position-absolute top-50 inset-inline-end-0 me-16 translate-middle-y cursor-pointer ph ${showRegisterPass ? 'ph-eye' : 'ph-eye-slash'}`}
                                                onClick={() => setShowRegisterPass(!showRegisterPass)}
                                            />
                                        </div>
                                    </div>
                                    <div className="my-48">
                                        <p className="text-gray-500">
                                            Your personal data will be used to process your order, support
                                            your experience throughout this website, and for other purposes.
                                        </p>
                                    </div>
                                    <div className="mt-48">
                                        <button type="submit" className="btn btn-main py-18 px-40">
                                            Register
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                        {/* Register Card End */}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Account;