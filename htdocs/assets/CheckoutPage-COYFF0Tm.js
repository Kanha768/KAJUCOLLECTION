import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { A as LogIn, Q as BadgePercent, U as CircleCheck, c as Truck, h as ShieldCheck, l as Trash2, m as ShoppingCart, nt as require_react, o as UserPlus, tt as ArrowLeft, u as Tag, w as Minus, x as Plus } from "./vendor-icons-BeS8vq9l.js";
import { _ as serverTimestamp, m as doc, u as setDoc } from "./vendor-firebase-wVcr13_P.js";
import { C as generateKajuOrderId, D as getOrderLabelNumber, E as getOrderInvoiceNumber, P as isProductOutOfStock, V as sanitizePlainText, d as auth, m as handleFirestoreError, p as db, u as OperationType, v as ResilientImage, x as formatINR } from "./index-BX9N8YqM.js";
import { t as require_jsx_runtime } from "./vendor-react-reGBmzPS.js";
// src/components/CheckoutPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function CheckoutPage({ user, items, products = [], coupons, onUpdateQuantity, onRemoveItem, onClearBag, onBackToStore, onViewOrders, onRequestAuth }) {
	const [couponInput, setCouponInput] = (0, import_react.useState)("");
	const [appliedCoupon, setAppliedCoupon] = (0, import_react.useState)(null);
	const [couponMessage, setCouponMessage] = (0, import_react.useState)(null);
	const [customerName, setCustomerName] = (0, import_react.useState)(() => user?.displayName?.trim() || "");
	const [phoneNumber, setPhoneNumber] = (0, import_react.useState)("");
	const [whatsappNumber, setWhatsappNumber] = (0, import_react.useState)("");
	const [houseStreet, setHouseStreet] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	const [stateName, setStateName] = (0, import_react.useState)("");
	const [pinCode, setPinCode] = (0, import_react.useState)("");
	const [paymentMode, setPaymentMode] = (0, import_react.useState)("Cash on Delivery");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [orderError, setOrderError] = (0, import_react.useState)(null);
	const [placedOrder, setPlacedOrder] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!user) {
			setPlacedOrder(null);
			return;
		}
		setOrderError(null);
		if (user.displayName && !customerName) setCustomerName(user.displayName.trim());
	}, [user, customerName]);
	const subtotal = (0, import_react.useMemo)(() => items.reduce((sum, item) => sum + item.product.offerPrice * item.quantity, 0), [items]);
	const mrpDiscountSavings = (0, import_react.useMemo)(() => items.reduce((sum, item) => {
		return sum + Math.max(0, item.product.originalPrice - item.product.offerPrice) * item.quantity;
	}, 0), [items]);
	const isCouponPaymentCompatible = (coupon, mode) => {
		const scope = coupon.applicablePaymentMode || "both";
		if (scope === "online_only") return mode === "Pay Online via UPI" || mode === "UPI";
		if (scope === "cod_only") return mode === "Cash on Delivery";
		return true;
	};
	const { discountAmount, eligibleSubtotal, paymentEligible } = (0, import_react.useMemo)(() => {
		if (!appliedCoupon || items.length === 0) return {
			discountAmount: 0,
			eligibleSubtotal: 0,
			paymentEligible: true
		};
		if (!isCouponPaymentCompatible(appliedCoupon, paymentMode)) return {
			discountAmount: 0,
			eligibleSubtotal: 0,
			paymentEligible: false
		};
		const target = appliedCoupon.applicableCategory.trim().toLowerCase();
		const eligible = items.reduce((sum, item) => {
			const itemCat = item.product.category.trim().toLowerCase();
			if (target === "all" || itemCat === target) return sum + item.product.offerPrice * item.quantity;
			return sum;
		}, 0);
		return {
			discountAmount: Math.round(eligible * appliedCoupon.discountPercent / 100),
			eligibleSubtotal: eligible,
			paymentEligible: true
		};
	}, [
		appliedCoupon,
		items,
		paymentMode
	]);
	const totalAmount = Math.max(0, subtotal - discountAmount);
	const totalSavings = mrpDiscountSavings + discountAmount;
	const totalItemCount = items.reduce((s, i) => s + i.quantity, 0);
	const handleApplyCoupon = (e) => {
		e.preventDefault();
		const code = couponInput.trim().toUpperCase();
		if (!code) {
			setCouponMessage({
				type: "error",
				text: "Please enter a coupon code."
			});
			return;
		}
		const found = coupons.find((c) => c.code.trim().toUpperCase() === code);
		if (!found) {
			setAppliedCoupon(null);
			setCouponMessage({
				type: "error",
				text: `Coupon "${code}" is invalid or expired.`
			});
			return;
		}
		if (!isCouponPaymentCompatible(found, paymentMode)) {
			setAppliedCoupon(null);
			setCouponMessage({
				type: "error",
				text: found.applicablePaymentMode === "online_only" ? `Code ${found.code} is valid for Online Payment (UPI) orders only.` : `Code ${found.code} is valid for Cash on Delivery orders only.`
			});
			return;
		}
		const target = found.applicableCategory.trim().toLowerCase();
		if (items.reduce((sum, item) => {
			const itemCat = item.product.category.trim().toLowerCase();
			if (target === "all" || itemCat === target) return sum + item.product.offerPrice * item.quantity;
			return sum;
		}, 0) <= 0) {
			setAppliedCoupon(null);
			setCouponMessage({
				type: "error",
				text: `Code ${found.code} applies only to "${found.applicableCategory}" dresses.`
			});
			return;
		}
		const paymentScopeHint = found.applicablePaymentMode === "online_only" ? " (Online UPI only)" : found.applicablePaymentMode === "cod_only" ? " (Cash on Delivery only)" : "";
		setAppliedCoupon(found);
		setCouponMessage({
			type: "success",
			text: target === "all" ? `${found.code} applied — ${found.discountPercent}% off all dresses${paymentScopeHint}` : `${found.code} applied — ${found.discountPercent}% off ${found.applicableCategory}${paymentScopeHint}`
		});
	};
	const handleRemoveCoupon = () => {
		setAppliedCoupon(null);
		setCouponInput("");
		setCouponMessage(null);
	};
	const handlePlaceOrder = async (e) => {
		e.preventDefault();
		setOrderError(null);
		if (!user || !auth.currentUser || auth.currentUser.isAnonymous) {
			setOrderError("Please sign in or create an account to place your order.");
			onRequestAuth("login");
			return;
		}
		if (items.length === 0) {
			setOrderError("Your shopping cart is empty.");
			return;
		}
		if (products.length > 0) {
			const requestedQtyByProduct = /* @__PURE__ */ new Map();
			const requestedQtyByProductSize = /* @__PURE__ */ new Map();
			for (const item of items) {
				requestedQtyByProduct.set(item.product.id, (requestedQtyByProduct.get(item.product.id) || 0) + item.quantity);
				const sizeKey = `${item.product.id}_${item.size}`;
				requestedQtyByProductSize.set(sizeKey, (requestedQtyByProductSize.get(sizeKey) || 0) + item.quantity);
			}
			for (const item of items) {
				const liveProduct = products.find((p) => p.id === item.product.id);
				if (!liveProduct) {
					setOrderError(`"${item.product.title}" is no longer available in the catalog. Please remove it from your cart.`);
					return;
				}
				if (isProductOutOfStock(liveProduct)) {
					setOrderError(`"${liveProduct.title}" is currently out of stock. Please remove it from your cart to continue.`);
					return;
				}
				if (liveProduct.sizeQuantities && typeof liveProduct.sizeQuantities[item.size] === "number") {
					const sizeStock = Math.max(0, Math.floor(liveProduct.sizeQuantities[item.size]));
					const requestedForSize = requestedQtyByProductSize.get(`${liveProduct.id}_${item.size}`) || 0;
					if (sizeStock <= 0) {
						setOrderError(`Size ${item.size} of "${liveProduct.title}" is currently out of stock. Please remove it or pick another size.`);
						return;
					}
					if (requestedForSize > sizeStock) {
						setOrderError(`Only ${sizeStock} unit(s) left in size ${item.size} for "${liveProduct.title}". Please adjust your cart quantity.`);
						return;
					}
				} else {
					const totalRequested = requestedQtyByProduct.get(liveProduct.id) || 0;
					if (typeof liveProduct.stockQuantity === "number" && totalRequested > liveProduct.stockQuantity) {
						setOrderError(`Only ${liveProduct.stockQuantity} unit(s) left in stock for "${liveProduct.title}". Please adjust your cart quantity.`);
						return;
					}
				}
			}
		}
		const cleanName = sanitizePlainText(customerName, 120);
		const digitsOnlyPhone = phoneNumber.replace(/\D/g, "").slice(-10);
		const digitsOnlyWhatsapp = whatsappNumber.replace(/\D/g, "").slice(-10);
		const cleanHouse = sanitizePlainText(houseStreet, 240);
		const cleanCity = sanitizePlainText(city, 80);
		const cleanState = sanitizePlainText(stateName, 80);
		const cleanPin = pinCode.replace(/\D/g, "");
		if (!cleanName || cleanName.length < 2) {
			setOrderError("Please enter your full name.");
			return;
		}
		if (!/^[0-9]{10}$/.test(digitsOnlyPhone)) {
			setOrderError("Please enter a valid 10-digit Phone Number.");
			return;
		}
		if (paymentMode === "Pay Online via UPI" && !/^[0-9]{10}$/.test(digitsOnlyWhatsapp)) {
			setOrderError("Both Phone Number and 10-digit WhatsApp Number are required for Pay Online via UPI.");
			return;
		}
		if (paymentMode === "Cash on Delivery" && whatsappNumber.trim().length > 0 && !/^[0-9]{10}$/.test(digitsOnlyWhatsapp)) {
			setOrderError("Please enter a valid 10-digit WhatsApp Number or leave it blank for Cash on Delivery.");
			return;
		}
		if (!cleanHouse || !cleanCity || !cleanState) {
			setOrderError("Please enter your House/Street, City, and State.");
			return;
		}
		if (!/^[0-9]{6}$/.test(cleanPin)) {
			setOrderError("Please enter a valid 6-digit PIN code.");
			return;
		}
		const combinedAddress = `${cleanHouse}, ${cleanCity}, ${cleanState}`;
		const orderItems = items.map((item) => {
			const liveProduct = products.find((p) => p.id === item.product.id) ?? item.product;
			const safeQty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
			const safeUnitPrice = Math.max(1, Math.round(Number(liveProduct.offerPrice) || 0));
			return {
				productId: liveProduct.id,
				title: sanitizePlainText(liveProduct.title, 160),
				category: sanitizePlainText(liveProduct.category, 80),
				size: item.size,
				quantity: safeQty,
				unitPrice: safeUnitPrice,
				imageUrl: liveProduct.imageUrl
			};
		});
		const authoritativeSubtotal = Math.round(orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
		const verifiedCoupon = appliedCoupon ? coupons.find((c) => c.id === appliedCoupon.id && c.code.trim().toUpperCase() === appliedCoupon.code.trim().toUpperCase()) ?? null : null;
		let authoritativeDiscount = 0;
		if (verifiedCoupon && isCouponPaymentCompatible(verifiedCoupon, paymentMode)) {
			const targetCat = verifiedCoupon.applicableCategory.trim().toLowerCase();
			const eligibleSum = orderItems.reduce((sum, item) => {
				if (targetCat === "all" || item.category.trim().toLowerCase() === targetCat) return sum + item.unitPrice * item.quantity;
				return sum;
			}, 0);
			const boundedPercent = Math.min(95, Math.max(0, Math.round(Number(verifiedCoupon.discountPercent) || 0)));
			authoritativeDiscount = Math.min(authoritativeSubtotal, Math.round(eligibleSum * boundedPercent / 100));
		}
		const authoritativeTotal = Math.max(0, authoritativeSubtotal - authoritativeDiscount);
		const itemCount = orderItems.reduce((sum, i) => sum + i.quantity, 0);
		const currentUid = auth.currentUser.uid;
		const currentEmail = auth.currentUser.email?.toLowerCase() || null;
		setSubmitting(true);
		try {
			const customOrderId = generateKajuOrderId();
			const nowMs = Date.now();
			const orderPayload = {
				userId: currentUid,
				userEmail: currentEmail,
				customerName: cleanName.slice(0, 120),
				phoneNumber: digitsOnlyPhone,
				whatsappNumber: digitsOnlyWhatsapp || digitsOnlyPhone,
				address: combinedAddress.slice(0, 500),
				houseStreet: cleanHouse.slice(0, 240),
				city: cleanCity.slice(0, 80),
				state: cleanState.slice(0, 80),
				pinCode: cleanPin,
				paymentMode,
				items: orderItems,
				subtotal: authoritativeSubtotal,
				discountAmount: authoritativeDiscount,
				couponCode: verifiedCoupon && authoritativeDiscount > 0 ? verifiedCoupon.code : null,
				totalAmount: authoritativeTotal,
				status: "Pending",
				labelNumber: getOrderLabelNumber(customOrderId),
				invoiceNumber: getOrderInvoiceNumber(customOrderId),
				lastUpdatedAt: nowMs,
				deliveryHistory: [{
					status: "Pending",
					message: "Order placed successfully.",
					timestamp: nowMs
				}],
				createdAt: serverTimestamp()
			};
			await setDoc(doc(db, "orders", customOrderId), orderPayload);
			try {
				const localKey = "kaju_collection_local_orders_v1";
				const existingRaw = window.localStorage.getItem(localKey);
				const existing = existingRaw ? JSON.parse(existingRaw) : [];
				const localOrder = {
					id: customOrderId,
					...orderPayload,
					createdAt: nowMs
				};
				window.localStorage.setItem(localKey, JSON.stringify([localOrder, ...Array.isArray(existing) ? existing : []].slice(0, 50)));
				window.dispatchEvent(new Event("kaju-orders-updated"));
			} catch {}
			setPlacedOrder({
				orderId: customOrderId,
				customerName: cleanName,
				totalAmount: authoritativeTotal,
				totalSavings: mrpDiscountSavings + authoritativeDiscount,
				paymentMode,
				itemCount
			});
			onClearBag();
			setAppliedCoupon(null);
			setCouponInput("");
			setCouponMessage(null);
			setPhoneNumber("");
			setWhatsappNumber("");
			setHouseStreet("");
			setCity("");
			setStateName("");
			setPinCode("");
			window.scrollTo({
				top: 0,
				behavior: "smooth"
			});
		} catch (err) {
			try {
				handleFirestoreError(err, OperationType.CREATE, "orders");
			} catch (wrappedErr) {
				console.error(wrappedErr);
				setOrderError("Unable to submit your order right now. Please check Firestore permissions or try again.");
			}
		} finally {
			setSubmitting(false);
		}
	};
	if (placedOrder) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "max-w-lg mx-auto px-4 py-12",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 text-center space-y-5 shadow-xs",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-14 h-14 rounded-full bg-emerald-50 text-[#038D63] flex items-center justify-center mx-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-8 h-8" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold uppercase tracking-wider text-[#038D63]",
						children: placedOrder.paymentMode === "Pay Online via UPI" ? "Order Submitted — Awaiting UPI Payment" : "Order Confirmed"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "text-2xl font-extrabold text-gray-900 mt-1",
						children: ["Thank you, ", placedOrder.customerName]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-gray-600 mt-1.5",
						children: placedOrder.paymentMode === "Pay Online via UPI" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"A verified UPI payment link / QR will be shared on your WhatsApp number right away.",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-gray-900",
								children: "After payment, your order will be confirmed."
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							"Your order of",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold text-gray-900 tabular-nums",
								children: [
									placedOrder.itemCount,
									" ",
									placedOrder.itemCount === 1 ? "dress" : "dresses"
								]
							}),
							" ",
							"is being packed with Free Delivery."
						] })
					})
				] }),
				placedOrder.totalSavings > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#e8f8f2] text-[#038D63] rounded-lg px-3 py-2 text-xs font-bold tabular-nums",
					children: [
						"You saved ",
						formatINR(placedOrder.totalSavings),
						" on this order!"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-[#F8F8FA] border border-gray-200 rounded-xl p-4 text-left text-xs space-y-2.5 tabular-nums",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-gray-500",
								children: "Order Reference"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono font-bold text-gray-900",
								children: placedOrder.orderId
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-gray-500",
								children: "Payment Mode"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-semibold text-gray-900",
								children: placedOrder.paymentMode
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-between gap-2 pt-2 border-t border-gray-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold text-gray-900",
								children: "Total Payable"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-bold text-[#9f2089]",
								children: formatINR(placedOrder.totalAmount)
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onViewOrders,
						className: "w-full py-2.5 px-4 min-h-[44px] text-sm font-semibold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] rounded-md transition-colors cursor-pointer",
						children: "View My Orders"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onBackToStore,
						className: "w-full py-2.5 px-4 min-h-[44px] text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer",
						children: "Continue Shopping"
					})]
				})
			]
		})
	});
	if (items.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "max-w-lg mx-auto px-4 py-14",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white border border-gray-200 rounded-2xl p-8 sm:p-10 text-center space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, {
					className: "w-12 h-12 text-gray-300 mx-auto",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-bold text-gray-900",
					children: "Your cart is empty"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-gray-500",
					children: "Choose your dress size and add items to your cart to proceed to checkout."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onBackToStore,
					className: "px-6 py-2.5 min-h-[44px] text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer",
					children: "Browse Dresses"
				})
			]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Checkout",
		className: "max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onBackToStore,
					className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
						className: "w-4 h-4",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Shop" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "text-xl sm:text-2xl font-extrabold text-gray-900",
					children: [
						"Checkout (",
						totalItemCount,
						" ",
						totalItemCount === 1 ? "item" : "items",
						")"
					]
				}) })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 text-xs text-[#038D63] font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
					className: "w-4 h-4 shrink-0",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "100% Safe & Verified Checkout" })]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				id: "checkout-page-form",
				onSubmit: handlePlaceOrder,
				className: "lg:col-span-7 bg-white border border-gray-200 rounded-xl p-5 sm:p-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold text-gray-900",
							children: "Delivery Address & Payment"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-gray-500",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-red-600 font-bold",
								children: "*"
							}), " Required fields"]
						})]
					}),
					!user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#fdf2fa] border border-[#f2c6ea] rounded-xl p-4 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-bold text-[#9f2089]",
							children: "Sign In or Create an Account to Order"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-gray-700 mt-0.5",
							children: "You can add dresses to your cart anytime, and sign in or sign up when you're ready to place your order."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onRequestAuth("login"),
								className: "inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign In" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onRequestAuth("signup"),
								className: "inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-bold text-[#9f2089] bg-white border border-[#9f2089] hover:bg-[#fdf2fa] rounded-md transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign Up / Create Account" })]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						htmlFor: "checkout-cust-name",
						className: "block text-xs font-semibold text-gray-700 mb-1",
						children: ["Full Name ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-red-600",
							children: "*"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "checkout-cust-name",
						type: "text",
						required: true,
						value: customerName,
						onChange: (e) => setCustomerName(e.target.value),
						placeholder: "Priya Verma",
						className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: "checkout-cust-phone",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: ["Phone Number ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-red-600",
								children: "*"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "checkout-cust-phone",
							type: "tel",
							inputMode: "numeric",
							required: true,
							value: phoneNumber,
							onChange: (e) => setPhoneNumber(e.target.value),
							placeholder: "10-digit mobile number",
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: "checkout-cust-whatsapp",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: [
								"WhatsApp Mobile Number",
								" ",
								paymentMode === "Pay Online via UPI" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-red-600",
										children: "*"
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#9f2089]",
										children: "(Required for UPI)"
									})
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-gray-400 font-normal",
									children: "(Optional)"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "checkout-cust-whatsapp",
							type: "tel",
							inputMode: "numeric",
							required: paymentMode === "Pay Online via UPI",
							value: whatsappNumber,
							onChange: (e) => setWhatsappNumber(e.target.value),
							placeholder: "10-digit WhatsApp number",
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						htmlFor: "checkout-cust-house",
						className: "block text-xs font-semibold text-gray-700 mb-1",
						children: ["House No. / Building / Street ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-red-600",
							children: "*"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "checkout-cust-house",
						type: "text",
						required: true,
						value: houseStreet,
						onChange: (e) => setHouseStreet(e.target.value),
						placeholder: "Flat 402, Lotus Residency, MG Road",
						className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								htmlFor: "checkout-cust-city",
								className: "block text-xs font-semibold text-gray-700 mb-1",
								children: ["City ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-red-600",
									children: "*"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "checkout-cust-city",
								type: "text",
								required: true,
								value: city,
								onChange: (e) => setCity(e.target.value),
								placeholder: "Jaipur",
								className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								htmlFor: "checkout-cust-state",
								className: "block text-xs font-semibold text-gray-700 mb-1",
								children: ["State ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-red-600",
									children: "*"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "checkout-cust-state",
								type: "text",
								required: true,
								value: stateName,
								onChange: (e) => setStateName(e.target.value),
								placeholder: "Rajasthan",
								className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								htmlFor: "checkout-cust-pin",
								className: "block text-xs font-semibold text-gray-700 mb-1",
								children: ["PIN Code ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-red-600",
									children: "*"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "checkout-cust-pin",
								type: "text",
								inputMode: "numeric",
								maxLength: 6,
								required: true,
								value: pinCode,
								onChange: (e) => setPinCode(e.target.value.replace(/\D/g, "").slice(0, 6)),
								placeholder: "302001",
								className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
							})] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs font-semibold text-gray-700 mb-1.5",
							children: "Payment Method"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-3",
							children: ["Cash on Delivery", "Pay Online via UPI"].map((mode) => {
								const active = paymentMode === mode;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setPaymentMode(mode),
									"aria-pressed": active,
									className: `px-3.5 py-3 min-h-[44px] text-xs sm:text-sm font-semibold rounded-md border transition-colors cursor-pointer ${active ? "bg-[#fdf2fa] text-[#9f2089] border-[#9f2089]" : "bg-gray-50 text-gray-800 border-gray-300 hover:bg-gray-100"}`,
									children: mode
								}, mode);
							})
						}),
						paymentMode === "Pay Online via UPI" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium text-gray-700 bg-[#fdf2fa] border border-[#f2c6ea] rounded-md px-3 py-2 mt-2",
							children: "A verified UPI payment link / QR will be shared on your WhatsApp number right after placing the order. After payment, your order will be confirmed."
						})
					] }),
					orderError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2",
						children: orderError
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: submitting,
						onClick: (e) => {
							if (!user || !auth.currentUser) {
								e.preventDefault();
								setOrderError("Please sign in or create an account to place your order.");
								onRequestAuth("login");
							}
						},
						className: "w-full py-3.5 px-4 min-h-[48px] text-sm sm:text-base font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] focus-visible:ring-offset-2",
						children: submitting ? "Placing Order..." : !user ? `Sign In / Sign Up to Order · ${formatINR(totalAmount)}` : `Place Order · ${formatINR(totalAmount)}`
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-5 space-y-4",
				children: [
					totalSavings > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#e8f8f2] border border-[#b7ebd8] text-[#038D63] rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs sm:text-sm font-bold tabular-nums",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgePercent, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"You saved ",
							formatINR(totalSavings),
							" on this order!"
						] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-gray-200 rounded-xl p-4 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-sm font-bold text-gray-900",
							children: [
								"Order Summary (",
								totalItemCount,
								")"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-gray-200",
							children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-3 first:pt-0 last:pb-0 flex gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-16 h-20 rounded-lg overflow-hidden bg-[#F5F5F7] shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
										src: item.product.imageUrl,
										alt: item.product.title,
										fallbackLabel: item.product.title,
										className: "w-full h-full object-cover object-top"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0 flex flex-col justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2",
												children: item.product.title
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-xs text-gray-500 mt-0.5",
												children: [
													"Size:",
													" ",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-semibold text-gray-800",
														children: item.size
													}),
													" ",
													"· Free Delivery"
												]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onRemoveItem(item.key),
											"aria-label": `Remove ${item.product.title}`,
											className: "p-1 text-gray-400 hover:text-red-600 cursor-pointer shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 mt-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "inline-flex items-center border border-gray-300 rounded-md bg-white",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => onUpdateQuantity(item.key, -1),
													"aria-label": "Decrease quantity",
													className: "w-7 h-7 flex items-center justify-center text-gray-800 hover:bg-gray-100 rounded-l-md cursor-pointer",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3 h-3" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "w-7 text-center text-xs font-bold tabular-nums",
													children: item.quantity
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => onUpdateQuantity(item.key, 1),
													"aria-label": "Increase quantity",
													className: "w-7 h-7 flex items-center justify-center text-gray-800 hover:bg-gray-100 rounded-r-md cursor-pointer",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3 h-3" })
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-right tabular-nums",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-bold text-gray-900",
												children: formatINR(item.product.offerPrice * item.quantity)
											}), item.product.originalPrice > item.product.offerPrice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-[11px] text-gray-400 line-through",
												children: formatINR(item.product.originalPrice * item.quantity)
											})]
										})]
									})]
								})]
							}, item.key))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-gray-200 rounded-xl p-4 space-y-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								htmlFor: "checkout-coupon-code",
								className: "flex items-center gap-1.5 text-xs font-bold text-gray-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
									className: "w-3.5 h-3.5 text-[#9f2089]",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Apply Category Coupon" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: handleApplyCoupon,
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "checkout-coupon-code",
									type: "text",
									value: couponInput,
									onChange: (e) => setCouponInput(e.target.value.toUpperCase()),
									placeholder: "Enter coupon code",
									className: "flex-1 min-w-0 px-3 py-2 text-sm uppercase bg-gray-50 border border-gray-300 rounded-md text-gray-900 placeholder:normal-case focus:outline-none focus:bg-white focus:border-[#9f2089]"
								}), appliedCoupon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleRemoveCoupon,
									className: "px-3.5 py-2 text-xs font-semibold text-gray-800 border border-gray-300 hover:bg-gray-100 rounded-md whitespace-nowrap cursor-pointer",
									children: "Remove"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "px-4 py-2 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md whitespace-nowrap cursor-pointer",
									children: "Apply"
								})]
							}),
							couponMessage && (paymentEligible || couponMessage.type === "error") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: `text-xs font-semibold ${couponMessage.type === "success" ? "text-[#038D63]" : "text-red-600"}`,
								children: couponMessage.text
							}),
							appliedCoupon && !paymentEligible && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold text-red-600",
								children: [
									"Code ",
									appliedCoupon.code,
									" is valid for",
									" ",
									appliedCoupon.applicablePaymentMode === "online_only" ? "Online Payment (UPI)" : "Cash on Delivery",
									" ",
									"orders only. Switch payment method to apply this discount."
								]
							}),
							appliedCoupon && paymentEligible && eligibleSubtotal === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-amber-700",
								children: [
									"None of the dresses in your cart match “",
									appliedCoupon.applicableCategory,
									"”."
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-gray-200 rounded-xl p-4 space-y-2 text-sm tabular-nums",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-bold uppercase tracking-wider text-gray-500 mb-1",
								children: "Price Details"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-gray-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total Product Price" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(subtotal + mrpDiscountSavings) })]
							}),
							mrpDiscountSavings > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-[#038D63] font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total Discounts" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["-", formatINR(mrpDiscountSavings)] })]
							}),
							discountAmount > 0 && appliedCoupon && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between text-[#038D63] font-medium",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Coupon (",
									appliedCoupon.code,
									" · ",
									appliedCoupon.discountPercent,
									"%)"
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["-", formatINR(discountAmount)] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between items-center text-gray-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "w-3.5 h-3.5 text-[#038D63]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delivery" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#038D63] font-bold",
									children: "Free Delivery"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between pt-2.5 border-t border-gray-200 text-base font-bold text-gray-900",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Order Total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(totalAmount) })]
							})
						]
					})
				]
			})]
		})]
	});
}
export { CheckoutPage };
