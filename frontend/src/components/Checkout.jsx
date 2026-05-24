import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Checkout = () => {
    const navigate = useNavigate();
    const { user, token } = useAuth();
    const { cartItems, subtotal, discount, shipping, total, clearCart } = useCart();

    const [selectedPayment, setSelectedPayment] = useState("card");

    // Address/Billing Fields State
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [addrState, setAddrState] = useState('');
    const [zipCode, setZipCode] = useState('');
    const [phone, setPhone] = useState('9876543210');
    const [email, setEmail] = useState('');
    const [notes, setNotes] = useState('');

    // Payment Gateway Modal State
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [cardName, setCardName] = useState('');
    const [cardNumber, setCardNumber] = useState('');
    const [cardExpiry, setCardExpiry] = useState('');
    const [cardCvv, setCardCvv] = useState('');
    const [paymentProcessing, setPaymentProcessing] = useState(false);
    const [paymentError, setPaymentError] = useState('');

    // Order Success State
    const [orderSuccess, setOrderSuccess] = useState(null);

    // Auto-fill from user profile/address if logged in
    useEffect(() => {
        if (user) {
            setFirstName(user.firstName || '');
            setLastName(user.lastName || '');
            setEmail(user.email || '');
            setPhone(user.phone || '9876543210');

            if (user.addresses && user.addresses.length > 0) {
                const defaultAddr = user.addresses.find(a => a.isDefault) || user.addresses[0];
                setStreet(defaultAddr.street || '');
                setCity(defaultAddr.city || '');
                setAddrState(defaultAddr.state || '');
                setZipCode(defaultAddr.zipCode || '');
            }
        }
    }, [user]);

    const handleAddressSelect = (e) => {
        const addrId = e.target.value;
        if (!addrId || !user || !user.addresses) return;
        const selected = user.addresses.find(a => a.id === addrId);
        if (selected) {
            setStreet(selected.street || '');
            setCity(selected.city || '');
            setAddrState(selected.state || '');
            setZipCode(selected.zipCode || '');
        }
    };

    const handlePlaceOrderSubmit = (e) => {
        e.preventDefault();
        
        // Validation
        if (!firstName || !lastName || !street || !city || !addrState || !zipCode || !email) {
            alert("Please fill in all required billing/shipping details.");
            return;
        }

        if (selectedPayment === "card") {
            setCardName(`${firstName} ${lastName}`);
            setShowPaymentModal(true);
        } else {
            // Process COD order directly
            processOrderSubmit({ method: "cod", details: {} });
        }
    };

    const handleMockPaymentSubmit = async (e) => {
        e.preventDefault();
        setPaymentError('');
        
        if (!cardNumber || !cardExpiry || !cardCvv) {
            setPaymentError("Please fill in card details.");
            return;
        }

        setPaymentProcessing(true);
        
        // Simulate Stripe API Latency
        setTimeout(() => {
            setPaymentProcessing(false);
            setShowPaymentModal(false);
            processOrderSubmit({
                method: "card",
                details: {
                    last4: cardNumber.substring(cardNumber.length - 4) || "4242",
                    brand: "Visa/Stripe Mocked"
                }
            });
        }, 1800);
    };

    const processOrderSubmit = async ({ method, details }) => {
        try {
            const billingAddress = {
                firstName,
                lastName,
                street,
                city,
                state: addrState,
                zipCode,
                phone,
                email,
                notes
            };

            const orderItems = cartItems.map(item => ({
                id: item.product.id,
                name: item.product.name,
                sku: item.product.sku,
                price: item.product.price.amount,
                quantity: item.quantity
            }));

            const payload = {
                items: orderItems,
                billingAddress,
                paymentMethod: method,
                paymentDetails: details,
                subtotal,
                discount,
                total
            };

            const reqHeaders = { "Content-Type": "application/json" };
            if (token) reqHeaders["Authorization"] = token;

            const response = await fetch("/api/checkout/order", {
                method: "POST",
                headers: reqHeaders,
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                const orderData = await response.json();
                setOrderSuccess(orderData.order);
                clearCart(); // Clear cart state locally
            } else {
                const errData = await response.json();
                alert(errData.error || "Order placement failed.");
            }
        } catch (err) {
            console.error("Order processing error:", err);
            alert("Error processing order. Please try again.");
        }
    };

    if (orderSuccess) {
        return (
            <section className="checkout py-80">
                <div className="container container-lg text-center">
                    <div className="border border-success-200 rounded-16 p-48 bg-white shadow-sm max-w-600 mx-auto">
                        <div className="w-80 h-80 bg-success-100 text-success-600 rounded-circle d-inline-flex align-items-center justify-content-center mb-24">
                            <i className="ph ph-check text-4xl"></i>
                        </div>
                        <h4 className="mb-8 text-success-600">Order Placed Successfully!</h4>
                        <p className="text-gray-600 text-md mb-24">
                            Thank you for shopping with Valkey! Your payment has been processed and order is now being packaged.
                        </p>
                        
                        <div className="bg-light rounded-8 p-20 text-start mb-32">
                            <p className="mb-8"><strong>Order ID:</strong> <span className="font-monospace text-xs">{orderSuccess.id}</span></p>
                            <p className="mb-8"><strong>Estimated Delivery:</strong> 2-3 Business Days</p>
                            <p className="mb-8"><strong>Total Paid:</strong> ${orderSuccess.total.toFixed(2)}</p>
                            <p className="mb-0"><strong>Shipping To:</strong> {orderSuccess.billingAddress.street}, {orderSuccess.billingAddress.city}</p>
                        </div>

                        <div className="d-flex gap-16 justify-content-center">
                            <Link to="/shop" className="btn btn-main py-15 px-32 rounded-8">
                                Continue Shopping
                            </Link>
                            {token && (
                                <Link to="/account" className="btn btn-outline-main py-15 px-32 rounded-8 border">
                                    View Order History
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    if (cartItems.length === 0) {
        return (
            <section className="checkout py-80">
                <div className="container container-lg text-center">
                    <div className="py-48 border border-gray-100 rounded-8 bg-white shadow-sm">
                        <h5 className="mb-12">No items to checkout.</h5>
                        <p className="text-gray-500 mb-24">Your cart is empty. Please add items to cart before proceeding.</p>
                        <Link to="/shop" className="btn btn-main py-15 px-32 rounded-8">
                            Go to Shop
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="checkout py-80">
            <div className="container container-lg">
                <div className="row">
                    {/* Billing Form Section */}
                    <div className="col-xl-9 col-lg-8">
                        <form onSubmit={handlePlaceOrderSubmit} className="pe-xl-5 bg-white p-32 border border-gray-100 rounded-8 shadow-sm">
                            <h5 className="mb-24">Billing & Shipping Details</h5>
                            
                            {user && user.addresses && user.addresses.length > 0 && (
                                <div className="mb-24">
                                    <label className="text-neutral-900 text-md mb-8 fw-semibold">Select a saved address</label>
                                    <select className="common-input" onChange={handleAddressSelect}>
                                        <option value="">-- Choose saved address (fills below) --</option>
                                        {user.addresses.map(a => (
                                            <option key={a.id} value={a.id}>
                                                {a.street}, {a.city} {a.isDefault ? "(Default)" : ""}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="row gy-3">
                                <div className="col-sm-6">
                                    <label className="text-neutral-900 text-sm mb-4 fw-medium">First Name *</label>
                                    <input
                                        type="text"
                                        className="common-input border-gray-100"
                                        placeholder="First Name"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-sm-6">
                                    <label className="text-neutral-900 text-sm mb-4 fw-medium">Last Name *</label>
                                    <input
                                        type="text"
                                        className="common-input border-gray-100"
                                        placeholder="Last Name"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-12">
                                    <label className="text-neutral-900 text-sm mb-4 fw-medium">Street Address *</label>
                                    <input
                                        type="text"
                                        className="common-input border-gray-100"
                                        placeholder="House number and street name"
                                        value={street}
                                        onChange={(e) => setStreet(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-md-6">
                                    <label className="text-neutral-900 text-sm mb-4 fw-medium">City *</label>
                                    <input
                                        type="text"
                                        className="common-input border-gray-100"
                                        placeholder="City"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-md-3">
                                    <label className="text-neutral-900 text-sm mb-4 fw-medium">State *</label>
                                    <input
                                        type="text"
                                        className="common-input border-gray-100"
                                        placeholder="State"
                                        value={addrState}
                                        onChange={(e) => setAddrState(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-md-3">
                                    <label className="text-neutral-900 text-sm mb-4 fw-medium">Zip Code *</label>
                                    <input
                                        type="text"
                                        className="common-input border-gray-100"
                                        placeholder="Zip / Post Code"
                                        value={zipCode}
                                        onChange={(e) => setZipCode(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-sm-6">
                                    <label className="text-neutral-900 text-sm mb-4 fw-medium">Phone Number *</label>
                                    <input
                                        type="text"
                                        className="common-input border-gray-100"
                                        placeholder="Phone Number (e.g. 9876543210)"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-sm-6">
                                    <label className="text-neutral-900 text-sm mb-4 fw-medium">Email Address *</label>
                                    <input
                                        type="email"
                                        className="common-input border-gray-100"
                                        placeholder="Email Address"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-12 mt-20">
                                    <h6 className="text-md mb-12">Additional Information (Optional)</h6>
                                    <textarea
                                        className="common-input border-gray-100 py-12"
                                        rows="3"
                                        placeholder="Notes about your order, e.g. special delivery instructions."
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                    />
                                </div>
                            </div>
                            <button type="submit" style={{ display: 'none' }} id="hiddenCheckoutBtn" />
                        </form>
                    </div>

                    {/* Order Side Card */}
                    <div className="col-xl-3 col-lg-4">
                        <div className="checkout-sidebar bg-white p-24 border border-gray-100 rounded-8 shadow-sm">
                            <div className="bg-light rounded-8 p-16 text-center mb-24">
                                <span className="text-gray-900 text-lg fw-bold">
                                    Your Order
                                </span>
                            </div>
                            <div className="order-items-list mb-24">
                                {cartItems.map((item) => (
                                    <div className="flex-between gap-16 mb-16 pb-16 border-bottom border-gray-50" key={item.product.id}>
                                        <div className="flex-align gap-12">
                                            <span className="text-gray-900 text-sm font-heading-two text-line-2 w-120">
                                                {item.product.name}
                                            </span>
                                            <span className="text-gray-500 text-xs">
                                                x{item.quantity}
                                            </span>
                                        </div>
                                        <span className="text-gray-900 fw-semibold text-sm">
                                            ${(item.product.price.amount * item.quantity).toFixed(2)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            
                            <div className="border-top pt-20">
                                <div className="mb-12 flex-between text-sm">
                                    <span className="text-gray-600">Subtotal</span>
                                    <span className="text-gray-900 fw-semibold">${subtotal.toFixed(2)}</span>
                                </div>
                                {discount > 0 && (
                                    <div className="mb-12 flex-between text-sm text-success-600">
                                        <span>Promo Discount</span>
                                        <span className="fw-semibold">-${discount.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="mb-16 flex-between text-sm">
                                    <span className="text-gray-600">Shipping</span>
                                    <span className="text-gray-900 fw-semibold">
                                        {shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}
                                    </span>
                                </div>
                                <div className="mb-24 pt-16 border-top flex-between">
                                    <span className="text-gray-900 text-lg fw-bold">Total</span>
                                    <span className="text-gray-900 text-lg fw-bold">${total.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="payment-options mt-24">
                                <div className="form-check common-check common-radio py-12 mb-4 border rounded-8 px-16">
                                    <input
                                        className="form-check-input"
                                        type="radio"
                                        name="payment"
                                        id="card"
                                        checked={selectedPayment === 'card'}
                                        onChange={() => setSelectedPayment('card')}
                                    />
                                    <label className="form-check-label fw-semibold text-neutral-800 cursor-pointer" htmlFor="card">
                                        Credit/Debit Card (Mock Stripe)
                                    </label>
                                </div>
                                <div className="form-check common-check common-radio py-12 mb-0 border rounded-8 px-16">
                                    <input
                                        className="form-check-input"
                                        type="radio"
                                        name="payment"
                                        id="cod"
                                        checked={selectedPayment === 'cod'}
                                        onChange={() => setSelectedPayment('cod')}
                                    />
                                    <label className="form-check-label fw-semibold text-neutral-800 cursor-pointer" htmlFor="cod">
                                        Cash on Delivery (COD)
                                    </label>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="btn btn-main mt-32 py-18 w-100 rounded-8 fw-bold"
                                onClick={() => document.getElementById("hiddenCheckoutBtn").click()}
                            >
                                Place Order
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* MOCK STRIPE PAYMENT POPUP OVERLAY */}
            {showPaymentModal && (
                <div className="modal-backdrop bg-neutral-900 bg-opacity-50 position-fixed top-0 start-0 w-100 h-100 flex-center" style={{ zIndex: 1050 }}>
                    <div className="bg-white rounded-16 p-32 w-100 shadow-lg" style={{ maxWidth: "480px" }}>
                        <div className="flex-between pb-16 border-bottom mb-24">
                            <h6 className="text-xl mb-0 flex-align gap-8">
                                <i className="ph ph-credit-card text-main-600"></i> Secure Checkout
                            </h6>
                            <button 
                                type="button" 
                                className="btn-close border-0 bg-transparent"
                                onClick={() => setShowPaymentModal(false)}
                            >
                                <i className="ph ph-x text-xl"></i>
                            </button>
                        </div>

                        {paymentError && <div className="alert alert-danger text-sm py-8 px-12 mb-16">{paymentError}</div>}

                        <form onSubmit={handleMockPaymentSubmit}>
                            <div className="mb-16">
                                <label className="text-neutral-800 text-sm mb-4 fw-medium">Cardholder Name</label>
                                <input
                                    type="text"
                                    className="common-input"
                                    placeholder="John Doe"
                                    value={cardName}
                                    onChange={(e) => setCardName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="mb-16">
                                <label className="text-neutral-800 text-sm mb-4 fw-medium">Card Number</label>
                                <input
                                    type="text"
                                    className="common-input"
                                    placeholder="4242 4242 4242 4242"
                                    maxLength="19"
                                    value={cardNumber}
                                    onChange={(e) => setCardNumber(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="row gy-16 mb-24">
                                <div className="col-6">
                                    <label className="text-neutral-800 text-sm mb-4 fw-medium">Expiration</label>
                                    <input
                                        type="text"
                                        className="common-input"
                                        placeholder="MM/YY"
                                        maxLength="5"
                                        value={cardExpiry}
                                        onChange={(e) => setCardExpiry(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="col-6">
                                    <label className="text-neutral-800 text-sm mb-4 fw-medium">CVV</label>
                                    <input
                                        type="text"
                                        className="common-input"
                                        placeholder="123"
                                        maxLength="3"
                                        value={cardCvv}
                                        onChange={(e) => setCardCvv(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-main py-15 w-100 rounded-8 fw-semibold flex-center gap-12"
                                disabled={paymentProcessing}
                            >
                                {paymentProcessing ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                        Processing...
                                    </>
                                ) : (
                                    `Pay $${total.toFixed(2)}`
                                )}
                            </button>
                            <p className="text-center text-xs text-gray-400 mt-16 flex-center gap-6">
                                <i className="ph ph-lock-key"></i> Powered by Stripe Sandbox Mock
                            </p>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
};

export default Checkout;