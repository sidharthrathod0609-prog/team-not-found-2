import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const CartSection = () => {
    const { 
        cartItems, 
        subtotal, 
        discount, 
        shipping, 
        total, 
        coupon, 
        couponError, 
        updateQuantity, 
        removeFromCart, 
        applyCoupon, 
        removeCoupon 
    } = useCart();

    const [couponCode, setCouponCode] = useState('');

    const handleApplyCoupon = (e) => {
        e.preventDefault();
        applyCoupon(couponCode);
    };

    if (cartItems.length === 0) {
        return (
            <section className="cart py-80">
                <div className="container container-lg text-center">
                    <div className="py-48 border border-gray-100 rounded-8 bg-white shadow-sm">
                        <i className="ph ph-shopping-cart text-5xl text-gray-300 mb-16"></i>
                        <h5 className="mb-8">Your cart is currently empty.</h5>
                        <p className="text-gray-500 mb-24">Add some items from our catalog to get started!</p>
                        <Link to="/shop" className="btn btn-main py-15 px-32 rounded-8">
                            Go To Catalog
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section className="cart py-80">
            <div className="container container-lg">
                <div className="row gy-4">
                    <div className="col-xl-9 col-lg-8">
                        <div className="cart-table border border-gray-100 rounded-8 px-40 py-48 bg-white shadow-sm">
                            <div className="overflow-x-auto scroll-sm scroll-sm-horizontal">
                                <table className="table style-three">
                                    <thead>
                                        <tr>
                                            <th className="h6 mb-0 text-lg fw-bold">Delete</th>
                                            <th className="h6 mb-0 text-lg fw-bold">Product Name</th>
                                            <th className="h6 mb-0 text-lg fw-bold">Price</th>
                                            <th className="h6 mb-0 text-lg fw-bold">Quantity</th>
                                            <th className="h6 mb-0 text-lg fw-bold">Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cartItems.map((item) => {
                                            const product = item.product;
                                            if (!product) return null;
                                            const itemSubtotal = product.price.amount * item.quantity;
                                            return (
                                                <tr key={product.id}>
                                                    <td>
                                                        <button
                                                            type="button"
                                                            className="remove-tr-btn flex-align gap-12 hover-text-danger-600 border-0 bg-transparent"
                                                            onClick={() => removeFromCart(product.id)}
                                                        >
                                                            <i className="ph ph-x-circle text-2xl d-flex" />
                                                            Remove
                                                        </button>
                                                    </td>
                                                    <td>
                                                        <div className="table-product d-flex align-items-center gap-24">
                                                            <Link
                                                                to={`/product-details?id=${product.id}`}
                                                                className="table-product__thumb border border-gray-100 rounded-8 flex-center overflow-hidden"
                                                                style={{ width: "80px", height: "80px" }}
                                                            >
                                                                <img
                                                                    src={product.image || "assets/images/thumbs/product-two-img1.png"}
                                                                    alt={product.name}
                                                                    className="w-100 h-100 object-fit-cover"
                                                                />
                                                            </Link>
                                                            <div className="table-product__content text-start">
                                                                <h6 className="title text-lg fw-semibold mb-8">
                                                                    <Link
                                                                        to={`/product-details?id=${product.id}`}
                                                                        className="link text-line-2"
                                                                    >
                                                                        {product.name}
                                                                    </Link>
                                                                </h6>
                                                                <div className="flex-align gap-16 mb-8">
                                                                    <div className="flex-align gap-6">
                                                                        <span className="text-md fw-medium text-warning-600 d-flex">
                                                                            <i className="ph-fill ph-star" />
                                                                        </span>
                                                                        <span className="text-md fw-semibold text-gray-900">
                                                                            {product.rating}
                                                                        </span>
                                                                    </div>
                                                                    <span className="text-sm fw-medium text-gray-200">
                                                                        |
                                                                    </span>
                                                                    <span className="text-neutral-600 text-sm">
                                                                        {product.reviewCount} Reviews
                                                                    </span>
                                                                </div>
                                                                <span className="badge bg-light text-neutral-800 text-xs py-6 px-10 border">
                                                                    {product.brand}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className="text-lg h6 mb-0 fw-semibold">${product.price.amount.toFixed(2)}</span>
                                                    </td>
                                                    <td>
                                                        <div className="d-flex rounded-4 overflow-hidden border border-gray-100" style={{ width: "144px" }}>
                                                            <button
                                                                type="button"
                                                                onClick={() => updateQuantity(product.id, item.quantity - 1)}
                                                                className="quantity__minus flex-shrink-0 h-48 w-48 text-neutral-600 flex-center hover-bg-main-600 hover-text-white border-0 bg-transparent"
                                                            >
                                                                <i className="ph ph-minus" />
                                                            </button>
                                                            <input
                                                                type="number"
                                                                className="quantity__input flex-grow-1 border-0 text-center w-32 px-4 text-neutral-900 fw-bold"
                                                                value={item.quantity}
                                                                readOnly
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => updateQuantity(product.id, item.quantity + 1)}
                                                                className="quantity__plus flex-shrink-0 h-48 w-48 text-neutral-600 flex-center hover-bg-main-600 hover-text-white border-0 bg-transparent"
                                                            >
                                                                <i className="ph ph-plus" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                    <td>
                                                        <span className="text-lg h6 mb-0 fw-semibold">${itemSubtotal.toFixed(2)}</span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            <form onSubmit={handleApplyCoupon} className="flex-between flex-wrap gap-16 mt-32 border-top pt-32">
                                <div className="d-flex gap-16 align-items-center flex-wrap flex-grow-1">
                                    <input
                                        type="text"
                                        className="common-input"
                                        placeholder="Coupon Code (e.g. VALKEY20)"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value)}
                                        style={{ maxWidth: "260px" }}
                                    />
                                    <button
                                        type="submit"
                                        className="btn btn-main py-18 px-32 rounded-8"
                                    >
                                        Apply Coupon
                                    </button>
                                </div>
                                {coupon && (
                                    <div className="flex-align gap-12 bg-success-50 text-success-600 border border-success-200 px-16 py-8 rounded-8">
                                        <span className="fw-semibold text-sm">Active Promo: {coupon.code} ({coupon.percentage}% Off)</span>
                                        <button 
                                            type="button" 
                                            className="btn text-danger p-0 border-0 bg-transparent"
                                            onClick={removeCoupon}
                                        >
                                            <i className="ph ph-trash text-lg d-flex" />
                                        </button>
                                    </div>
                                )}
                            </form>
                            {couponError && <p className="text-danger text-sm mt-8">{couponError}</p>}
                        </div>
                    </div>

                    <div className="col-xl-3 col-lg-4">
                        <div className="cart-sidebar border border-gray-100 rounded-8 px-24 py-40 bg-white shadow-sm">
                            <h6 className="text-xl mb-32">Cart Totals</h6>
                            <div className="bg-color-three rounded-8 p-24">
                                <div className="mb-20 flex-between gap-8">
                                    <span className="text-gray-900 font-heading-two text-sm">Subtotal</span>
                                    <span className="text-gray-900 fw-semibold">${subtotal.toFixed(2)}</span>
                                </div>
                                {discount > 0 && (
                                    <div className="mb-20 flex-between gap-8 text-success-600">
                                        <span className="font-heading-two text-sm text-success-600">Promo Discount</span>
                                        <span className="fw-semibold">-${discount.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="mb-0 flex-between gap-8">
                                    <span className="text-gray-900 font-heading-two text-sm">
                                        Estimated Shipping
                                    </span>
                                    <span className="text-gray-900 fw-semibold">
                                        {shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}
                                    </span>
                                </div>
                            </div>
                            <div className="bg-color-three rounded-8 p-24 mt-24">
                                <div className="flex-between gap-8">
                                    <span className="text-gray-900 text-xl fw-bold">Total</span>
                                    <span className="text-gray-900 text-xl fw-bold">${total.toFixed(2)}</span>
                                </div>
                            </div>
                            <Link
                                to="/checkout"
                                className="btn btn-main mt-40 py-18 w-100 rounded-8 text-center"
                            >
                                Proceed to checkout
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CartSection;