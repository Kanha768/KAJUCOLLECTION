import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { C as Package, H as CircleX, R as ExternalLink, U as CircleCheck, V as Clock, Y as Bell, c as Truck, f as Star, m as ShoppingCart, nt as require_react, z as Download } from "./vendor-icons-BeS8vq9l.js";
import { _ as serverTimestamp, a as limit, c as query, f as where, m as doc, o as onSnapshot, p as collection, u as setDoc } from "./vendor-firebase-wVcr13_P.js";
import { F as isSafeHttpUrl, S as formatOrderDisplayId, T as getCustomerDeliveryMessage, V as sanitizePlainText, g as isAdminUser, j as getUserDisplayName, p as db, v as ResilientImage, x as formatINR } from "./index-BX9N8YqM.js";
import { n as downloadTaxInvoicePdf } from "./pdfDocuments-CFUPtz9A.js";
import { t as require_jsx_runtime } from "./vendor-react-reGBmzPS.js";
// src/components/OrderHistoryList.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var LOCAL_ORDERS_KEY = "kaju_collection_local_orders_v1";
var LOCAL_REVIEWS_KEY = "kaju_collection_reviews_v1";
var RATING_META = {
	1: {
		label: "Poor",
		textClass: "text-red-700",
		badgeClass: "bg-red-700 text-white",
		starClass: "text-red-700 fill-red-700"
	},
	2: {
		label: "Fair",
		textClass: "text-red-400",
		badgeClass: "bg-red-400 text-white",
		starClass: "text-red-400 fill-red-400"
	},
	3: {
		label: "Good",
		textClass: "text-green-500",
		badgeClass: "bg-green-500 text-white",
		starClass: "text-green-500 fill-green-500"
	},
	4: {
		label: "Very Good",
		textClass: "text-green-700",
		badgeClass: "bg-green-700 text-white",
		starClass: "text-green-700 fill-green-700"
	},
	5: {
		label: "Excellent",
		textClass: "text-green-800",
		badgeClass: "bg-green-800 text-white",
		starClass: "text-green-800 fill-green-800"
	}
};
function getTimestampMillis(ts) {
	if (!ts) return 0;
	if (typeof ts === "number") return ts;
	if (typeof ts === "object") {
		const maybeTs = ts;
		if (typeof maybeTs.toMillis === "function") return maybeTs.toMillis();
		if (typeof maybeTs.seconds === "number") return maybeTs.seconds * 1e3;
	}
	return 0;
}
function formatOrderDate(ts) {
	const millis = getTimestampMillis(ts);
	if (!millis) return "Just now";
	return new Date(millis).toLocaleString("en-IN", {
		day: "numeric",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit"
	});
}
function isPermissionDeniedError(err) {
	if (!err || typeof err !== "object") return false;
	const code = err.code;
	const message = err.message;
	return code === "permission-denied" || typeof message === "string" && (message.includes("Missing or insufficient permissions") || message.includes("permission-denied"));
}
function OrderHistoryList({ user, compact = false, onRequestLogin, onStartShopping }) {
	const [cloudOrders, setCloudOrders] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(Boolean(user));
	const [permissionNotice, setPermissionNotice] = (0, import_react.useState)(null);
	const [localRefreshTick, setLocalRefreshTick] = (0, import_react.useState)(0);
	const [cloudReviews, setCloudReviews] = (0, import_react.useState)([]);
	const [editingRatingKey, setEditingRatingKey] = (0, import_react.useState)(null);
	const [draftRating, setDraftRating] = (0, import_react.useState)(0);
	const [draftComment, setDraftComment] = (0, import_react.useState)("");
	const [savingRatingKey, setSavingRatingKey] = (0, import_react.useState)(null);
	const [ratingFeedback, setRatingFeedback] = (0, import_react.useState)(null);
	const [notifPermission, setNotifPermission] = (0, import_react.useState)(() => typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported");
	(0, import_react.useEffect)(() => {
		const refresh = () => setLocalRefreshTick((t) => t + 1);
		window.addEventListener("kaju-orders-updated", refresh);
		window.addEventListener("kaju-reviews-updated", refresh);
		window.addEventListener("storage", refresh);
		const interval = window.setInterval(refresh, 3e4);
		return () => {
			window.removeEventListener("kaju-orders-updated", refresh);
			window.removeEventListener("kaju-reviews-updated", refresh);
			window.removeEventListener("storage", refresh);
			window.clearInterval(interval);
		};
	}, []);
	const handleEnableBrowserNotifications = async () => {
		if (typeof window === "undefined" || !("Notification" in window)) return;
		try {
			const result = await Notification.requestPermission();
			setNotifPermission(result);
		} catch {}
	};
	const localOrders = (0, import_react.useMemo)(() => {
		try {
			const raw = window.localStorage.getItem(LOCAL_ORDERS_KEY);
			if (!raw) return [];
			const parsed = JSON.parse(raw);
			return Array.isArray(parsed) ? parsed : [];
		} catch {
			return [];
		}
	}, [
		user?.uid,
		cloudOrders.length,
		localRefreshTick
	]);
	(0, import_react.useEffect)(() => {
		if (!user?.uid) {
			setCloudOrders([]);
			setLoading(false);
			setPermissionNotice(null);
			return;
		}
		setLoading(true);
		setPermissionNotice(null);
		const q = query(collection(db, "orders"), where("userId", "==", user.uid), limit(100));
		return onSnapshot(q, (snap) => {
			const list = snap.docs.map((docSnap) => {
				const data = docSnap.data();
				const paymentMode = data.paymentMode === "Pay Online via UPI" ? "Pay Online via UPI" : data.paymentMode === "UPI" ? "UPI" : "Cash on Delivery";
				return {
					id: docSnap.id,
					userId: data.userId ? String(data.userId) : null,
					userEmail: data.userEmail ? String(data.userEmail) : null,
					customerName: String(data.customerName || ""),
					phoneNumber: data.phoneNumber ? String(data.phoneNumber) : void 0,
					whatsappNumber: String(data.whatsappNumber || ""),
					address: String(data.address || ""),
					houseStreet: data.houseStreet ? String(data.houseStreet) : void 0,
					city: data.city ? String(data.city) : void 0,
					state: data.state ? String(data.state) : void 0,
					pinCode: String(data.pinCode || ""),
					paymentMode,
					items: Array.isArray(data.items) ? data.items : [],
					subtotal: Number(data.subtotal) || 0,
					discountAmount: Number(data.discountAmount) || 0,
					couponCode: data.couponCode ? String(data.couponCode) : null,
					totalAmount: Number(data.totalAmount) || 0,
					status: [
						"Pending",
						"Accepted",
						"Rejected",
						"Shipped",
						"Delivered"
					].includes(data.status) ? data.status : "Pending",
					trackingUrl: isSafeHttpUrl(data.trackingUrl) ? String(data.trackingUrl).trim() : void 0,
					labelNumber: data.labelNumber ? String(data.labelNumber) : void 0,
					invoiceNumber: data.invoiceNumber ? String(data.invoiceNumber) : void 0,
					lastUpdatedAt: typeof data.lastUpdatedAt === "number" ? data.lastUpdatedAt : void 0,
					deliveryHistory: Array.isArray(data.deliveryHistory) ? data.deliveryHistory : void 0,
					acceptedAt: data.acceptedAt,
					shippedAt: data.shippedAt,
					createdAt: data.createdAt
				};
			});
			setCloudOrders(list);
			setPermissionNotice(null);
			setLoading(false);
		}, (err) => {
			setCloudOrders([]);
			if (isPermissionDeniedError(err)) {
				console.warn("Order history cloud sync unavailable due to Firestore permissions; falling back to local device orders.");
				setPermissionNotice(isAdminUser(user) ? "Cloud order sync is restricted by Firestore rules. Showing orders placed on this device." : "Showing orders placed on this device.");
			} else {
				console.warn("Unable to load cloud order history:", err);
				setPermissionNotice("Unable to reach cloud order history right now. Showing orders placed on this device.");
			}
			setLoading(false);
		});
	}, [user]);
	(0, import_react.useEffect)(() => {
		if (!user?.uid) {
			setCloudReviews([]);
			return;
		}
		const q = query(collection(db, "reviews"), where("userId", "==", user.uid), limit(100));
		return onSnapshot(q, (snap) => {
			setCloudReviews(snap.docs.map((docSnap) => {
				const data = docSnap.data();
				return {
					id: docSnap.id,
					orderId: String(data.orderId || ""),
					productId: String(data.productId || ""),
					productTitle: String(data.productTitle || ""),
					userId: String(data.userId || ""),
					customerName: String(data.customerName || "Customer"),
					rating: Math.min(5, Math.max(1, Number(data.rating) || 5)),
					comment: data.comment ? String(data.comment) : void 0,
					createdAt: data.createdAt
				};
			}));
		}, () => {
			setCloudReviews([]);
		});
	}, [user?.uid]);
	const localReviews = (0, import_react.useMemo)(() => {
		try {
			const raw = window.localStorage.getItem(LOCAL_REVIEWS_KEY);
			if (!raw) return [];
			const parsed = JSON.parse(raw);
			return Array.isArray(parsed) ? parsed : [];
		} catch {
			return [];
		}
	}, [localRefreshTick, user?.uid]);
	const reviewsByItemKey = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const r of localReviews) if (!user?.uid || r.userId === user.uid) map.set(`${r.orderId}__${r.productId}`, r);
		for (const r of cloudReviews) map.set(`${r.orderId}__${r.productId}`, {
			...r,
			inCloud: true
		});
		return map;
	}, [
		cloudReviews,
		localReviews,
		user?.uid
	]);
	const handleOpenRatingEditor = (itemKey, initialStars) => {
		if (reviewsByItemKey.has(itemKey)) return;
		setEditingRatingKey(itemKey);
		setDraftRating(initialStars && initialStars >= 1 && initialStars <= 5 ? Math.round(initialStars) : 0);
		setDraftComment("");
		setRatingFeedback(null);
	};
	const handleSubmitRating = async (order, productId, productTitle) => {
		if (!user?.uid) return;
		const itemKey = `${order.id}__${productId}`;
		if (reviewsByItemKey.has(itemKey)) {
			setEditingRatingKey(null);
			setRatingFeedback({
				key: itemKey,
				type: "error",
				text: "Rating already submitted. Ratings cannot be edited once submitted."
			});
			return;
		}
		if (draftRating < 1 || draftRating > 5) {
			setRatingFeedback({
				key: itemKey,
				type: "error",
				text: "Please tap a star (1 to 5) before submitting your rating."
			});
			return;
		}
		const safeStars = Math.min(5, Math.max(1, Math.round(draftRating)));
		const safeComment = sanitizePlainText(draftComment, 600);
		const customerName = sanitizePlainText(order.customerName || getUserDisplayName(user), 120);
		const safeTitle = sanitizePlainText(productTitle, 160) || "Dress";
		const reviewId = `${order.id}__${productId}`.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 128);
		setSavingRatingKey(itemKey);
		setRatingFeedback(null);
		try {
			await setDoc(doc(db, "reviews", reviewId), {
				orderId: order.id,
				productId,
				productTitle: safeTitle,
				userId: user.uid,
				customerName,
				rating: safeStars,
				comment: safeComment,
				createdAt: serverTimestamp()
			});
		} catch (err) {
			console.warn("Cloud rating sync deferred to local storage:", err);
		}
		try {
			const nextReview = {
				id: reviewId,
				orderId: order.id,
				productId,
				productTitle: safeTitle,
				userId: user.uid,
				customerName,
				rating: safeStars,
				comment: safeComment || void 0,
				createdAt: Date.now()
			};
			const filtered = localReviews.filter((r) => !(r.orderId === order.id && r.productId === productId));
			window.localStorage.setItem(LOCAL_REVIEWS_KEY, JSON.stringify([nextReview, ...filtered].slice(0, 100)));
			window.dispatchEvent(new Event("kaju-reviews-updated"));
			setLocalRefreshTick((t) => t + 1);
			setEditingRatingKey(null);
			setRatingFeedback({
				key: itemKey,
				type: "success",
				text: `Thank you! Your ${safeStars}★ (${RATING_META[safeStars]?.label || "Rated"}) rating has been submitted.`
			});
		} catch {
			setRatingFeedback({
				key: itemKey,
				type: "error",
				text: "Could not save rating right now. Please try again."
			});
		} finally {
			setSavingRatingKey(null);
		}
	};
	const mergedOrders = (0, import_react.useMemo)(() => {
		if (!user) return [];
		const byId = /* @__PURE__ */ new Map();
		for (const order of cloudOrders) byId.set(order.id, order);
		for (const local of localOrders) if (!byId.has(local.id)) {
			const matchesUid = Boolean(local.userId && local.userId === user.uid);
			const matchesEmail = Boolean(user.email && local.userEmail && local.userEmail.toLowerCase() === user.email.toLowerCase());
			if (matchesUid || matchesEmail) byId.set(local.id, local);
		}
		return Array.from(byId.values()).sort((a, b) => getTimestampMillis(b.createdAt) - getTimestampMillis(a.createdAt));
	}, [
		cloudOrders,
		localOrders,
		user
	]);
	const lifetimeStats = (0, import_react.useMemo)(() => {
		return {
			totalOrders: mergedOrders.length,
			totalSpend: mergedOrders.reduce((s, o) => s + o.totalAmount, 0),
			deliveredCount: mergedOrders.filter((o) => o.status === "Delivered").length
		};
	}, [mergedOrders]);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "py-10 text-center text-sm text-gray-500",
		children: "Loading your lifetime order history..."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			!user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-[#fdf2fa] border border-[#f2c6ea] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs sm:text-sm font-bold text-[#9f2089]",
					children: "Sign in for Lifetime Cloud Order History"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-gray-600 mt-0.5",
					children: "Sign in with your email to view every order placed across all your devices with live delivery updates."
				})] }), onRequestLogin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onRequestLogin,
					className: "px-4 py-2 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md whitespace-nowrap shrink-0 cursor-pointer",
					children: "Sign In Now"
				})]
			}),
			user && notifPermission === "default" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white border border-gray-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 text-xs text-gray-700",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
						className: "w-4 h-4 text-[#9f2089] shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enable browser alerts to get instant delivery notifications when your order status updates." })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleEnableBrowserNotifications,
					className: "px-3 py-1.5 text-xs font-bold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] rounded-md cursor-pointer shrink-0",
					children: "Enable Alerts"
				})]
			}),
			permissionNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5",
				children: permissionNotice
			}),
			mergedOrders.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-3 gap-2.5 sm:gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-gray-200 rounded-xl p-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-medium text-gray-500",
							children: "Lifetime Orders"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base sm:text-xl font-extrabold text-gray-900 tabular-nums mt-0.5",
							children: lifetimeStats.totalOrders
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-gray-200 rounded-xl p-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-medium text-gray-500",
							children: "Total Spent"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base sm:text-xl font-extrabold text-[#9f2089] tabular-nums mt-0.5",
							children: formatINR(lifetimeStats.totalSpend)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-gray-200 rounded-xl p-3 text-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-medium text-gray-500",
							children: "Delivered"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-base sm:text-xl font-extrabold text-[#038D63] tabular-nums mt-0.5",
							children: lifetimeStats.deliveredCount
						})]
					})
				]
			}),
			mergedOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white border border-gray-200 rounded-xl p-8 text-center space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {
						className: "w-10 h-10 text-gray-300 mx-auto",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-base sm:text-lg font-bold text-gray-900",
						children: user ? "No orders placed yet" : "No orders to show"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs sm:text-sm text-gray-500 max-w-sm mx-auto",
						children: user ? "Orders you place while signed in are saved here for your lifetime." : "Sign in to your account to view your orders or start shopping."
					}),
					onStartShopping && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onStartShopping,
						className: "inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Browse Dresses" })]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: mergedOrders.map((order) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "bg-white border border-gray-200 rounded-xl p-4 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-gray-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-1.5 text-xs text-gray-500",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono font-bold text-gray-900",
										children: ["#", formatOrderDisplayId(order.id)]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatOrderDate(order.createdAt) })
								]
							}), !compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-gray-500 mt-0.5",
								children: [
									order.paymentMode,
									" · PIN ",
									order.pinCode
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full border ${order.status === "Delivered" || order.status === "Accepted" ? "bg-emerald-50 border-emerald-200 text-[#038D63]" : order.status === "Rejected" ? "bg-red-50 border-red-200 text-red-700" : order.status === "Shipped" ? "bg-gray-900 border-gray-900 text-white" : "bg-[#fdf2fa] border-[#f2c6ea] text-[#9f2089]"}`,
								children: [
									order.status === "Pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}),
									(order.status === "Accepted" || order.status === "Delivered") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}),
									order.status === "Rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}),
									order.status === "Shipped" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, {
										className: "w-3.5 h-3.5",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: order.status })
								]
							})]
						}),
						order.status === "Accepted" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-emerald-50 border border-emerald-200 text-[#038D63] rounded-lg px-3 py-2 text-xs font-semibold flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Accepted — Your order has been accepted and is being packed for dispatch." })]
						}),
						order.status === "Delivered" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-emerald-50 border border-emerald-200 text-[#038D63] rounded-lg px-3 py-2 text-xs font-semibold flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delivered — Your order is complete! Tap the stars below to rate your dress." })]
						}),
						order.status === "Rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-red-50 border border-red-200 text-red-700 rounded-lg px-3 py-2 text-xs font-semibold flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rejected — This order could not be fulfilled and was cancelled by the store." })]
						}),
						isSafeHttpUrl(order.trackingUrl) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#fdf2fa] border border-[#f2c6ea] rounded-lg px-3 py-2.5 flex flex-wrap items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 text-xs font-semibold text-gray-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, {
									className: "w-4 h-4 text-[#9f2089] shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Courier Tracking Link Available" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: order.trackingUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Track Courier" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
									className: "w-3.5 h-3.5",
									"aria-hidden": "true"
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-2.5",
							children: order.items.map((item, idx) => {
								const ratingKey = `${order.id}__${item.productId}`;
								const existingReview = reviewsByItemKey.get(ratingKey);
								const isEditingThis = editingRatingKey === ratingKey;
								const isSavingThis = savingRatingKey === ratingKey;
								const showDeliveredRating = order.status === "Delivered";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-3 text-xs sm:text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2.5 min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "w-10 h-12 rounded-md overflow-hidden bg-gray-100 shrink-0",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
													src: item.imageUrl,
													alt: item.title,
													className: "w-full h-full object-cover object-top"
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-semibold text-gray-900 truncate",
													children: item.title
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-[11px] text-gray-500 tabular-nums",
													children: [
														"Size ",
														item.size,
														" × ",
														item.quantity,
														" ·",
														" ",
														formatINR(item.unitPrice)
													]
												})]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold text-gray-900 tabular-nums shrink-0",
											children: formatINR(item.unitPrice * item.quantity)
										})]
									}), showDeliveredRating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `rounded-lg px-3 py-2.5 space-y-2 border ${existingReview ? "bg-[#F8F8FA] border-gray-200" : "bg-[#fdf2fa]/70 border-[#f2c6ea]"}`,
										children: [!isEditingThis || existingReview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex flex-wrap items-center justify-between gap-2",
											children: existingReview ? (() => {
												const meta = RATING_META[existingReview.rating] || RATING_META[5];
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "space-y-1 min-w-0 flex-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex flex-wrap items-center justify-between gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex flex-wrap items-center gap-2",
															children: [
																/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
																	className: `inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${meta.badgeClass}`,
																	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [existingReview.rating, ".0"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
																		className: "w-3 h-3 fill-white text-white",
																		"aria-hidden": "true"
																	})]
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "inline-flex items-center gap-0.5",
																	"aria-label": `Rated ${existingReview.rating} out of 5 stars`,
																	children: [
																		1,
																		2,
																		3,
																		4,
																		5
																	].map((star) => {
																		const filled = star <= existingReview.rating;
																		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
																			className: `w-4 h-4 ${filled ? meta.starClass : "text-gray-300 fill-none"}`,
																			"aria-hidden": "true"
																		}, star);
																	})
																}),
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: `text-xs font-bold ${meta.textClass}`,
																	children: meta.label
																})
															]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[11px] font-semibold text-gray-500",
															children: "Rating Submitted"
														})]
													}), existingReview.comment && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-[11px] text-gray-600 line-clamp-2",
														children: [
															"“",
															existingReview.comment,
															"”"
														]
													})]
												});
											})() : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs font-bold text-gray-900",
													children: "Rate this product:"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "inline-flex items-center gap-0.5",
													role: "group",
													"aria-label": `Rate ${item.title}`,
													children: [
														1,
														2,
														3,
														4,
														5
													].map((star) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => handleOpenRatingEditor(ratingKey, star),
														"aria-label": `Give ${star} star${star > 1 ? "s" : ""} to ${item.title}`,
														className: "p-1 text-gray-400 hover:text-amber-500 hover:scale-110 transition-all cursor-pointer",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-4 h-4 fill-none" })
													}, star))
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleOpenRatingEditor(ratingKey),
												className: "px-3 py-1.5 text-[11px] font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer shrink-0",
												children: "Give Rating"
											})] })
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-2.5",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap items-center justify-between gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "text-xs font-bold text-gray-800",
														children: ["Rate ", item.title]
													}), draftRating > 0 && RATING_META[draftRating] ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: `text-xs font-bold ${RATING_META[draftRating].textClass}`,
														children: [
															draftRating,
															" ★ ·",
															" ",
															RATING_META[draftRating].label
														]
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-[11px] font-medium text-gray-500",
														children: "Tap a star to rate"
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex items-center gap-1",
													role: "radiogroup",
													"aria-label": `Select star rating for ${item.title}`,
													children: [
														1,
														2,
														3,
														4,
														5
													].map((star) => {
														const active = draftRating > 0 && star <= draftRating;
														const activeMeta = draftRating > 0 ? RATING_META[draftRating] : null;
														return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => {
																setDraftRating(star);
																if (ratingFeedback?.key === ratingKey) setRatingFeedback(null);
															},
															"aria-label": `${star} star${star > 1 ? "s" : ""}`,
															"aria-pressed": draftRating === star,
															className: "p-1.5 rounded-md transition-colors cursor-pointer hover:bg-gray-100",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: `w-5 h-5 ${active && activeMeta ? activeMeta.starClass : "text-gray-400 fill-none"}` })
														}, star);
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
													rows: 2,
													maxLength: 600,
													value: draftComment,
													onChange: (e) => setDraftComment(e.target.value),
													placeholder: "Share how the fabric, fit, or look felt (optional)...",
													className: "w-full px-3 py-2 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:border-[#9f2089]"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap items-center gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: isSavingThis,
														onClick: () => handleSubmitRating(order, item.productId, item.title),
														className: "px-3.5 py-1.5 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md cursor-pointer",
														children: isSavingThis ? "Saving..." : "Submit Rating"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: isSavingThis,
														onClick: () => setEditingRatingKey(null),
														className: "px-3 py-1.5 text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md cursor-pointer",
														children: "Cancel"
													})]
												})
											]
										}), ratingFeedback?.key === ratingKey && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: `text-[11px] font-semibold ${ratingFeedback.type === "success" ? "text-[#038D63]" : "text-red-600"}`,
											children: ratingFeedback.text
										})]
									})]
								}, `${order.id}-${item.productId}-${item.size}-${idx}`);
							})
						}),
						!compact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-xs text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold text-gray-800",
									children: [
										"Delivered to ",
										order.customerName,
										":"
									]
								}),
								" ",
								order.houseStreet ? `${order.houseStreet}, ${order.city || ""}, ${order.state || ""}` : order.address,
								" ",
								"· PIN ",
								order.pinCode,
								" · Phone",
								" ",
								order.phoneNumber || order.whatsappNumber,
								order.whatsappNumber && order.phoneNumber && order.whatsappNumber !== order.phoneNumber ? ` · WhatsApp ${order.whatsappNumber}` : ""
							]
						}),
						!compact && Array.isArray(order.deliveryHistory) && order.deliveryHistory.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#F8F8FA] border border-gray-200 rounded-lg p-3 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-bold uppercase tracking-wider text-gray-500",
								children: "Delivery History Updates"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "space-y-1.5",
								children: [...order.deliveryHistory].sort((a, b) => b.timestamp - a.timestamp).map((entry, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-2 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-gray-700",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-semibold text-gray-900",
												children: [entry.status, ":"]
											}),
											" ",
											getCustomerDeliveryMessage(entry)
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] text-gray-400 tabular-nums",
										children: formatOrderDate(entry.timestamp)
									})]
								}, `${order.id}-hist-${idx}`))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200 text-xs tabular-nums",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 text-gray-500",
								children: [order.couponCode && order.discountAmount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Coupon ",
									order.couponCode,
									" (-",
									formatINR(order.discountAmount),
									") · Free Delivery"
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [order.paymentMode, " · Free Delivery"] }), (order.status === "Accepted" || order.status === "Shipped" || order.status === "Delivered") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => downloadTaxInvoicePdf(order),
									className: "inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#9f2089] bg-[#fdf2fa] border border-[#f2c6ea] hover:bg-[#fae4f5] rounded-md cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
										className: "w-3 h-3",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download Invoice" })]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm font-extrabold text-[#9f2089]",
								children: ["Total: ", formatINR(order.totalAmount)]
							})]
						})
					]
				}, order.id))
			})
		]
	});
}
export { OrderHistoryList };
