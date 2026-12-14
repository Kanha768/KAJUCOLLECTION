import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { B as Copy, C as Package, H as CircleX, I as FolderPlus, J as Check, L as FileText, M as Link2, P as Image, R as ExternalLink, S as Pencil, U as CircleCheck, V as Clock, X as BellRing, Y as Bell, c as Truck, d as Store, g as ShieldAlert, i as Volume2, j as Lock, l as Trash2, n as X, nt as require_react, p as Sparkles, r as VolumeX, s as Upload, u as Tag, x as Plus, z as Download } from "./vendor-icons-BeS8vq9l.js";
import { C as sendEmailVerification, E as signInWithPopup, O as signOut, T as signInWithEmailAndPassword, _ as serverTimestamp, a as limit, c as query, d as updateDoc, l as runTransaction, m as doc, n as deleteDoc, o as onSnapshot, p as collection, s as orderBy, t as addDoc, v as GoogleAuthProvider, w as sendPasswordResetEmail } from "./vendor-firebase-wVcr13_P.js";
import { B as sanitizeMultilineText, D as getOrderLabelNumber, E as getOrderInvoiceNumber, F as isSafeHttpUrl, I as isSafeImageUrl, O as getProductImages, P as isProductOutOfStock, R as normalizeTrackingUrl, S as formatOrderDisplayId, U as DRESS_SIZES, V as sanitizePlainText, _ as isUnverifiedAdminEmail, a as setAdminAlertEnabled, b as compressImageFileToDataUrl, c as ADMIN_EMAIL, d as auth, f as buildFirestoreErrorInfo, g as isAdminUser, i as getAdminAlertEnabled, k as getProductSizes, o as triggerAdminNewOrderAlert, p as db, s as unlockAdminAudio, u as OperationType, v as ResilientImage, w as getBannerImages, x as formatINR, y as calculateDiscountPercent } from "./index-BYHY8TMM.js";
import { n as downloadTaxInvoicePdf, t as downloadShippingLabelPdf } from "./pdfDocuments-BHeY6vX1.js";
import { t as require_jsx_runtime } from "./vendor-react-reGBmzPS.js";
// firestore.rules?raw
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
// src/components/AdminPanel.tsx
var import_jsx_runtime = require_jsx_runtime();
function AdminPanel({ user, authReady, categories, banners, products, coupons, reviews = [], onBackToStore }) {
	const [adminSection, setAdminSection] = (0, import_react.useState)("orders");
	const [activeTab, setActiveTab] = (0, import_react.useState)("products");
	const [statusMessage, setStatusMessage] = (0, import_react.useState)(null);
	const [rulesSyncNeeded, setRulesSyncNeeded] = (0, import_react.useState)(false);
	const [copiedRules, setCopiedRules] = (0, import_react.useState)(false);
	const [loginEmail, setLoginEmail] = (0, import_react.useState)(ADMIN_EMAIL);
	const [loginPassword, setLoginPassword] = (0, import_react.useState)("");
	const [loginLoading, setLoginLoading] = (0, import_react.useState)(false);
	const [loginError, setLoginError] = (0, import_react.useState)(null);
	const [adminUnauthorizedDomain, setAdminUnauthorizedDomain] = (0, import_react.useState)(null);
	const [adminCopiedDomain, setAdminCopiedDomain] = (0, import_react.useState)(false);
	const [resetEmailSent, setResetEmailSent] = (0, import_react.useState)(null);
	const [adminFailedAttempts, setAdminFailedAttempts] = (0, import_react.useState)(0);
	const [adminLockoutUntil, setAdminLockoutUntil] = (0, import_react.useState)(0);
	const [adminLockoutSeconds, setAdminLockoutSeconds] = (0, import_react.useState)(0);
	const [verificationBusy, setVerificationBusy] = (0, import_react.useState)(false);
	const [verificationMessage, setVerificationMessage] = (0, import_react.useState)(null);
	const [alertSoundEnabled, setAlertSoundEnabled] = (0, import_react.useState)(() => getAdminAlertEnabled());
	const [notifPermission, setNotifPermission] = (0, import_react.useState)(() => {
		if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
		return window.Notification.permission;
	});
	(0, import_react.useEffect)(() => {
		if (adminLockoutUntil <= Date.now()) {
			setAdminLockoutSeconds(0);
			return;
		}
		const tick = () => {
			const remaining = Math.ceil((adminLockoutUntil - Date.now()) / 1e3);
			if (remaining <= 0) {
				setAdminLockoutSeconds(0);
				setAdminLockoutUntil(0);
			} else setAdminLockoutSeconds(remaining);
		};
		tick();
		const interval = window.setInterval(tick, 1e3);
		return () => window.clearInterval(interval);
	}, [adminLockoutUntil]);
	const [editingCategoryId, setEditingCategoryId] = (0, import_react.useState)(null);
	const [catName, setCatName] = (0, import_react.useState)("");
	const [catImageUrl, setCatImageUrl] = (0, import_react.useState)("");
	const [uploadingCategoryImage, setUploadingCategoryImage] = (0, import_react.useState)(false);
	const catFileInputRef = (0, import_react.useRef)(null);
	const [savingCat, setSavingCat] = (0, import_react.useState)(false);
	const [editingBannerId, setEditingBannerId] = (0, import_react.useState)(null);
	const [bannerTitle, setBannerTitle] = (0, import_react.useState)("");
	const [bannerImageUrl, setBannerImageUrl] = (0, import_react.useState)("");
	const [bannerImages, setBannerImages] = (0, import_react.useState)([]);
	const [uploadingBannerImages, setUploadingBannerImages] = (0, import_react.useState)(false);
	const bannerFileInputRef = (0, import_react.useRef)(null);
	const [bannerTargetCategory, setBannerTargetCategory] = (0, import_react.useState)("all");
	const [bannerActive, setBannerActive] = (0, import_react.useState)(true);
	const [savingBanner, setSavingBanner] = (0, import_react.useState)(false);
	const [editingProductId, setEditingProductId] = (0, import_react.useState)(null);
	const [prodCategory, setProdCategory] = (0, import_react.useState)("");
	const [prodTitle, setProdTitle] = (0, import_react.useState)("");
	const [prodOriginalPrice, setProdOriginalPrice] = (0, import_react.useState)("");
	const [prodOfferPrice, setProdOfferPrice] = (0, import_react.useState)("");
	const [prodImageUrl, setProdImageUrl] = (0, import_react.useState)("");
	const [prodImages, setProdImages] = (0, import_react.useState)([]);
	const [uploadingImages, setUploadingImages] = (0, import_react.useState)(false);
	const fileInputRef = (0, import_react.useRef)(null);
	const [prodSizes, setProdSizes] = (0, import_react.useState)([...DRESS_SIZES]);
	const [prodSizeQuantities, setProdSizeQuantities] = (0, import_react.useState)({
		S: "",
		M: "",
		L: "",
		XL: ""
	});
	const [prodFabric, setProdFabric] = (0, import_react.useState)("");
	const [prodAboutItem, setProdAboutItem] = (0, import_react.useState)("");
	const [prodDescription, setProdDescription] = (0, import_react.useState)("");
	const [prodInStock, setProdInStock] = (0, import_react.useState)(true);
	const [savingProduct, setSavingProduct] = (0, import_react.useState)(false);
	const [stockPromptProductId, setStockPromptProductId] = (0, import_react.useState)(null);
	const [stockPromptSizeQtys, setStockPromptSizeQtys] = (0, import_react.useState)({
		S: "",
		M: "",
		L: "",
		XL: ""
	});
	const [stockPromptError, setStockPromptError] = (0, import_react.useState)(null);
	const [updatingStockProductId, setUpdatingStockProductId] = (0, import_react.useState)(null);
	const [couponCode, setCouponCode] = (0, import_react.useState)("");
	const [couponDiscount, setCouponDiscount] = (0, import_react.useState)("");
	const [couponCategory, setCouponCategory] = (0, import_react.useState)("all");
	const [couponPaymentMode, setCouponPaymentMode] = (0, import_react.useState)("both");
	const [savingCoupon, setSavingCoupon] = (0, import_react.useState)(false);
	const [orders, setOrders] = (0, import_react.useState)([]);
	const [ordersLoading, setOrdersLoading] = (0, import_react.useState)(true);
	const [ordersError, setOrdersError] = (0, import_react.useState)(null);
	const [updatingOrderId, setUpdatingOrderId] = (0, import_react.useState)(null);
	const [orderSectionFilter, setOrderSectionFilter] = (0, import_react.useState)("All");
	const [trackingDrafts, setTrackingDrafts] = (0, import_react.useState)({});
	const [trackingErrors, setTrackingErrors] = (0, import_react.useState)({});
	const [seeding, setSeeding] = (0, import_react.useState)(false);
	const authorized = isAdminUser(user);
	(0, import_react.useEffect)(() => {
		if (!prodCategory && categories.length > 0) setProdCategory(categories[0].name);
	}, [categories, prodCategory]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !authorized) {
			setOrdersLoading(false);
			return;
		}
		setOrdersLoading(true);
		setOrdersError(null);
		const q = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(100));
		return onSnapshot(q, (snapshot) => {
			const list = snapshot.docs.map((docSnap) => {
				const data = docSnap.data();
				const paymentMode = data.paymentMode === "Pay Online via UPI" ? "Pay Online via UPI" : data.paymentMode === "UPI" ? "UPI" : "Cash on Delivery";
				return {
					id: docSnap.id,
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
			setOrders(list);
			setOrdersLoading(false);
		}, (err) => {
			const info = buildFirestoreErrorInfo(err, OperationType.LIST, "orders");
			console.error("Firestore Error: ", JSON.stringify(info));
			setOrdersError("Permission denied reading orders. Ensure Firestore rules grant read access to kajucollection0@gmail.com.");
			setOrdersLoading(false);
		});
	}, [authReady, authorized]);
	const getTimestampMillis = (ts) => {
		if (!ts) return 0;
		if (typeof ts === "number") return ts;
		if (typeof ts === "object") {
			const maybeTs = ts;
			if (typeof maybeTs.toMillis === "function") return maybeTs.toMillis();
			if (typeof maybeTs.seconds === "number") return maybeTs.seconds * 1e3;
		}
		return 0;
	};
	const syncOrderToLocalStorage = (orderId, patch) => {
		try {
			const localKey = "kaju_collection_local_orders_v1";
			const raw = window.localStorage.getItem(localKey);
			if (!raw) return;
			const parsed = JSON.parse(raw);
			if (!Array.isArray(parsed)) return;
			let changed = false;
			const updated = parsed.map((o) => {
				if (o && o.id === orderId) {
					changed = true;
					return {
						...o,
						...patch
					};
				}
				return o;
			});
			if (changed) {
				window.localStorage.setItem(localKey, JSON.stringify(updated));
				window.dispatchEvent(new Event("kaju-orders-updated"));
			}
		} catch {}
	};
	const showFeedback = (type, text) => {
		setStatusMessage({
			type,
			text
		});
		window.setTimeout(() => {
			setStatusMessage((prev) => prev?.text === text ? null : prev);
		}, 4500);
	};
	const handleInlineLogin = async (e) => {
		e.preventDefault();
		setLoginError(null);
		setAdminUnauthorizedDomain(null);
		setAdminCopiedDomain(false);
		setResetEmailSent(null);
		if (adminLockoutUntil > Date.now()) {
			setLoginError(`Too many failed attempts. Please wait ${Math.max(1, Math.ceil((adminLockoutUntil - Date.now()) / 1e3))}s before trying again.`);
			return;
		}
		const normalizedEmail = loginEmail.trim().toLowerCase();
		if (normalizedEmail !== "kajucollection0@gmail.com") {
			setLoginError(`Only the authorized administrator account (${ADMIN_EMAIL}) can sign in here.`);
			return;
		}
		setLoginLoading(true);
		try {
			await signInWithEmailAndPassword(auth, normalizedEmail, loginPassword);
			setAdminFailedAttempts(0);
			setAdminLockoutUntil(0);
			setLoginPassword("");
		} catch (err) {
			const nextFails = adminFailedAttempts + 1;
			setAdminFailedAttempts(nextFails);
			if (nextFails >= 5) {
				setAdminLockoutUntil(Date.now() + 3e4);
				setAdminFailedAttempts(0);
				setLoginError("Too many failed administrator login attempts. Locked for 30 seconds.");
			} else {
				const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
				const msg = err instanceof Error ? err.message : "Sign-in failed.";
				if (code === "auth/invalid-credential" || code === "auth/wrong-password" || msg.includes("invalid-credential")) setLoginError("Incorrect administrator email or password.");
				else setLoginError(msg.replace("Firebase: ", ""));
			}
		} finally {
			setLoginLoading(false);
		}
	};
	const handleAdminGoogleSignIn = async () => {
		setLoginError(null);
		setAdminUnauthorizedDomain(null);
		setAdminCopiedDomain(false);
		setResetEmailSent(null);
		setLoginLoading(true);
		try {
			const provider = new GoogleAuthProvider();
			provider.setCustomParameters({ prompt: "select_account" });
			await signInWithPopup(auth, provider);
			setAdminFailedAttempts(0);
			setAdminLockoutUntil(0);
		} catch (err) {
			const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
			const msg = err instanceof Error ? err.message : "Google sign-in failed.";
			if (code === "auth/unauthorized-domain" || msg.includes("unauthorized-domain")) {
				setAdminUnauthorizedDomain(window.location.hostname || window.location.host);
				setLoginError("Google Sign-In is not yet authorized on this domain. Sign in with Administrator Email & Password above, or add this domain in Firebase Console.");
			} else if (code === "auth/popup-closed-by-user" || msg.includes("popup-closed-by-user")) setLoginError("Google sign-in popup was closed before finishing.");
			else setLoginError(msg.replace("Firebase: ", ""));
		} finally {
			setLoginLoading(false);
		}
	};
	const handleCopyAdminDomain = async () => {
		if (!adminUnauthorizedDomain) return;
		try {
			await navigator.clipboard.writeText(adminUnauthorizedDomain);
			setAdminCopiedDomain(true);
			window.setTimeout(() => setAdminCopiedDomain(false), 2500);
		} catch {}
	};
	const handleAdminForgotPassword = async () => {
		setLoginError(null);
		setResetEmailSent(null);
		const email = loginEmail.trim().toLowerCase();
		if (!email || email !== "kajucollection0@gmail.com") {
			setLoginError(`Enter ${ADMIN_EMAIL} to reset the administrator password.`);
			return;
		}
		setLoginLoading(true);
		try {
			await sendPasswordResetEmail(auth, email);
			setResetEmailSent(`Password reset email sent to ${email}. Check your inbox and spam folder.`);
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Unable to send reset email.";
			setLoginError(msg.replace("Firebase: ", ""));
		} finally {
			setLoginLoading(false);
		}
	};
	const resetCategoryForm = () => {
		setEditingCategoryId(null);
		setCatName("");
		setCatImageUrl("");
	};
	const handleStartEditCategory = (cat) => {
		setEditingCategoryId(cat.id);
		setCatName(cat.name);
		setCatImageUrl(cat.imageUrl);
		setAdminSection("edit_store");
		setActiveTab("categories");
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const handleManualCategoryImageUpload = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setUploadingCategoryImage(true);
		try {
			const compressed = await compressImageFileToDataUrl(file, 512, .82);
			setCatImageUrl(compressed);
			showFeedback("success", "Category image uploaded.");
		} catch (err) {
			console.error(err);
			showFeedback("error", "Could not process the selected category image.");
		} finally {
			setUploadingCategoryImage(false);
		}
	};
	const handleSaveCategory = async (e) => {
		e.preventDefault();
		const name = sanitizePlainText(catName, 80);
		const imageUrl = catImageUrl.trim();
		if (!name || !imageUrl) {
			showFeedback("error", "Please enter a category name and add a category image (URL or upload).");
			return;
		}
		if (!isSafeImageUrl(imageUrl)) {
			showFeedback("error", "Please provide a valid HTTPS/HTTP image URL or upload a PNG/JPG/WebP image.");
			return;
		}
		setSavingCat(true);
		try {
			if (editingCategoryId) {
				await updateDoc(doc(db, "categories", editingCategoryId), {
					name,
					imageUrl
				});
				resetCategoryForm();
				showFeedback("success", `Category "${name}" updated.`);
			} else {
				await addDoc(collection(db, "categories"), {
					name,
					imageUrl,
					createdAt: serverTimestamp()
				});
				resetCategoryForm();
				showFeedback("success", `Category "${name}" added.`);
			}
		} catch (err) {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, editingCategoryId ? OperationType.UPDATE : OperationType.CREATE, editingCategoryId ? `categories/${editingCategoryId}` : "categories")));
			showFeedback("error", "Could not save category. Check Firestore write permissions.");
		} finally {
			setSavingCat(false);
		}
	};
	const resetBannerForm = () => {
		setEditingBannerId(null);
		setBannerTitle("");
		setBannerImageUrl("");
		setBannerImages([]);
		setBannerTargetCategory("all");
		setBannerActive(true);
	};
	const handleStartEditBanner = (banner) => {
		setEditingBannerId(banner.id);
		setBannerTitle(banner.title);
		setBannerImages(getBannerImages(banner));
		setBannerImageUrl("");
		setBannerTargetCategory(banner.targetCategory || "all");
		setBannerActive(banner.active);
		setAdminSection("edit_store");
		setActiveTab("banners");
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const handleAddBannerImageUrl = () => {
		const trimmed = bannerImageUrl.trim();
		if (!trimmed) return;
		if (bannerImages.length >= 4) {
			showFeedback("error", "Maximum 4 images allowed per banner.");
			return;
		}
		setBannerImages((prev) => [...prev, trimmed].slice(0, 4));
		setBannerImageUrl("");
	};
	const handleManualBannerImageUpload = async (e) => {
		const files = Array.from(e.target.files || []);
		e.target.value = "";
		if (files.length === 0) return;
		const remainingSlots = 4 - bannerImages.length;
		if (remainingSlots <= 0) {
			showFeedback("error", "Maximum 4 images allowed per banner.");
			return;
		}
		const selectedFiles = files.slice(0, remainingSlots);
		setUploadingBannerImages(true);
		try {
			const compressed = await Promise.all(selectedFiles.map((file) => compressImageFileToDataUrl(file, 1280, .8)));
			setBannerImages((prev) => [...prev, ...compressed].slice(0, 4));
			if (files.length > remainingSlots) showFeedback("error", `Only ${remainingSlots} image slot(s) remained (max 4 per banner).`);
			else showFeedback("success", `Added ${compressed.length} banner image${compressed.length > 1 ? "s" : ""}.`);
		} catch (err) {
			console.error(err);
			showFeedback("error", "Could not process one or more selected images.");
		} finally {
			setUploadingBannerImages(false);
		}
	};
	const handleRemoveBannerImage = (index) => {
		setBannerImages((prev) => prev.filter((_, idx) => idx !== index));
	};
	const handleSetPrimaryBannerImage = (index) => {
		setBannerImages((prev) => {
			if (index <= 0 || index >= prev.length) return prev;
			const next = [...prev];
			const [picked] = next.splice(index, 1);
			return [picked, ...next];
		});
	};
	const handleSaveBanner = async (e) => {
		e.preventDefault();
		const title = sanitizePlainText(bannerTitle, 150);
		const pendingUrl = bannerImageUrl.trim();
		const finalImages = (pendingUrl && bannerImages.length < 4 ? [...bannerImages, pendingUrl].slice(0, 4) : bannerImages.slice(0, 4)).filter((img) => isSafeImageUrl(img));
		if (!title || finalImages.length === 0) {
			showFeedback("error", "Please enter a banner title and add at least 1 valid banner image.");
			return;
		}
		setSavingBanner(true);
		try {
			if (editingBannerId) {
				await updateDoc(doc(db, "banners", editingBannerId), {
					title,
					imageUrl: finalImages[0],
					imageUrls: finalImages,
					targetCategory: bannerTargetCategory || "all",
					active: bannerActive
				});
				resetBannerForm();
				showFeedback("success", `Banner "${title}" updated.`);
			} else {
				await addDoc(collection(db, "banners"), {
					title,
					imageUrl: finalImages[0],
					imageUrls: finalImages,
					targetCategory: bannerTargetCategory || "all",
					active: bannerActive,
					createdAt: serverTimestamp()
				});
				resetBannerForm();
				showFeedback("success", `Banner "${title}" saved.`);
			}
		} catch (err) {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, editingBannerId ? OperationType.UPDATE : OperationType.CREATE, editingBannerId ? `banners/${editingBannerId}` : "banners")));
			showFeedback("error", "Could not save banner. Check Firestore write permissions.");
		} finally {
			setSavingBanner(false);
		}
	};
	const handleToggleBannerActive = async (banner) => {
		try {
			await updateDoc(doc(db, "banners", banner.id), { active: !banner.active });
			showFeedback("success", `Banner "${banner.title}" marked ${!banner.active ? "active" : "inactive"}.`);
		} catch (err) {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.UPDATE, `banners/${banner.id}`)));
			showFeedback("error", "Failed to update banner visibility.");
		}
	};
	const computedTotalStock = prodInStock ? prodSizes.reduce((sum, size) => {
		const val = Math.floor(Number(prodSizeQuantities[size]));
		return Number.isFinite(val) && val > 0 ? sum + val : sum;
	}, 0) : 0;
	const resetProductForm = () => {
		setEditingProductId(null);
		setProdTitle("");
		setProdOriginalPrice("");
		setProdOfferPrice("");
		setProdImageUrl("");
		setProdImages([]);
		setProdSizes([...DRESS_SIZES]);
		setProdSizeQuantities({
			S: "",
			M: "",
			L: "",
			XL: ""
		});
		setProdFabric("");
		setProdAboutItem("");
		setProdDescription("");
		setProdInStock(true);
		setProdCategory(categories[0]?.name || "");
	};
	const handleStartEditProduct = (product) => {
		const outOfStock = isProductOutOfStock(product);
		const sizes = getProductSizes(product);
		setEditingProductId(product.id);
		setProdCategory(product.category);
		setProdTitle(product.title);
		setProdOriginalPrice(String(product.originalPrice));
		setProdOfferPrice(String(product.offerPrice));
		const existingImages = getProductImages(product);
		setProdImages(existingImages);
		setProdImageUrl("");
		setProdSizes(sizes);
		const nextQuantities = {
			S: "",
			M: "",
			L: "",
			XL: ""
		};
		if (!outOfStock) {
			if (product.sizeQuantities) for (const s of sizes) {
				const val = product.sizeQuantities[s];
				if (typeof val === "number" && val > 0) nextQuantities[s] = String(Math.floor(val));
			}
			else {
				const total = typeof product.stockQuantity === "number" && product.stockQuantity > 0 ? Math.floor(product.stockQuantity) : 10;
				const base = Math.floor(total / Math.max(1, sizes.length));
				const rem = total % Math.max(1, sizes.length);
				sizes.forEach((s, idx) => {
					const portion = base + (idx < rem ? 1 : 0);
					nextQuantities[s] = portion > 0 ? String(portion) : "1";
				});
			}
		}
		setProdSizeQuantities(nextQuantities);
		setProdFabric(product.fabric || "");
		setProdAboutItem(product.aboutItem || "");
		setProdDescription(product.description || "");
		setProdInStock(!outOfStock);
		setAdminSection("edit_store");
		setActiveTab("products");
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const handleToggleProductSize = (size) => {
		setProdSizes((prev) => {
			const next = prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size];
			return DRESS_SIZES.filter((s) => next.includes(s));
		});
	};
	const handleAddImageUrl = () => {
		const trimmed = prodImageUrl.trim();
		if (!trimmed) return;
		if (prodImages.length >= 4) {
			showFeedback("error", "Maximum 4 images allowed per dress.");
			return;
		}
		setProdImages((prev) => [...prev, trimmed].slice(0, 4));
		setProdImageUrl("");
	};
	const handleManualImageUpload = async (e) => {
		const files = Array.from(e.target.files || []);
		e.target.value = "";
		if (files.length === 0) return;
		const remainingSlots = 4 - prodImages.length;
		if (remainingSlots <= 0) {
			showFeedback("error", "Maximum 4 images allowed per dress.");
			return;
		}
		const selectedFiles = files.slice(0, remainingSlots);
		setUploadingImages(true);
		try {
			const compressed = await Promise.all(selectedFiles.map((file) => compressImageFileToDataUrl(file)));
			setProdImages((prev) => [...prev, ...compressed].slice(0, 4));
			if (files.length > remainingSlots) showFeedback("error", `Only ${remainingSlots} image slot(s) remained (max 4 per dress).`);
			else showFeedback("success", `Added ${compressed.length} image${compressed.length > 1 ? "s" : ""}.`);
		} catch (err) {
			console.error(err);
			showFeedback("error", "Could not process one or more selected images.");
		} finally {
			setUploadingImages(false);
		}
	};
	const handleRemoveProductImage = (index) => {
		setProdImages((prev) => prev.filter((_, idx) => idx !== index));
	};
	const handleSetPrimaryProductImage = (index) => {
		setProdImages((prev) => {
			if (index <= 0 || index >= prev.length) return prev;
			return [prev[index], ...prev.filter((_, idx) => idx !== index)];
		});
	};
	const handleSaveProduct = async (e) => {
		e.preventDefault();
		const title = sanitizePlainText(prodTitle, 160);
		const category = sanitizePlainText(prodCategory, 80);
		const pendingUrl = prodImageUrl.trim().replace(/^https?:\/\//i, (m) => m.toLowerCase());
		const finalImages = [...prodImages.map((img) => img.trim().replace(/^https?:\/\//i, (m) => m.toLowerCase())), ...pendingUrl && prodImages.length < 4 ? [pendingUrl] : []].slice(0, 4).filter((img) => isSafeImageUrl(img));
		const orderedSizes = DRESS_SIZES.filter((s) => prodSizes.includes(s));
		const fabric = sanitizePlainText(prodFabric, 160);
		const aboutItem = sanitizeMultilineText(prodAboutItem, 1500);
		const description = sanitizeMultilineText(prodDescription, 1200);
		const originalPrice = Math.round(Number(prodOriginalPrice));
		const offerPrice = Math.round(Number(prodOfferPrice));
		if (!category || !title) {
			showFeedback("error", "Category and Dress Title are mandatory fields.");
			return;
		}
		if (!prodOriginalPrice.trim() || !prodOfferPrice.trim() || !Number.isFinite(originalPrice) || !Number.isFinite(offerPrice) || originalPrice <= 0 || offerPrice <= 0 || originalPrice > 5e5) {
			showFeedback("error", "Original Price (₹) and Offer Price (₹) are mandatory valid positive numbers.");
			return;
		}
		if (offerPrice > originalPrice) {
			showFeedback("error", "Offer price cannot be higher than the Original Price.");
			return;
		}
		const realReviewsForEdited = editingProductId ? reviews.filter((r) => r.productId === editingProductId) : [];
		const rating = realReviewsForEdited.length > 0 ? Math.round(realReviewsForEdited.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / realReviewsForEdited.length * 10) / 10 : 0;
		if (orderedSizes.length === 0) {
			showFeedback("error", "Please select at least one available size (S, M, L, or XL).");
			return;
		}
		if (finalImages.length === 0) {
			showFeedback("error", "Please add at least 1 valid dress image (URL or manual upload).");
			return;
		}
		if (!fabric) {
			showFeedback("error", "Fabric / Material is a mandatory field.");
			return;
		}
		if (!aboutItem) {
			showFeedback("error", "About this item is a mandatory field.");
			return;
		}
		if (!description) {
			showFeedback("error", "Description & Styling Notes is a mandatory field.");
			return;
		}
		const finalSizeQuantities = {
			S: 0,
			M: 0,
			L: 0,
			XL: 0
		};
		if (prodInStock) for (const size of orderedSizes) {
			const rawQty = prodSizeQuantities[size].trim();
			const parsedQty = Math.floor(Number(rawQty));
			if (!rawQty || !Number.isFinite(parsedQty) || parsedQty < 1 || parsedQty > 1e5) {
				showFeedback("error", `Please enter a mandatory valid quantity (1 or more) for size ${size}.`);
				document.getElementById(`prod-size-qty-${size}`)?.focus();
				return;
			}
			finalSizeQuantities[size] = parsedQty;
		}
		const totalStockQuantity = orderedSizes.reduce((sum, size) => sum + finalSizeQuantities[size], 0);
		setSavingProduct(true);
		try {
			const payload = {
				category,
				title,
				originalPrice,
				offerPrice,
				rating,
				imageUrl: finalImages[0],
				imageUrls: finalImages,
				sizes: orderedSizes,
				sizeQuantities: finalSizeQuantities,
				fabric,
				aboutItem,
				description,
				inStock: prodInStock && totalStockQuantity > 0,
				stockQuantity: prodInStock ? totalStockQuantity : 0
			};
			if (editingProductId) {
				await updateDoc(doc(db, "products", editingProductId), payload);
				showFeedback("success", `Dress "${title}" updated.`);
			} else {
				await addDoc(collection(db, "products"), {
					...payload,
					createdAt: serverTimestamp()
				});
				showFeedback("success", `Dress "${title}" published to storefront.`);
			}
			setRulesSyncNeeded(false);
			resetProductForm();
		} catch (err) {
			const errMsg = err instanceof Error ? err.message : String(err);
			const isPermDenied = (err && typeof err === "object" && "code" in err ? String(err.code) : "") === "permission-denied" || /permission|insufficient permissions/i.test(errMsg);
			if (isPermDenied) setRulesSyncNeeded(true);
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, editingProductId ? OperationType.UPDATE : OperationType.CREATE, editingProductId ? `products/${editingProductId}` : "products")));
			showFeedback("error", isPermDenied ? "Blocked by Firestore Rules. Click \"Copy Latest Firestore Rules\" above and publish them in Firebase Console." : "Could not save dress product. Check Firestore write permissions.");
		} finally {
			setSavingProduct(false);
		}
	};
	const handleMarkProductOutOfStock = async (product) => {
		setUpdatingStockProductId(product.id);
		if (stockPromptProductId === product.id) {
			setStockPromptProductId(null);
			setStockPromptSizeQtys({
				S: "",
				M: "",
				L: "",
				XL: ""
			});
			setStockPromptError(null);
		}
		try {
			await updateDoc(doc(db, "products", product.id), {
				inStock: false,
				stockQuantity: 0,
				sizeQuantities: {
					S: 0,
					M: 0,
					L: 0,
					XL: 0
				}
			});
			setRulesSyncNeeded(false);
			showFeedback("success", `"${product.title}" marked Out of Stock.`);
		} catch (err) {
			const errMsg = err instanceof Error ? err.message : String(err);
			const isPermDenied = /permission|insufficient permissions/i.test(errMsg);
			if (isPermDenied) setRulesSyncNeeded(true);
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.UPDATE, `products/${product.id}`)));
			showFeedback("error", isPermDenied ? "Blocked by Firestore Rules. Click \"Copy Latest Firestore Rules\" above and publish them in Firebase Console." : `Could not update stock for "${product.title}".`);
		} finally {
			setUpdatingStockProductId(null);
		}
	};
	const handleOpenInStockPrompt = (product) => {
		setStockPromptProductId(product.id);
		const nextMap = {
			S: "",
			M: "",
			L: "",
			XL: ""
		};
		const sizes = getProductSizes(product);
		if (product.sizeQuantities) for (const s of sizes) {
			const val = product.sizeQuantities[s];
			if (typeof val === "number" && val > 0) nextMap[s] = String(Math.floor(val));
		}
		else if (typeof product.stockQuantity === "number" && product.stockQuantity > 0) {
			const total = Math.floor(product.stockQuantity);
			const base = Math.floor(total / Math.max(1, sizes.length));
			const rem = total % Math.max(1, sizes.length);
			sizes.forEach((s, idx) => {
				const portion = base + (idx < rem ? 1 : 0);
				if (portion > 0) nextMap[s] = String(portion);
			});
		}
		setStockPromptSizeQtys(nextMap);
		setStockPromptError(null);
	};
	const handleConfirmInStockQuantity = async (product) => {
		const sizes = getProductSizes(product);
		const nextSizeQuantities = {
			S: 0,
			M: 0,
			L: 0,
			XL: 0
		};
		for (const s of sizes) {
			const raw = stockPromptSizeQtys[s].trim();
			const parsed = Math.floor(Number(raw));
			if (!raw || !Number.isFinite(parsed) || parsed < 1 || parsed > 1e5) {
				setStockPromptError(`Please enter a valid quantity (1 or more) for size ${s}.`);
				return;
			}
			nextSizeQuantities[s] = parsed;
		}
		const totalQty = sizes.reduce((sum, s) => sum + nextSizeQuantities[s], 0);
		setUpdatingStockProductId(product.id);
		setStockPromptError(null);
		try {
			await updateDoc(doc(db, "products", product.id), {
				inStock: true,
				stockQuantity: totalQty,
				sizeQuantities: nextSizeQuantities
			});
			setStockPromptProductId(null);
			setStockPromptSizeQtys({
				S: "",
				M: "",
				L: "",
				XL: ""
			});
			setRulesSyncNeeded(false);
			showFeedback("success", `"${product.title}" moved to In Stock with ${totalQty} unit(s).`);
		} catch (err) {
			const errMsg = err instanceof Error ? err.message : String(err);
			const isPermDenied = /permission|insufficient permissions/i.test(errMsg);
			if (isPermDenied) setRulesSyncNeeded(true);
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.UPDATE, `products/${product.id}`)));
			showFeedback("error", isPermDenied ? "Blocked by Firestore Rules. Click \"Copy Latest Firestore Rules\" above and publish them in Firebase Console." : `Could not update stock for "${product.title}".`);
		} finally {
			setUpdatingStockProductId(null);
		}
	};
	const handleAddCoupon = async (e) => {
		e.preventDefault();
		const code = couponCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
		const discountPercent = Number(couponDiscount);
		if (!code || code.length < 2 || code.length > 32 || !Number.isFinite(discountPercent) || discountPercent <= 0 || discountPercent > 95) {
			showFeedback("error", "Enter a valid alphanumeric coupon code (2–32 chars) and discount (1–95%).");
			return;
		}
		setSavingCoupon(true);
		try {
			await addDoc(collection(db, "coupons"), {
				code,
				discountPercent: Math.round(discountPercent),
				applicableCategory: couponCategory || "all",
				applicablePaymentMode: couponPaymentMode,
				createdAt: serverTimestamp()
			});
			setCouponCode("");
			setCouponDiscount("");
			setCouponCategory("all");
			setCouponPaymentMode("both");
			showFeedback("success", `Coupon "${code}" created.`);
		} catch (err) {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.CREATE, "coupons")));
			showFeedback("error", "Could not add coupon. Check Firestore write permissions.");
		} finally {
			setSavingCoupon(false);
		}
	};
	const handleDeleteDoc = async (colName, docId, label) => {
		try {
			await deleteDoc(doc(db, colName, docId));
			if (colName === "products" && editingProductId === docId) resetProductForm();
			showFeedback("success", `Removed "${label}".`);
		} catch (err) {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.DELETE, `${colName}/${docId}`)));
			showFeedback("error", `Unable to delete "${label}".`);
		}
	};
	const appendDeliveryHistory = (existingOrder, entry) => {
		const prev = Array.isArray(existingOrder?.deliveryHistory) ? existingOrder.deliveryHistory : [];
		if (prev.length === 0 && existingOrder) return [{
			status: "Pending",
			message: "Order placed successfully.",
			timestamp: getTimestampMillis(existingOrder.createdAt) || entry.timestamp
		}, entry];
		return [...prev, entry];
	};
	const handleUpdateOrderStatus = async (orderId, newStatus, extraFields) => {
		const existingOrder = orders.find((o) => o.id === orderId);
		const nowMs = Date.now();
		const nextEntry = {
			status: newStatus,
			message: {
				Pending: "Order placed successfully.",
				Accepted: "Order accepted and confirmed.",
				Rejected: "Order cancelled by the store.",
				Shipped: extraFields?.trackingUrl ? "Order shipped. Now you can track your order." : "Order shipped via courier.",
				Delivered: "Order delivered successfully."
			}[newStatus],
			timestamp: nowMs,
			...extraFields?.trackingUrl ? { trackingUrl: extraFields.trackingUrl } : {}
		};
		setUpdatingOrderId(orderId);
		try {
			const patch = {
				status: newStatus,
				lastUpdatedAt: nowMs,
				deliveryHistory: appendDeliveryHistory(existingOrder, nextEntry)
			};
			if (existingOrder) {
				patch.labelNumber = getOrderLabelNumber(existingOrder.id, existingOrder.labelNumber);
				patch.invoiceNumber = getOrderInvoiceNumber(existingOrder.id, existingOrder.invoiceNumber);
			}
			if (newStatus === "Accepted") patch.acceptedAt = nowMs;
			else if (newStatus === "Shipped") patch.shippedAt = nowMs;
			if (extraFields?.trackingUrl) patch.trackingUrl = extraFields.trackingUrl;
			let deductedCount = 0;
			let becameOutOfStockCount = 0;
			if (newStatus === "Accepted" && existingOrder && existingOrder.status === "Pending") {
				const qtyByProductId = /* @__PURE__ */ new Map();
				for (const item of existingOrder.items) {
					if (!item.productId) continue;
					const itemQty = Math.max(1, Math.floor(Number(item.quantity) || 1));
					const entry = qtyByProductId.get(item.productId) || {
						total: 0,
						bySize: {}
					};
					entry.total += itemQty;
					if (DRESS_SIZES.includes(item.size)) entry.bySize[item.size] = (entry.bySize[item.size] || 0) + itemQty;
					qtyByProductId.set(item.productId, entry);
				}
				const orderRef = doc(db, "orders", orderId);
				await runTransaction(db, async (tx) => {
					const orderSnap = await tx.get(orderRef);
					const productReads = [];
					for (const [productId, orderedInfo] of qtyByProductId.entries()) {
						const prodRef = doc(db, "products", productId);
						const prodSnap = await tx.get(prodRef);
						productReads.push({
							ref: prodRef,
							orderedQty: orderedInfo.total,
							orderedBySize: orderedInfo.bySize,
							snap: prodSnap
						});
					}
					const currentOrderStatus = orderSnap.exists() ? orderSnap.data()?.status : existingOrder.status;
					tx.update(orderRef, patch);
					if (currentOrderStatus === "Pending") for (const entry of productReads) {
						if (!entry.snap.exists()) continue;
						const pdata = entry.snap.data();
						const rawSizeMap = pdata?.sizeQuantities;
						if (rawSizeMap && typeof rawSizeMap === "object") {
							const nextSizeQuantities = {
								S: Math.max(0, Math.floor(Number(rawSizeMap.S) || 0)),
								M: Math.max(0, Math.floor(Number(rawSizeMap.M) || 0)),
								L: Math.max(0, Math.floor(Number(rawSizeMap.L) || 0)),
								XL: Math.max(0, Math.floor(Number(rawSizeMap.XL) || 0))
							};
							for (const sz of DRESS_SIZES) {
								const orderedForSize = entry.orderedBySize[sz] || 0;
								if (orderedForSize > 0) nextSizeQuantities[sz] = Math.max(0, nextSizeQuantities[sz] - orderedForSize);
							}
							const nextQty = DRESS_SIZES.reduce((sum, sz) => sum + nextSizeQuantities[sz], 0);
							tx.update(entry.ref, {
								sizeQuantities: nextSizeQuantities,
								stockQuantity: nextQty,
								inStock: nextQty > 0
							});
							deductedCount += 1;
							if (nextQty === 0) becameOutOfStockCount += 1;
						} else if (typeof pdata?.stockQuantity === "number") {
							const currentQty = Math.max(0, Math.floor(pdata.stockQuantity));
							const nextQty = Math.max(0, currentQty - entry.orderedQty);
							tx.update(entry.ref, {
								stockQuantity: nextQty,
								inStock: nextQty > 0
							});
							deductedCount += 1;
							if (nextQty === 0) becameOutOfStockCount += 1;
						}
					}
				});
			} else await updateDoc(doc(db, "orders", orderId), patch);
			syncOrderToLocalStorage(orderId, patch);
			const stockSuffix = deductedCount > 0 ? becameOutOfStockCount > 0 ? ` Stock deducted (${becameOutOfStockCount} item(s) now Out of Stock).` : " Catalog stock quantity updated." : "";
			showFeedback("success", `Order #${formatOrderDisplayId(orderId)} updated to ${newStatus}.${stockSuffix}`);
		} catch (err) {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.UPDATE, `orders/${orderId}`)));
			showFeedback("error", "Failed to update order status.");
		} finally {
			setUpdatingOrderId(null);
		}
	};
	const handleMoveToShippedWithTracking = async (order) => {
		const raw = (trackingDrafts[order.id] ?? order.trackingUrl ?? "").trim();
		const normalized = raw ? normalizeTrackingUrl(raw) : null;
		if (!raw || !normalized) {
			const msg = !raw ? "Courier tracking link is required before shipping this order." : "Please enter a valid tracking link starting with https:// or http:// (letters or numbers alone are not allowed).";
			setTrackingErrors((prev) => ({
				...prev,
				[order.id]: msg
			}));
			showFeedback("error", msg);
			const inputEl = document.getElementById(`tracking-${order.id}`);
			if (inputEl instanceof HTMLInputElement) inputEl.focus();
			return;
		}
		setTrackingErrors((prev) => {
			const next = { ...prev };
			delete next[order.id];
			return next;
		});
		await handleUpdateOrderStatus(order.id, "Shipped", { trackingUrl: normalized });
		setTrackingDrafts((prev) => {
			const next = { ...prev };
			delete next[order.id];
			return next;
		});
	};
	const handleSaveTrackingUrlOnly = async (order) => {
		const raw = (trackingDrafts[order.id] ?? order.trackingUrl ?? "").trim();
		const normalized = normalizeTrackingUrl(raw);
		if (!normalized) {
			const msg = "Please enter a valid tracking link starting with https:// or http:// (letters or numbers alone are not allowed).";
			setTrackingErrors((prev) => ({
				...prev,
				[order.id]: msg
			}));
			showFeedback("error", msg);
			const inputEl = document.getElementById(`tracking-${order.id}`);
			if (inputEl instanceof HTMLInputElement) inputEl.focus();
			return;
		}
		setTrackingErrors((prev) => {
			const next = { ...prev };
			delete next[order.id];
			return next;
		});
		const nowMs = Date.now();
		const patch = {
			trackingUrl: normalized,
			lastUpdatedAt: nowMs,
			deliveryHistory: appendDeliveryHistory(order, {
				status: order.status,
				message: "Tracking link updated. Now you can track your order.",
				timestamp: nowMs,
				trackingUrl: normalized
			})
		};
		setUpdatingOrderId(order.id);
		try {
			await updateDoc(doc(db, "orders", order.id), patch);
			syncOrderToLocalStorage(order.id, patch);
			setTrackingDrafts((prev) => {
				const next = { ...prev };
				delete next[order.id];
				return next;
			});
			showFeedback("success", `Courier tracking link saved for #${formatOrderDisplayId(order.id)}.`);
		} catch (err) {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.UPDATE, `orders/${order.id}`)));
			showFeedback("error", "Failed to save courier tracking link.");
		} finally {
			setUpdatingOrderId(null);
		}
	};
	const handleSeedStarterCatalog = async () => {
		setSeeding(true);
		try {
			if (categories.length === 0) for (const c of [
				{
					name: "Kurtis & Anarkalis",
					imageUrl: "/src/assets/images/dress_ivory_anarkali_1796572506803.jpg"
				},
				{
					name: "Midi & Western",
					imageUrl: "/src/assets/images/dress_rose_midi_1796572505063.jpg"
				},
				{
					name: "Gowns & Evening",
					imageUrl: "/src/assets/images/dress_emerald_wrap_1796572506869.jpg"
				}
			]) await addDoc(collection(db, "categories"), {
				...c,
				createdAt: serverTimestamp()
			});
			if (banners.length === 0) await addDoc(collection(db, "banners"), {
				title: "Festive Silk & Zari Edit — Up to 35% Off",
				imageUrl: "/src/assets/images/hero_festive_collection_1796572506121.jpg",
				targetCategory: "Kurtis & Anarkalis",
				active: true,
				createdAt: serverTimestamp()
			});
			if (products.length === 0) {
				const starterProducts = [
					{
						category: "Kurtis & Anarkalis",
						title: "Ivory Chanderi Zari Anarkali Gown",
						originalPrice: 2999,
						offerPrice: 1899,
						rating: 0,
						sizes: [...DRESS_SIZES],
						fabric: "Pure Chanderi Silk Blend with Cotton Lining",
						aboutItem: "Handcrafted antique gold zari neckline and sleeve border detailing\nBreathable pure cotton inner lining for all-day festive comfort\nFull-flared floor-length silhouette with soft drape",
						description: "Flared floor-length ivory Anarkali dress finished with delicate antique gold zari neckline and sleeve borders. Breathable inner lining ensures all-day festive comfort.",
						imageUrl: "/src/assets/images/dress_ivory_anarkali_1796572506803.jpg"
					},
					{
						category: "Midi & Western",
						title: "Dusty Rose Pleated Chiffon Midi Dress",
						originalPrice: 2199,
						offerPrice: 1399,
						rating: 0,
						sizes: [...DRESS_SIZES],
						fabric: "Lightweight Georgette Chiffon",
						aboutItem: "Flowy knife-pleated flare with soft opaque inner lining\nSculpted elasticated waist with subtle puff sleeves\nWrinkle-resistant drape ideal for brunches and travel",
						description: "Knife-pleated dusty rose midi dress featuring puff sleeves and a sculpted waistband for brunches, day outings, and effortless occasion wear.",
						imageUrl: "/src/assets/images/dress_rose_midi_1796572505063.jpg"
					},
					{
						category: "Gowns & Evening",
						title: "Emerald Crepe Tailored Wrap Dress",
						originalPrice: 2499,
						offerPrice: 1599,
						rating: 0,
						sizes: [...DRESS_SIZES],
						fabric: "Premium Matte Moss Crepe",
						aboutItem: "Adjustable side-tie wrap waist for a customized flattering fit\nRich matte moss crepe finish with fluid A-line fall\nEasy care machine washable fabric with stitched seams",
						description: "Rich emerald green wrap silhouette with adjustable waist tie, full sleeves, and fluid A-line fall that flatters every body type.",
						imageUrl: "/src/assets/images/dress_emerald_wrap_1796572506869.jpg"
					}
				];
				for (const p of starterProducts) await addDoc(collection(db, "products"), {
					...p,
					sizeQuantities: {
						S: 4,
						M: 4,
						L: 4,
						XL: 3
					},
					inStock: true,
					stockQuantity: 15,
					createdAt: serverTimestamp()
				});
			}
			if (coupons.length === 0) await addDoc(collection(db, "coupons"), {
				code: "KAJU15",
				discountPercent: 15,
				applicableCategory: "all",
				createdAt: serverTimestamp()
			});
			showFeedback("success", "Starter boutique catalog loaded into Firestore.");
			setRulesSyncNeeded(false);
		} catch (err) {
			const errMsg = err instanceof Error ? err.message : String(err);
			const isPermDenied = /permission|insufficient permissions/i.test(errMsg);
			if (isPermDenied) setRulesSyncNeeded(true);
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.WRITE, "starter-catalog")));
			showFeedback("error", isPermDenied ? "Blocked by Firestore Rules. Click \"Copy Latest Firestore Rules\" above and publish them in Firebase Console." : "Could not seed starter catalog. Check Firestore write rules.");
		} finally {
			setSeeding(false);
		}
	};
	if (!authReady) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "max-w-3xl mx-auto px-4 py-16 text-center text-sm text-gray-500",
		children: "Verifying administrator session..."
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "max-w-md mx-auto px-4 py-14",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white border border-gray-200 rounded-xl p-6 sm:p-8 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-11 h-11 rounded-full bg-[#fdf2fa] text-[#9f2089] flex items-center justify-center mb-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-5 h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold text-gray-900",
					children: "Admin Sign In"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-gray-500 mt-1 mb-6",
					children: "Sign in with the KAJU COLLECTION administrator email and password to manage categories, banners, dresses, coupons, and customer orders."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleInlineLogin,
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "admin-login-email",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: "Administrator Email"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "admin-login-email",
							type: "email",
							required: true,
							value: loginEmail,
							onChange: (e) => setLoginEmail(e.target.value),
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 mb-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "admin-login-password",
								className: "block text-xs font-semibold text-gray-700",
								children: "Password"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: loginLoading,
								onClick: handleAdminForgotPassword,
								className: "text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer disabled:opacity-60",
								children: "Forgot password?"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "admin-login-password",
							type: "password",
							required: true,
							value: loginPassword,
							onChange: (e) => setLoginPassword(e.target.value),
							placeholder: "Enter admin password",
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }),
						loginError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "alert",
							className: "text-xs text-red-800 bg-red-50 border border-red-200 rounded-md px-3 py-2.5 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold leading-relaxed",
								children: loginError
							}), adminUnauthorizedDomain && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white border border-red-200 rounded p-2.5 space-y-2 text-[11px] text-gray-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "flex-1 min-w-0 truncate bg-gray-100 border border-gray-200 rounded px-2 py-1 text-[10.5px] font-mono text-gray-900 select-all",
										children: adminUnauthorizedDomain
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleCopyAdminDomain,
										className: "inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-gray-800 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded shrink-0 cursor-pointer",
										children: adminCopiedDomain ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3 h-3 text-[#038D63]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copied" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3 h-3" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy" })] })
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: `https://console.firebase.google.com/project/kaju-collection-be1ca/authentication/settings`,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex items-center gap-1 font-semibold text-[#9f2089] hover:underline",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Firebase Authorized Domains" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3 h-3" })]
								})]
							})]
						}),
						resetEmailSent && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2",
							children: resetEmailSent
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: loginLoading || adminLockoutSeconds > 0,
							className: "w-full py-2.5 px-4 min-h-[44px] text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer",
							children: adminLockoutSeconds > 0 ? `Locked (${adminLockoutSeconds}s)...` : loginLoading ? "Signing in..." : "Sign In to Admin Panel"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex items-center justify-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-full border-t border-gray-200" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "px-2.5 bg-white text-[11px] font-medium text-gray-400 whitespace-nowrap",
								children: "or verified admin sign in"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-full border-t border-gray-200" })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: loginLoading,
						onClick: handleAdminGoogleSignIn,
						className: "w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-semibold text-gray-800 bg-white hover:bg-gray-50 border border-gray-300 disabled:opacity-60 rounded-md transition-colors cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Continue with Google (",
							ADMIN_EMAIL,
							")"
						] })
					})]
				})
			]
		})
	});
	if (isUnverifiedAdminEmail(user)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "max-w-lg mx-auto px-4 py-16",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white border border-gray-200 rounded-xl p-8 text-center space-y-4 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-12 h-12 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center mx-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-6 h-6" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold text-gray-900",
					children: "Verify Administrator Email"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-gray-600",
					children: [
						"For account protection against unauthorized access,",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-gray-900",
							children: user.email
						}),
						" ",
						"must verify email ownership before unlocking the Admin Panel."
					]
				}),
				verificationMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2",
					children: verificationMessage
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-center gap-2.5 pt-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: verificationBusy,
							onClick: async () => {
								setVerificationBusy(true);
								try {
									await sendEmailVerification(user);
									setVerificationMessage(`Verification link sent to ${user.email}. Click it in your inbox, then tap "Refresh Status".`);
								} catch {
									setVerificationMessage("Could not send verification email right now. Please try signing in with Google instead.");
								} finally {
									setVerificationBusy(false);
								}
							},
							className: "px-4 py-2.5 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md cursor-pointer",
							children: "Send Verification Email"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: verificationBusy,
							onClick: async () => {
								setVerificationBusy(true);
								try {
									await user.reload();
									await auth.currentUser?.getIdToken(true);
									if (!auth.currentUser?.emailVerified) setVerificationMessage("Email is still unverified. Click the link in your inbox or sign in with Google.");
								} finally {
									setVerificationBusy(false);
								}
							},
							className: "px-4 py-2.5 text-sm font-semibold text-gray-800 border border-gray-300 hover:bg-gray-100 rounded-md cursor-pointer",
							children: "Refresh Status"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => signOut(auth),
							className: "px-4 py-2.5 text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-md cursor-pointer",
							children: "Sign Out"
						})
					]
				})
			]
		})
	});
	if (!authorized) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "max-w-lg mx-auto px-4 py-16",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white border border-gray-200 rounded-xl p-8 text-center space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-12 h-12 rounded-full bg-red-50 text-red-700 flex items-center justify-center mx-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "w-6 h-6" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold text-gray-900",
					children: "Access Denied"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-gray-600",
					children: [
						"Signed in as",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-gray-900",
							children: user.email
						}),
						". Only verified ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold",
							children: ADMIN_EMAIL
						}),
						" ",
						"is authorized to access the KAJU COLLECTION Admin Panel."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-center gap-3 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onBackToStore,
						className: "px-4 py-2.5 text-sm font-semibold text-gray-800 border border-gray-300 hover:bg-gray-100 rounded-md cursor-pointer",
						children: "Return to Storefront"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => signOut(auth),
						className: "px-4 py-2.5 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md cursor-pointer",
						children: "Sign Out"
					})]
				})
			]
		})
	});
	const previewDiscount = calculateDiscountPercent(Number(prodOriginalPrice), Number(prodOfferPrice));
	const editStoreTabs = [
		{
			id: "products",
			label: "Dress Products",
			count: products.length
		},
		{
			id: "categories",
			label: "Categories",
			count: categories.length
		},
		{
			id: "banners",
			label: "Promo Banners",
			count: banners.length
		},
		{
			id: "coupons",
			label: "Discount Coupons",
			count: coupons.length
		}
	];
	const formatDate = (ts) => {
		if (!ts || typeof ts !== "object") return "Just now";
		const maybeTs = ts;
		if (typeof maybeTs.toDate === "function") return maybeTs.toDate().toLocaleString("en-IN", {
			day: "numeric",
			month: "short",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		});
		return "Recent";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-7 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-gray-200 pb-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold uppercase tracking-wider text-[#9f2089]",
						children: "Seller & Store Management"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1",
						children: "KAJU COLLECTION Admin Panel"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-gray-500 mt-0.5",
						children: ["Signed in as ", user.email]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								const next = !alertSoundEnabled;
								setAdminAlertEnabled(next);
								setAlertSoundEnabled(next);
								if (next) unlockAdminAudio();
								showFeedback("success", next ? "Order alert chime and vibration enabled." : "Order alert chime and vibration muted.");
							},
							"aria-pressed": alertSoundEnabled,
							className: `inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold border rounded-md transition-colors cursor-pointer ${alertSoundEnabled ? "bg-[#fdf2fa] border-[#f2c6ea] text-[#9f2089] hover:bg-[#fae6f5]" : "bg-gray-50 border-gray-300 text-gray-600 hover:bg-gray-100"}`,
							children: [alertSoundEnabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VolumeX, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: alertSoundEnabled ? "Order Alerts: ON" : "Order Alerts: Muted" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: async () => {
								unlockAdminAudio();
								const res = await triggerAdminNewOrderAlert(true);
								showFeedback("success", res.vibrated ? "Played KAJU order chime and triggered device vibration." : "Played KAJU order chime (vibration unavailable on this device/browser).");
							},
							className: "inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold text-gray-800 bg-white border border-gray-300 hover:bg-gray-50 rounded-md transition-colors cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, {
								className: "w-4 h-4 text-[#9f2089] shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Test Sound & Vibration" })]
						}),
						notifPermission === "default" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: async () => {
								try {
									const perm = await window.Notification.requestPermission();
									setNotifPermission(perm);
									showFeedback(perm === "granted" ? "success" : "error", perm === "granted" ? "Browser order notifications enabled." : "Browser notification permission was not granted.");
								} catch {
									setNotifPermission("unsupported");
								}
							},
							className: "inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold text-[#038D63] bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-md transition-colors cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Enable Browser Alerts" })]
						}),
						products.length === 0 && categories.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: handleSeedStarterCatalog,
							disabled: seeding,
							className: "inline-flex items-center gap-2 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-gray-800 bg-white border border-gray-300 hover:bg-gray-50 rounded-md transition-colors cursor-pointer disabled:opacity-60",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
								className: "w-4 h-4 text-[#9f2089]",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: seeding ? "Loading..." : "Load Starter Catalog" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onBackToStore,
							className: "px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-gray-900 hover:bg-gray-800 rounded-md transition-colors cursor-pointer",
							children: "View Storefront"
						})
					]
				})]
			}),
			statusMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "status",
				className: `px-4 py-3 rounded-lg border text-sm font-semibold ${statusMessage.type === "success" ? "bg-emerald-50 border-emerald-200 text-[#038D63]" : "bg-red-50 border-red-200 text-red-700"}`,
				children: statusMessage.text
			}),
			rulesSyncNeeded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs sm:text-sm font-bold text-amber-950",
						children: "Update Required in Firebase Console → Firestore Rules"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-amber-900 mt-1",
						children: [
							"Your Firebase project (",
							"kaju-collection-be1ca",
							") blocked this write because its published Firestore rules need the latest product schema (allowing per-size",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
								className: "font-mono font-bold",
								children: "sizeQuantities"
							}),
							")."
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setRulesSyncNeeded(false),
						"aria-label": "Dismiss rules notice",
						className: "p-1 text-amber-800 hover:text-amber-950 cursor-pointer shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: async () => {
							try {
								await navigator.clipboard.writeText("rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    // Global default-deny safety net\n    match /{document=**} {\n      allow read, write: if false;\n    }\n\n    function incoming() {\n      return request.resource.data;\n    }\n\n    function existing() {\n      return resource.data;\n    }\n\n    function isSignedIn() {\n      return request.auth != null &&\n        request.auth.token.firebase.sign_in_provider != 'anonymous';\n    }\n\n    function isAdmin() {\n      return isSignedIn() &&\n        request.auth.token.email_verified == true &&\n        request.auth.token.email != null &&\n        request.auth.token.email.lower() == 'kajucollection0@gmail.com';\n    }\n\n    function isValidId(id) {\n      return id is string &&\n        id.size() > 0 &&\n        id.size() <= 128 &&\n        id.matches('^[a-zA-Z0-9_\\\\-]+$');\n    }\n\n    function isSafeImageString(val) {\n      return val is string &&\n        val.size() > 0 &&\n        val.size() <= 750000 &&\n        (val.matches('(?i)^https?://[^\\\\s]+$') ||\n         val.matches('^/src/assets/[^\\\\s]+$') ||\n         val.matches('^data:image/(?i)(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$'));\n    }\n\n    function isValidCategoryData(data) {\n      return data.name is string &&\n        data.name.size() >= 1 &&\n        data.name.size() <= 80 &&\n        isSafeImageString(data.imageUrl);\n    }\n\n    function isValidBannerData(data) {\n      return data.title is string &&\n        data.title.size() >= 1 &&\n        data.title.size() <= 150 &&\n        isSafeImageString(data.imageUrl) &&\n        data.targetCategory is string &&\n        data.targetCategory.size() >= 1 &&\n        data.targetCategory.size() <= 80 &&\n        data.active is bool &&\n        (!('imageUrls' in data) || (\n          data.imageUrls is list &&\n          data.imageUrls.size() >= 1 &&\n          data.imageUrls.size() <= 4 &&\n          isSafeImageString(data.imageUrls[0])\n        ));\n    }\n\n    function isValidProductData(data) {\n      return data.category is string &&\n        data.category.size() >= 1 &&\n        data.category.size() <= 80 &&\n        data.title is string &&\n        data.title.size() >= 1 &&\n        data.title.size() <= 160 &&\n        data.originalPrice is number &&\n        data.originalPrice > 0 &&\n        data.originalPrice <= 500000 &&\n        data.offerPrice is number &&\n        data.offerPrice > 0 &&\n        data.offerPrice <= data.originalPrice &&\n        data.rating is number &&\n        data.rating >= 0 &&\n        data.rating <= 5 &&\n        isSafeImageString(data.imageUrl) &&\n        (!('imageUrls' in data) || (\n          data.imageUrls is list &&\n          data.imageUrls.size() >= 1 &&\n          data.imageUrls.size() <= 4 &&\n          isSafeImageString(data.imageUrls[0])\n        )) &&\n        (!('sizes' in data) || (\n          data.sizes is list &&\n          data.sizes.size() >= 1 &&\n          data.sizes.size() <= 4 &&\n          data.sizes.hasOnly(['S', 'M', 'L', 'XL'])\n        )) &&\n        (!('sizeQuantities' in data) || (\n          data.sizeQuantities is map &&\n          data.sizeQuantities.keys().hasOnly(['S', 'M', 'L', 'XL']) &&\n          (!('S' in data.sizeQuantities) || (data.sizeQuantities.S is number && data.sizeQuantities.S >= 0 && data.sizeQuantities.S <= 100000)) &&\n          (!('M' in data.sizeQuantities) || (data.sizeQuantities.M is number && data.sizeQuantities.M >= 0 && data.sizeQuantities.M <= 100000)) &&\n          (!('L' in data.sizeQuantities) || (data.sizeQuantities.L is number && data.sizeQuantities.L >= 0 && data.sizeQuantities.L <= 100000)) &&\n          (!('XL' in data.sizeQuantities) || (data.sizeQuantities.XL is number && data.sizeQuantities.XL >= 0 && data.sizeQuantities.XL <= 100000))\n        )) &&\n        (!('fabric' in data) || (data.fabric is string && data.fabric.size() <= 160)) &&\n        (!('aboutItem' in data) || (data.aboutItem is string && data.aboutItem.size() <= 1500)) &&\n        (!('description' in data) || (data.description is string && data.description.size() <= 1200)) &&\n        (!('reviewCount' in data) || (data.reviewCount is number && data.reviewCount >= 0 && data.reviewCount <= 1000000)) &&\n        (!('inStock' in data) || data.inStock is bool) &&\n        (!('stockQuantity' in data) || (data.stockQuantity is number && data.stockQuantity >= 0 && data.stockQuantity <= 100000));\n    }\n\n    function isValidCouponData(data) {\n      return data.code is string &&\n        data.code.size() >= 2 &&\n        data.code.size() <= 32 &&\n        data.code.matches('^[A-Z0-9_\\\\-]+$') &&\n        data.discountPercent is number &&\n        data.discountPercent >= 1 &&\n        data.discountPercent <= 95 &&\n        data.applicableCategory is string &&\n        data.applicableCategory.size() >= 1 &&\n        data.applicableCategory.size() <= 80 &&\n        (!('applicablePaymentMode' in data) ||\n          data.applicablePaymentMode in ['both', 'online_only', 'cod_only']);\n    }\n\n    function isValidNewOrder(data) {\n      return data.keys().hasAll([\n          'userId', 'customerName', 'phoneNumber', 'whatsappNumber',\n          'address', 'pinCode', 'paymentMode', 'items',\n          'subtotal', 'discountAmount', 'totalAmount', 'status', 'createdAt'\n        ]) &&\n        data.keys().hasOnly([\n          'userId', 'userEmail', 'customerName', 'phoneNumber', 'whatsappNumber',\n          'address', 'houseStreet', 'city', 'state', 'pinCode',\n          'paymentMode', 'items', 'subtotal', 'discountAmount', 'couponCode',\n          'totalAmount', 'status', 'labelNumber', 'invoiceNumber',\n          'lastUpdatedAt', 'deliveryHistory', 'createdAt'\n        ]) &&\n        data.userId is string &&\n        data.userId == request.auth.uid &&\n        (!('userEmail' in data) || data.userEmail == null || (\n          data.userEmail is string &&\n          data.userEmail.size() <= 160 &&\n          (request.auth.token.email == null || data.userEmail.lower() == request.auth.token.email.lower())\n        )) &&\n        data.status == 'Pending' &&\n        data.createdAt == request.time &&\n        data.customerName is string &&\n        data.customerName.size() >= 2 &&\n        data.customerName.size() <= 120 &&\n        data.phoneNumber is string &&\n        data.phoneNumber.matches('^[0-9]{10}$') &&\n        data.whatsappNumber is string &&\n        data.whatsappNumber.matches('^[0-9]{10}$') &&\n        data.address is string &&\n        data.address.size() >= 3 &&\n        data.address.size() <= 500 &&\n        (!('houseStreet' in data) || (data.houseStreet is string && data.houseStreet.size() <= 240)) &&\n        (!('city' in data) || (data.city is string && data.city.size() <= 80)) &&\n        (!('state' in data) || (data.state is string && data.state.size() <= 80)) &&\n        data.pinCode is string &&\n        data.pinCode.matches('^[0-9]{6}$') &&\n        data.paymentMode in ['Cash on Delivery', 'Pay Online via UPI', 'UPI'] &&\n        data.items is list &&\n        data.items.size() >= 1 &&\n        data.items.size() <= 50 &&\n        data.items[0] is map &&\n        data.subtotal is number &&\n        data.subtotal > 0 &&\n        data.subtotal <= 500000 &&\n        data.discountAmount is number &&\n        data.discountAmount >= 0 &&\n        data.discountAmount <= data.subtotal &&\n        (!('couponCode' in data) || data.couponCode == null || (data.couponCode is string && data.couponCode.size() <= 32)) &&\n        data.totalAmount is number &&\n        data.totalAmount >= 0 &&\n        data.totalAmount == data.subtotal - data.discountAmount &&\n        (!('deliveryHistory' in data) || (data.deliveryHistory is list && data.deliveryHistory.size() <= 20));\n    }\n\n    function isValidOrderUpdate(data, oldData) {\n      return data.userId == oldData.userId &&\n        data.createdAt == oldData.createdAt &&\n        data.status in ['Pending', 'Accepted', 'Rejected', 'Shipped', 'Delivered'] &&\n        data.diff(oldData).affectedKeys().hasOnly([\n          'status', 'trackingUrl', 'labelNumber', 'invoiceNumber',\n          'lastUpdatedAt', 'deliveryHistory', 'acceptedAt', 'shippedAt'\n        ]) &&\n        (!('trackingUrl' in data) || data.trackingUrl == null || (\n          data.trackingUrl is string &&\n          data.trackingUrl.size() <= 500 &&\n          data.trackingUrl.matches('(?i)^https?://[^\\\\s]+$')\n        )) &&\n        (!('deliveryHistory' in data) || (\n          data.deliveryHistory is list &&\n          data.deliveryHistory.size() <= 50\n        ));\n    }\n\n    function isValidReviewData(data) {\n      return isValidId(data.orderId) &&\n        isValidId(data.productId) &&\n        data.productTitle is string &&\n        data.productTitle.size() >= 1 &&\n        data.productTitle.size() <= 160 &&\n        data.userId is string &&\n        data.userId == request.auth.uid &&\n        data.customerName is string &&\n        data.customerName.size() >= 1 &&\n        data.customerName.size() <= 120 &&\n        data.rating is number &&\n        data.rating >= 1 &&\n        data.rating <= 5 &&\n        (!('comment' in data) || (data.comment is string && data.comment.size() <= 600));\n    }\n\n    match /categories/{categoryId} {\n      allow get: if isValidId(categoryId);\n      allow list: if true;\n      allow create: if isAdmin() &&\n        isValidId(categoryId) &&\n        incoming().keys().hasAll(['name', 'imageUrl', 'createdAt']) &&\n        incoming().keys().hasOnly(['name', 'imageUrl', 'createdAt']) &&\n        incoming().createdAt == request.time &&\n        isValidCategoryData(incoming());\n      allow update: if isAdmin() &&\n        isValidId(categoryId) &&\n        isValidCategoryData(incoming()) &&\n        incoming().diff(existing()).affectedKeys().hasOnly(['name', 'imageUrl']);\n      allow delete: if isAdmin() && isValidId(categoryId);\n    }\n\n    match /banners/{bannerId} {\n      allow get: if isValidId(bannerId);\n      allow list: if true;\n      allow create: if isAdmin() &&\n        isValidId(bannerId) &&\n        incoming().keys().hasAll(['title', 'imageUrl', 'targetCategory', 'active', 'createdAt']) &&\n        incoming().keys().hasOnly(['title', 'imageUrl', 'imageUrls', 'targetCategory', 'active', 'createdAt']) &&\n        incoming().createdAt == request.time &&\n        isValidBannerData(incoming());\n      allow update: if isAdmin() &&\n        isValidId(bannerId) &&\n        isValidBannerData(incoming()) &&\n        incoming().diff(existing()).affectedKeys().hasOnly([\n          'title', 'imageUrl', 'imageUrls', 'targetCategory', 'active'\n        ]);\n      allow delete: if isAdmin() && isValidId(bannerId);\n    }\n\n    match /products/{productId} {\n      allow get: if isValidId(productId);\n      allow list: if true;\n      allow create: if isAdmin() &&\n        isValidId(productId) &&\n        incoming().keys().hasAll([\n          'category', 'title', 'originalPrice', 'offerPrice', 'rating', 'imageUrl', 'createdAt'\n        ]) &&\n        incoming().keys().hasOnly([\n          'category', 'title', 'originalPrice', 'offerPrice', 'rating',\n          'imageUrl', 'imageUrls', 'sizes', 'sizeQuantities', 'fabric', 'aboutItem', 'description',\n          'reviewCount', 'inStock', 'stockQuantity', 'createdAt'\n        ]) &&\n        incoming().createdAt == request.time &&\n        isValidProductData(incoming());\n      allow update: if isAdmin() &&\n        isValidId(productId) &&\n        isValidProductData(incoming()) &&\n        incoming().diff(existing()).affectedKeys().hasOnly([\n          'category', 'title', 'originalPrice', 'offerPrice', 'rating',\n          'imageUrl', 'imageUrls', 'sizes', 'sizeQuantities', 'fabric', 'aboutItem', 'description',\n          'reviewCount', 'inStock', 'stockQuantity'\n        ]);\n      allow delete: if isAdmin() && isValidId(productId);\n    }\n\n    match /coupons/{couponId} {\n      allow get: if isValidId(couponId);\n      allow list: if true;\n      allow create: if isAdmin() &&\n        isValidId(couponId) &&\n        incoming().keys().hasAll(['code', 'discountPercent', 'applicableCategory', 'createdAt']) &&\n        incoming().keys().hasOnly([\n          'code', 'discountPercent', 'applicableCategory', 'applicablePaymentMode', 'createdAt'\n        ]) &&\n        incoming().createdAt == request.time &&\n        isValidCouponData(incoming());\n      allow update: if isAdmin() &&\n        isValidId(couponId) &&\n        isValidCouponData(incoming()) &&\n        incoming().diff(existing()).affectedKeys().hasOnly([\n          'code', 'discountPercent', 'applicableCategory', 'applicablePaymentMode'\n        ]);\n      allow delete: if isAdmin() && isValidId(couponId);\n    }\n\n    match /orders/{orderId} {\n      allow create: if isSignedIn() &&\n        isValidId(orderId) &&\n        isValidNewOrder(incoming());\n      allow get: if isSignedIn() &&\n        isValidId(orderId) &&\n        (isAdmin() || existing().userId == request.auth.uid);\n      allow list: if isSignedIn() &&\n        (isAdmin() || existing().userId == request.auth.uid);\n      allow update: if isAdmin() &&\n        isValidId(orderId) &&\n        isValidOrderUpdate(incoming(), existing());\n      allow delete: if isAdmin() && isValidId(orderId);\n    }\n\n    match /reviews/{reviewId} {\n      allow get: if isValidId(reviewId);\n      allow list: if true;\n      allow create: if isSignedIn() &&\n        isValidId(reviewId) &&\n        incoming().keys().hasAll([\n          'orderId', 'productId', 'productTitle', 'userId',\n          'customerName', 'rating', 'createdAt'\n        ]) &&\n        incoming().keys().hasOnly([\n          'orderId', 'productId', 'productTitle', 'userId',\n          'customerName', 'rating', 'comment', 'createdAt'\n        ]) &&\n        incoming().createdAt == request.time &&\n        isValidReviewData(incoming()) &&\n        exists(/databases/$(database)/documents/orders/$(incoming().orderId)) &&\n        get(/databases/$(database)/documents/orders/$(incoming().orderId)).data.userId == request.auth.uid &&\n        get(/databases/$(database)/documents/orders/$(incoming().orderId)).data.status == 'Delivered';\n      allow update: if false;\n      allow delete: if isAdmin() && isValidId(reviewId);\n    }\n  }\n}\n");
								setCopiedRules(true);
								window.setTimeout(() => setCopiedRules(false), 3e3);
							} catch {}
						},
						className: "inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md cursor-pointer",
						children: [copiedRules ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copiedRules ? "Copied Latest Firestore Rules!" : "Copy Latest Firestore Rules" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: `https://console.firebase.google.com/project/kaju-collection-be1ca/firestore/rules`,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-amber-950 bg-white border border-amber-400 hover:bg-amber-100 rounded-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Firebase Rules & Publish" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" })]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 sm:inline-flex gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setAdminSection("orders"),
					className: `inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-xs sm:text-sm font-bold rounded-xl border transition-colors cursor-pointer ${adminSection === "orders" ? "bg-[#9f2089] border-[#9f2089] text-white shadow-xs" : "bg-white border-gray-200 text-gray-800 hover:bg-gray-50"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {
							className: "w-4 h-4 shrink-0",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Orders Management" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `tabular-nums text-xs ${adminSection === "orders" ? "text-white/85" : "text-gray-500"}`,
							children: [
								"(",
								orders.length,
								")"
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setAdminSection("edit_store"),
					className: `inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[46px] text-xs sm:text-sm font-bold rounded-xl border transition-colors cursor-pointer ${adminSection === "edit_store" ? "bg-[#9f2089] border-[#9f2089] text-white shadow-xs" : "bg-white border-gray-200 text-gray-800 hover:bg-gray-50"}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, {
						className: "w-4 h-4 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit Store" })]
				})]
			}),
			adminSection === "edit_store" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-gray-200",
				children: editStoreTabs.map((tab) => {
					const active = activeTab === tab.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveTab(tab.id),
						className: `inline-flex items-center gap-2 px-4 py-2 min-h-[38px] text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${active ? "bg-[#fdf2fa] text-[#9f2089] border border-[#9f2089]" : "bg-white text-gray-800 border border-gray-200 hover:bg-gray-50"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tab.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `tabular-nums text-xs ${active ? "text-[#9f2089]" : "text-gray-500"}`,
							children: [
								"(",
								tab.count,
								")"
							]
						})]
					}, tab.id);
				})
			}),
			adminSection === "edit_store" && activeTab === "categories" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSaveCategory,
					className: "lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, {
									className: "w-5 h-5 text-[#9f2089]",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-bold text-gray-900",
									children: editingCategoryId ? "Edit Category" : "Add Category"
								})]
							}), editingCategoryId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: resetCategoryForm,
								className: "text-xs font-semibold text-gray-500 hover:text-gray-800 underline cursor-pointer",
								children: "Cancel Edit"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "cat-name",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: "Category Name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "cat-name",
							type: "text",
							required: true,
							value: catName,
							onChange: (e) => setCatName(e.target.value),
							placeholder: "e.g., Kurtis & Anarkalis",
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "cat-image",
										className: "block text-xs font-semibold text-gray-700",
										children: "Category Image"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-semibold text-[#9f2089]",
										children: "Best Ratio: 1:1 Square"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#fdf2fa] border border-[#f2c6ea] rounded-lg px-3 py-2 text-[11px] text-gray-700",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-[#9f2089]",
											children: "Recommended Image Ratio: 1:1 Square"
										}),
										" ",
										"(e.g., 500×500 px) — displayed in a circular category icon on the storefront."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "cat-image",
									type: "url",
									value: catImageUrl.startsWith("data:") ? "" : catImageUrl,
									onChange: (e) => setCatImageUrl(e.target.value),
									placeholder: "Paste image URL (https://example.com/category.jpg)",
									className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: catFileInputRef,
									type: "file",
									accept: "image/*",
									onChange: handleManualCategoryImageUpload,
									className: "hidden"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: uploadingCategoryImage,
									onClick: () => catFileInputRef.current?.click(),
									className: "w-full py-2.5 px-4 min-h-[42px] inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 bg-[#F8F8FA] hover:bg-gray-100 border border-dashed border-gray-300 hover:border-[#9f2089] disabled:opacity-50 rounded-md transition-colors cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
										className: "w-4 h-4 text-[#9f2089]",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: uploadingCategoryImage ? "Compressing Image..." : catImageUrl ? "Change Uploaded Category Image" : "Upload Category Image Manually" })]
								})] }),
								catImageUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-3 bg-[#F8F8FA] border border-gray-200 rounded-lg p-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-14 h-14 rounded-full overflow-hidden border border-[#f2c6ea] bg-white shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
												src: catImageUrl,
												alt: catName || "Category preview",
												className: "w-full h-full object-cover"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold text-gray-900",
												children: "Storefront Circular Preview"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-gray-500 truncate",
												children: catImageUrl.startsWith("data:") ? "Uploaded image ready" : catImageUrl
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setCatImageUrl(""),
										"aria-label": "Remove category image",
										className: "p-1.5 text-gray-400 hover:text-red-600 rounded-md cursor-pointer shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: savingCat || uploadingCategoryImage,
							className: "w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: savingCat ? "Saving..." : editingCategoryId ? "Save Category Changes" : "Add Category" })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-7 bg-white border border-gray-200 rounded-xl p-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xl font-bold text-gray-900",
						children: "Existing Categories"
					}), categories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-gray-500",
						children: "No categories added yet. Create your first dress category on the left."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-gray-200",
						children: categories.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-3 flex items-center justify-between gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-12 h-12 rounded-full overflow-hidden bg-gray-100 shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
										src: cat.imageUrl,
										alt: cat.name,
										className: "w-full h-full object-cover"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-gray-900 truncate",
										children: cat.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500 truncate",
										children: cat.imageUrl.startsWith("data:") ? "Uploaded image" : cat.imageUrl
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleStartEditCategory(cat),
									"aria-label": `Edit category ${cat.name}`,
									className: "p-2 text-gray-400 hover:text-[#9f2089] rounded-md cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-4 h-4" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										if (editingCategoryId === cat.id) resetCategoryForm();
										handleDeleteDoc("categories", cat.id, cat.name);
									},
									"aria-label": `Delete category ${cat.name}`,
									className: "p-2 text-gray-400 hover:text-red-600 rounded-md cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
								})]
							})]
						}, cat.id))
					})]
				})]
			}),
			adminSection === "edit_store" && activeTab === "banners" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSaveBanner,
					className: "lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, {
									className: "w-5 h-5 text-[#9f2089]",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-bold text-gray-900",
									children: editingBannerId ? "Edit Promotional Banner" : "Add Promotional Banner"
								})]
							}), editingBannerId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: resetBannerForm,
								className: "text-xs font-semibold text-gray-500 hover:text-gray-800 underline cursor-pointer",
								children: "Cancel Edit"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "banner-title",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: "Banner Title"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "banner-title",
							type: "text",
							required: true,
							value: bannerTitle,
							onChange: (e) => setBannerTitle(e.target.value),
							placeholder: "e.g., Festive Anarkali Edit — Flat 30% Off",
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										htmlFor: "banner-image",
										className: "block text-xs font-semibold text-gray-700",
										children: [
											"Banner Images (",
											bannerImages.length,
											"/4)"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-semibold text-[#9f2089]",
										children: "Best Ratio: 21:8 Wide (auto-slides up to 4)"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#fdf2fa] border border-[#f2c6ea] rounded-lg px-3 py-2 text-[11px] text-gray-700 leading-relaxed",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-[#9f2089]",
											children: "Recommended Banner Ratio: 21:8 Wide"
										}),
										" ",
										"(e.g., ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: "1600×610 px"
										}),
										" or",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: "1280×488 px"
										}),
										") — shows full width on desktop; keep key subject centered for",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: "4:3"
										}),
										" mobile view."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "banner-image",
										type: "url",
										value: bannerImageUrl,
										onChange: (e) => setBannerImageUrl(e.target.value),
										onKeyDown: (e) => {
											if (e.key === "Enter" && bannerImageUrl.trim()) {
												e.preventDefault();
												handleAddBannerImageUrl();
											}
										},
										placeholder: "https://example.com/banner.jpg",
										disabled: bannerImages.length >= 4,
										className: "flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089] disabled:opacity-60"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleAddBannerImageUrl,
										disabled: !bannerImageUrl.trim() || bannerImages.length >= 4,
										className: "px-3.5 py-2 text-xs font-bold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] disabled:opacity-40 rounded-md whitespace-nowrap cursor-pointer",
										children: "Add URL"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: bannerFileInputRef,
									type: "file",
									accept: "image/*",
									multiple: true,
									onChange: handleManualBannerImageUpload,
									className: "hidden"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: uploadingBannerImages || bannerImages.length >= 4,
									onClick: () => bannerFileInputRef.current?.click(),
									className: "w-full py-2.5 px-4 min-h-[42px] inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 bg-[#F8F8FA] hover:bg-gray-100 border border-dashed border-gray-300 hover:border-[#9f2089] disabled:opacity-50 rounded-md transition-colors cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
										className: "w-4 h-4 text-[#9f2089]",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: uploadingBannerImages ? "Compressing Banner Images..." : bannerImages.length >= 4 ? "4 / 4 Banner Images Added" : `Upload Banner Images (${4 - bannerImages.length} left)` })]
								})] }),
								bannerImages.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-2 gap-2 pt-1",
									children: bannerImages.map((imgSrc, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative aspect-video rounded-md overflow-hidden border border-gray-200 bg-gray-100 group",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
												src: imgSrc,
												alt: `Banner preview ${idx + 1}`,
												className: "w-full h-full object-cover object-center"
											}),
											idx === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "absolute bottom-1 left-1 px-1.5 py-0.5 text-[10px] font-bold bg-[#9f2089] text-white rounded-xs",
												children: "Slide 1"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleSetPrimaryBannerImage(idx),
												className: "absolute bottom-1 left-1 px-1.5 py-0.5 text-[10px] font-semibold bg-black/70 text-white rounded-xs opacity-90 hover:opacity-100 cursor-pointer",
												children: "Make Slide 1"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleRemoveBannerImage(idx),
												"aria-label": `Remove banner image ${idx + 1}`,
												className: "absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3 h-3" })
											})
										]
									}, `${imgSrc.slice(0, 24)}-${idx}`))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "banner-category",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: "Target Category"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "banner-category",
							value: bannerTargetCategory,
							onChange: (e) => setBannerTargetCategory(e.target.value),
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All Collections"
							}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c.name,
								children: c.name
							}, c.id))]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2.5 text-sm text-gray-800 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: bannerActive,
								onChange: (e) => setBannerActive(e.target.checked),
								className: "w-4 h-4 accent-[#9f2089] rounded"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Active on Storefront" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: savingBanner || uploadingBannerImages,
							className: "w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: savingBanner ? "Saving..." : editingBannerId ? "Save Banner Changes" : "Add Banner" })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-7 bg-white border border-gray-200 rounded-xl p-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xl font-bold text-gray-900",
						children: "Promotional Banners"
					}), banners.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-gray-500",
						children: "No promotional banners added yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-3",
						children: banners.map((b) => {
							const imgs = getBannerImages(b);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "border border-gray-200 rounded-lg p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative w-24 h-14 rounded-md overflow-hidden bg-gray-100 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
											src: imgs[0] || b.imageUrl,
											alt: b.title,
											className: "w-full h-full object-cover"
										}), imgs.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "absolute bottom-1 right-1 px-1.5 py-0.5 text-[10px] font-bold bg-black/75 text-white rounded-xs",
											children: [imgs.length, " slides"]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold text-gray-900 truncate",
											children: b.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-gray-500 mt-0.5",
											children: [
												"Target: ",
												b.targetCategory || "all",
												" ·",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: b.active ? "text-[#038D63] font-semibold" : "text-gray-500",
													children: b.active ? "Active" : "Hidden"
												})
											]
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 shrink-0",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleToggleBannerActive(b),
											className: "px-3 py-1.5 text-xs font-semibold border border-gray-300 bg-gray-50 hover:bg-gray-100 rounded-md cursor-pointer",
											children: b.active ? "Pause" : "Activate"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleStartEditBanner(b),
											"aria-label": `Edit banner ${b.title}`,
											className: "p-2 text-gray-400 hover:text-[#9f2089] rounded-md cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-4 h-4" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												if (editingBannerId === b.id) resetBannerForm();
												handleDeleteDoc("banners", b.id, b.title);
											},
											"aria-label": `Delete banner ${b.title}`,
											className: "p-2 text-gray-400 hover:text-red-600 rounded-md cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
										})
									]
								})]
							}, b.id);
						})
					})]
				})]
			}),
			adminSection === "edit_store" && activeTab === "products" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSaveProduct,
					className: "lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {
									className: "w-5 h-5 text-[#9f2089]",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-bold text-gray-900",
									children: editingProductId ? "Edit Dress Product" : "Add Dress Product"
								})]
							}), editingProductId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: resetProductForm,
								className: "inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-gray-900 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cancel" })]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-medium text-gray-500",
							children: [
								"All fields marked ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-red-500 font-bold",
									children: "*"
								}),
								" ",
								"are mandatory."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: "prod-category",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: ["Category ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-red-500",
								children: "*"
							})]
						}), categories.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							id: "prod-category",
							required: true,
							value: prodCategory,
							onChange: (e) => setProdCategory(e.target.value),
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]",
							children: categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c.name,
								children: c.name
							}, c.id))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "prod-category",
							type: "text",
							required: true,
							value: prodCategory,
							onChange: (e) => setProdCategory(e.target.value),
							placeholder: "Add a category first or type name",
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: "prod-title",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: ["Dress Title ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-red-500",
								children: "*"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "prod-title",
							type: "text",
							required: true,
							value: prodTitle,
							onChange: (e) => setProdTitle(e.target.value),
							placeholder: "e.g., Mulberry Silk Embroidered Kurti Gown",
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								htmlFor: "prod-orig-price",
								className: "block text-xs font-semibold text-gray-700 mb-1",
								children: ["Original Price (₹) ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-red-500",
									children: "*"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "prod-orig-price",
								type: "number",
								min: 1,
								required: true,
								value: prodOriginalPrice,
								onChange: (e) => setProdOriginalPrice(e.target.value),
								placeholder: "2499",
								className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								htmlFor: "prod-offer-price",
								className: "block text-xs font-semibold text-gray-700 mb-1",
								children: ["Offer Price (₹) ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-red-500",
									children: "*"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "prod-offer-price",
								type: "number",
								min: 1,
								required: true,
								value: prodOfferPrice,
								onChange: (e) => setProdOfferPrice(e.target.value),
								placeholder: "1499",
								className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
							})] })]
						}),
						previewDiscount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-bold text-[#038D63] tabular-nums",
							children: [
								"Auto-calculated discount: ",
								previewDiscount,
								"% OFF"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5 bg-[#F8F8FA] border border-gray-200 rounded-lg p-3.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block text-xs font-semibold text-gray-800",
										children: [
											"Sizes & Stock Quantity (S, M, L, XL)",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-red-500",
												children: "*"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setProdSizes([...DRESS_SIZES]),
										className: "text-[11px] font-semibold text-[#9f2089] hover:underline cursor-pointer",
										children: "Select All"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-4 gap-2",
									children: DRESS_SIZES.map((size) => {
										const selected = prodSizes.includes(size);
										const qtyActive = selected && prodInStock;
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleToggleProductSize(size),
												"aria-pressed": selected,
												className: `h-10 text-xs font-bold rounded-md border transition-colors cursor-pointer ${selected ? "bg-[#fdf2fa] border-[#9f2089] text-[#9f2089]" : "bg-white border-gray-300 text-gray-600 hover:border-gray-400"}`,
												children: size
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												htmlFor: `prod-size-qty-${size}`,
												className: "block text-[10px] font-bold text-gray-700 text-center mb-0.5",
												children: [
													size,
													" Qty",
													" ",
													qtyActive && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-red-500",
														children: "*"
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												id: `prod-size-qty-${size}`,
												type: "number",
												min: qtyActive ? 1 : 0,
												max: 1e5,
												required: qtyActive,
												disabled: !qtyActive,
												value: qtyActive ? prodSizeQuantities[size] : "",
												onChange: (e) => setProdSizeQuantities((prev) => ({
													...prev,
													[size]: e.target.value
												})),
												placeholder: qtyActive ? "Qty *" : "—",
												className: `w-full px-2 py-2 text-xs text-center font-bold rounded-md border tabular-nums focus:outline-none ${qtyActive ? "bg-white border-gray-300 text-gray-900 focus:border-[#9f2089]" : "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"}`
											})] })]
										}, size);
									})
								}),
								prodSizes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-semibold text-red-600",
									children: "Select at least 1 size (S, M, L, or XL) and fill its quantity."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-gray-600",
									children: "Enter mandatory stock quantity in the box below each selected size."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										htmlFor: "prod-image",
										className: "block text-xs font-semibold text-gray-700",
										children: [
											"Dress Images (",
											prodImages.length,
											"/4)",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-red-500",
												children: "*"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[11px] font-semibold text-[#9f2089]",
										children: "Best Ratio: 3:4 Portrait (Min 1 required)"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#fdf2fa] border border-[#f2c6ea] rounded-lg px-3 py-2 text-[11px] text-gray-700 leading-relaxed",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-[#9f2089]",
											children: "Recommended Product Image Ratio: 3:4 Portrait"
										}),
										" ",
										"(e.g., ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: "900×1200 px"
										}),
										" or",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: "750×1000 px"
										}),
										") — displays full dress silhouette cleanly on product cards and detail pages."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "prod-image",
										type: "url",
										value: prodImageUrl,
										onChange: (e) => setProdImageUrl(e.target.value),
										onKeyDown: (e) => {
											if (e.key === "Enter" && prodImageUrl.trim()) {
												e.preventDefault();
												handleAddImageUrl();
											}
										},
										placeholder: "https://example.com/dress.jpg",
										disabled: prodImages.length >= 4,
										className: "flex-1 min-w-0 px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089] disabled:opacity-60"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleAddImageUrl,
										disabled: !prodImageUrl.trim() || prodImages.length >= 4,
										className: "px-3.5 py-2 text-xs font-bold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] disabled:opacity-40 rounded-md whitespace-nowrap cursor-pointer",
										children: "Add URL"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: fileInputRef,
									type: "file",
									accept: "image/*",
									multiple: true,
									onChange: handleManualImageUpload,
									className: "hidden"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: uploadingImages || prodImages.length >= 4,
									onClick: () => fileInputRef.current?.click(),
									className: "w-full py-2.5 px-4 min-h-[42px] inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-gray-800 bg-[#F8F8FA] hover:bg-gray-100 border border-dashed border-gray-300 hover:border-[#9f2089] disabled:opacity-50 rounded-md transition-colors cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
										className: "w-4 h-4 text-[#9f2089]",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: uploadingImages ? "Compressing Images..." : prodImages.length >= 4 ? "4 / 4 Images Added" : `Upload Images Manually (${4 - prodImages.length} left)` })]
								})] }),
								prodImages.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-4 gap-2 pt-1",
									children: prodImages.map((imgSrc, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative aspect-[3/4] rounded-md overflow-hidden border border-gray-200 bg-gray-100 group",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
												src: imgSrc,
												alt: `Dress preview ${idx + 1}`,
												className: "w-full h-full object-cover object-top"
											}),
											idx === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "absolute bottom-1 left-1 px-1.5 py-0.5 text-[10px] font-bold bg-[#9f2089] text-white rounded-xs",
												children: "Main"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleSetPrimaryProductImage(idx),
												className: "absolute bottom-1 left-1 px-1.5 py-0.5 text-[10px] font-semibold bg-black/70 text-white rounded-xs opacity-90 hover:opacity-100 cursor-pointer",
												children: "Set Main"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleRemoveProductImage(idx),
												"aria-label": `Remove image ${idx + 1}`,
												className: "absolute top-1 right-1 w-5 h-5 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3 h-3" })
											})
										]
									}, `${imgSrc.slice(0, 24)}-${idx}`))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: "prod-fabric",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: ["Fabric / Material ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-red-500",
								children: "*"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "prod-fabric",
							type: "text",
							required: true,
							value: prodFabric,
							onChange: (e) => setProdFabric(e.target.value),
							placeholder: "e.g., Pure Rayon Cotton / Georgette",
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: "prod-about-item",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: ["About this item ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-red-500",
								children: "*"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							id: "prod-about-item",
							rows: 3,
							required: true,
							value: prodAboutItem,
							onChange: (e) => setProdAboutItem(e.target.value),
							placeholder: "Enter key highlights (one bullet per line), e.g.\nSoft breathable cotton lining for all-day wear\nIntricate zari neckline detailing",
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: "prod-description",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: [
								"Description & Styling Notes",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-red-500",
									children: "*"
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							id: "prod-description",
							rows: 3,
							required: true,
							value: prodDescription,
							onChange: (e) => setProdDescription(e.target.value),
							placeholder: "Highlight fit, embroidery, lining, and occasion details...",
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#F8F8FA] border border-gray-200 rounded-lg p-3.5 space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-semibold text-gray-700",
									children: ["Stock Availability ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-red-500",
										children: "*"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setProdInStock(true),
										className: `px-3 py-1 text-xs font-bold rounded-md border transition-colors cursor-pointer ${prodInStock ? "bg-emerald-50 border-emerald-400 text-[#038D63]" : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"}`,
										children: "In Stock"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setProdInStock(false),
										className: `px-3 py-1 text-xs font-bold rounded-md border transition-colors cursor-pointer ${!prodInStock ? "bg-red-50 border-red-400 text-red-700" : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"}`,
										children: "Out of Stock"
									})]
								})]
							}), prodInStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 text-xs bg-white border border-gray-200 rounded-md px-3 py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-gray-600",
									children: "Total Stock (from S / M / L / XL):"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-extrabold text-[#038D63] tabular-nums",
									children: [computedTotalStock, " units"]
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-red-700",
								children: "This product will show as Out of Stock on the storefront."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: savingProduct,
							className: "w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer",
							children: editingProductId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: savingProduct ? "Updating..." : "Save Changes" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: savingProduct ? "Publishing..." : "Add Dress Product" })] })
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-7 bg-white border border-gray-200 rounded-xl p-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-xl font-bold text-gray-900",
						children: [
							"Catalog Products (",
							products.length,
							")"
						]
					}), products.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-gray-500",
						children: "No dresses in catalog yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-gray-200",
						children: products.map((p) => {
							const outOfStock = isProductOutOfStock(p);
							const isPromptOpen = stockPromptProductId === p.id;
							const isUpdatingStock = updatingStockProductId === p.id;
							const productReviews = reviews.filter((r) => r.productId === p.id);
							const realReviewCount = productReviews.length;
							const realAvgRating = realReviewCount > 0 ? productReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / realReviewCount : 0;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-3.5 space-y-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3.5 min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "w-12 h-16 rounded-md overflow-hidden bg-gray-100 shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
												src: p.imageUrl,
												alt: p.title,
												className: "w-full h-full object-cover object-top"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs font-medium text-gray-500",
													children: [
														p.category,
														" ·",
														" ",
														realReviewCount > 0 ? `${realAvgRating.toFixed(1)} ★ (${realReviewCount} ${realReviewCount === 1 ? "rating" : "ratings"})` : "No ratings yet",
														p.fabric ? ` · ${p.fabric}` : "",
														" · Sizes:",
														" ",
														p.sizeQuantities ? getProductSizes(p).map((s) => `${s}:${p.sizeQuantities?.[s] ?? 0}`).join(", ") : getProductSizes(p).join(", ")
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm font-semibold text-gray-900 truncate",
													children: p.title
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap items-center gap-2 mt-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs tabular-nums text-gray-900",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "font-bold",
																children: formatINR(p.offerPrice)
															}),
															" ",
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "line-through text-gray-400",
																children: formatINR(p.originalPrice)
															})
														]
													}), outOfStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "inline-flex items-center px-2 py-0.5 text-[11px] font-bold rounded bg-red-50 border border-red-200 text-red-700",
														children: "Out of Stock"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "inline-flex items-center px-2 py-0.5 text-[11px] font-bold rounded bg-emerald-50 border border-emerald-200 text-[#038D63] tabular-nums",
														children: typeof p.stockQuantity === "number" ? `In Stock · ${p.stockQuantity} qty` : "In Stock"
													})]
												})
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-1.5 shrink-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: isUpdatingStock,
												onClick: () => handleOpenInStockPrompt(p),
												className: `px-2.5 py-1.5 text-xs font-bold rounded-md border transition-colors cursor-pointer disabled:opacity-50 ${!outOfStock ? "bg-emerald-50 border-emerald-400 text-[#038D63]" : "bg-white border-gray-300 text-gray-700 hover:border-[#038D63] hover:text-[#038D63]"}`,
												children: "In Stock"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: isUpdatingStock || outOfStock,
												onClick: () => handleMarkProductOutOfStock(p),
												className: `px-2.5 py-1.5 text-xs font-bold rounded-md border transition-colors disabled:opacity-60 ${outOfStock ? "bg-red-50 border-red-400 text-red-700 cursor-default" : "bg-white border-gray-300 text-gray-700 hover:border-red-500 hover:text-red-600 cursor-pointer"}`,
												children: "Out of Stock"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleStartEditProduct(p),
												"aria-label": `Edit product ${p.title}`,
												className: "p-2 text-gray-500 hover:text-[#9f2089] rounded-md cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-4 h-4" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleDeleteDoc("products", p.id, p.title),
												"aria-label": `Delete product ${p.title}`,
												className: "p-2 text-gray-400 hover:text-red-600 rounded-md cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
											})
										]
									})]
								}), isPromptOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-[#F8F8FA] border border-[#f2c6ea] rounded-lg p-3.5 space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "block text-xs font-bold text-gray-800",
											children: [
												"Enter stock quantity per size for “",
												p.title,
												"” ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-red-500",
													children: "*"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-4 gap-2",
											children: getProductSizes(p).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-col gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "h-8 flex items-center justify-center text-xs font-bold rounded-md bg-[#fdf2fa] border border-[#9f2089] text-[#9f2089]",
													children: s
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: `restock-qty-${p.id}-${s}`,
													type: "number",
													min: 1,
													max: 1e5,
													required: true,
													value: stockPromptSizeQtys[s],
													onChange: (e) => {
														setStockPromptSizeQtys((prev) => ({
															...prev,
															[s]: e.target.value
														}));
														if (stockPromptError) setStockPromptError(null);
													},
													placeholder: "Qty *",
													className: "w-full px-2 py-1.5 text-xs text-center font-bold bg-white border border-gray-300 rounded-md tabular-nums focus:outline-none focus:border-[#9f2089]"
												})]
											}, s))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: isUpdatingStock,
												onClick: () => handleConfirmInStockQuantity(p),
												className: "px-4 py-2 min-h-[36px] text-xs font-bold text-white bg-[#038D63] hover:bg-[#027350] disabled:opacity-60 rounded-md whitespace-nowrap cursor-pointer",
												children: isUpdatingStock ? "Saving..." : "Move to In Stock"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setStockPromptProductId(null);
													setStockPromptSizeQtys({
														S: "",
														M: "",
														L: "",
														XL: ""
													});
													setStockPromptError(null);
												},
												className: "px-3 py-2 min-h-[36px] text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md cursor-pointer",
												children: "Cancel"
											})]
										}),
										stockPromptError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold text-red-600",
											children: stockPromptError
										})
									]
								})]
							}, p.id);
						})
					})]
				})]
			}),
			adminSection === "edit_store" && activeTab === "coupons" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleAddCoupon,
					className: "lg:col-span-5 bg-white border border-gray-200 rounded-xl p-6 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
								className: "w-5 h-5 text-[#9f2089]",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-bold text-gray-900",
								children: "Add Discount Coupon"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "coupon-code",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: "Coupon Code"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "coupon-code",
							type: "text",
							required: true,
							value: couponCode,
							onChange: (e) => setCouponCode(e.target.value.toUpperCase()),
							placeholder: "e.g., FESTIVE20",
							className: "w-full px-3.5 py-2.5 text-sm uppercase bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "coupon-discount",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: "Discount Percentage (%)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "coupon-discount",
							type: "number",
							min: 1,
							max: 95,
							required: true,
							value: couponDiscount,
							onChange: (e) => setCouponDiscount(e.target.value),
							placeholder: "20",
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "coupon-category",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: "Applicable Category"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "coupon-category",
							value: couponCategory,
							onChange: (e) => setCouponCategory(e.target.value),
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "all (All Dresses)"
							}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c.name,
								children: c.name
							}, c.id))]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "coupon-payment-mode",
							className: "block text-xs font-semibold text-gray-700 mb-1",
							children: "Valid Payment Method"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							id: "coupon-payment-mode",
							value: couponPaymentMode,
							onChange: (e) => setCouponPaymentMode(e.target.value),
							className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:bg-white focus:border-[#9f2089]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "both",
									children: "Both (Online UPI & Cash on Delivery)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "online_only",
									children: "Online Payment Only (UPI)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "cod_only",
									children: "Cash on Delivery Only (COD)"
								})
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: savingCoupon,
							className: "w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: savingCoupon ? "Creating..." : "Create Coupon" })]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-7 bg-white border border-gray-200 rounded-xl p-6 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xl font-bold text-gray-900",
						children: "Active Coupons"
					}), coupons.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-gray-500",
						children: "No discount coupons created yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-gray-200",
						children: coupons.map((cp) => {
							const payLabel = cp.applicablePaymentMode === "online_only" ? "Online Payment Only (UPI)" : cp.applicablePaymentMode === "cod_only" ? "Cash on Delivery Only" : "Both (Online & COD)";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-3 flex items-center justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-bold text-gray-900 font-mono",
									children: cp.code
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-gray-500 tabular-nums",
									children: [
										cp.discountPercent,
										"% off · Category:",
										" ",
										cp.applicableCategory,
										" · ",
										payLabel
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => handleDeleteDoc("coupons", cp.id, cp.code),
									"aria-label": `Delete coupon ${cp.code}`,
									className: "p-2 text-gray-400 hover:text-red-600 rounded-md cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
								})]
							}, cp.id);
						})
					})]
				})]
			}),
			adminSection === "orders" && (() => {
				const orderSectionTabs = [
					{
						id: "All",
						label: "All Orders",
						count: orders.length
					},
					{
						id: "Pending",
						label: "Pending",
						count: orders.filter((o) => o.status === "Pending").length
					},
					{
						id: "Accepted",
						label: "Accepted",
						count: orders.filter((o) => o.status === "Accepted").length
					},
					{
						id: "Shipped",
						label: "Shipped",
						count: orders.filter((o) => o.status === "Shipped").length
					},
					{
						id: "Delivered",
						label: "Delivered",
						count: orders.filter((o) => o.status === "Delivered").length
					},
					{
						id: "Rejected",
						label: "Rejected",
						count: orders.filter((o) => o.status === "Rejected").length
					}
				];
				const filteredOrders = orderSectionFilter === "All" ? orders : orders.filter((o) => o.status === orderSectionFilter);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-bold text-gray-900",
								children: "Incoming Customer Orders"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-semibold text-gray-500 tabular-nums",
								children: [
									filteredOrders.length,
									" shown · ",
									orders.length,
									" total"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-gray-200",
							children: orderSectionTabs.map((sec) => {
								const active = orderSectionFilter === sec.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setOrderSectionFilter(sec.id),
									className: `inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${active ? "bg-[#fdf2fa] text-[#9f2089] border border-[#9f2089]" : "bg-white text-gray-800 border border-gray-200 hover:bg-gray-50"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: sec.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `tabular-nums text-xs ${active ? "text-[#9f2089]" : "text-gray-500"}`,
										children: [
											"(",
											sec.count,
											")"
										]
									})]
								}, sec.id);
							})
						}),
						ordersError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bg-red-50 border border-red-200 text-red-800 rounded-xl p-4 text-sm",
							children: ordersError
						}),
						ordersLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "bg-white border border-gray-200 rounded-xl p-8 text-center text-sm text-gray-500",
							children: "Loading customer orders..."
						}) : filteredOrders.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-white border border-gray-200 rounded-xl p-10 text-center space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {
									className: "w-9 h-9 text-gray-300 mx-auto",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-lg font-bold text-gray-900",
									children: orders.length === 0 ? "No orders received yet" : `No ${orderSectionFilter.toLowerCase()} orders`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-gray-500",
									children: orders.length === 0 ? "New orders placed from the Checkout page will appear here automatically." : "Switch order sections above to view other customer orders."
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-4",
							children: filteredOrders.map((order) => {
								const trackingVal = trackingDrafts[order.id] ?? order.trackingUrl ?? "";
								const trackingError = trackingErrors[order.id];
								const labelRef = getOrderLabelNumber(order.id, order.labelNumber);
								const invoiceRef = getOrderInvoiceNumber(order.id, order.invoiceNumber);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: "bg-white border border-gray-200 rounded-xl p-5 sm:p-6 space-y-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-2 text-xs text-gray-500",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-mono font-bold text-gray-900",
														children: ["#", formatOrderDisplayId(order.id)]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: "·"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatDate(order.createdAt) }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: "·"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-semibold text-gray-900",
														children: order.paymentMode
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: "·"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "font-mono text-[11px] font-semibold text-[#9f2089] bg-[#fdf2fa] border border-[#f2c6ea] px-2 py-0.5 rounded",
														children: ["Auto Label: ", labelRef]
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-base font-bold text-gray-900 mt-1",
												children: order.customerName
											})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-2",
												children: [
													order.status === "Pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-full bg-[#fdf2fa] border border-[#f2c6ea] text-[#9f2089]",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
																className: "w-3.5 h-3.5",
																"aria-hidden": "true"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Pending" })]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															disabled: updatingOrderId === order.id,
															onClick: () => handleUpdateOrderStatus(order.id, "Accepted"),
															className: "inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-white bg-[#038D63] hover:bg-[#027350] disabled:opacity-60 rounded-md transition-colors cursor-pointer",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
																className: "w-4 h-4",
																"aria-hidden": "true"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Accept Order" })]
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
															type: "button",
															disabled: updatingOrderId === order.id,
															onClick: () => handleUpdateOrderStatus(order.id, "Rejected"),
															className: "inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-md transition-colors cursor-pointer",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, {
																className: "w-4 h-4",
																"aria-hidden": "true"
															}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Reject Order" })]
														})
													] }),
													order.status === "Accepted" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md bg-emerald-50 border border-emerald-300 text-[#038D63]",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
															className: "w-3.5 h-3.5",
															"aria-hidden": "true"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Accepted" })]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														disabled: updatingOrderId === order.id,
														onClick: () => handleMoveToShippedWithTracking(order),
														className: "inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-white bg-gray-900 hover:bg-gray-800 disabled:opacity-60 rounded-md transition-colors cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, {
															className: "w-3.5 h-3.5",
															"aria-hidden": "true"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Move to Shipped" })]
													})] }),
													order.status === "Rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md bg-red-50 border border-red-300 text-red-700",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, {
															className: "w-3.5 h-3.5",
															"aria-hidden": "true"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rejected" })]
													}),
													order.status === "Shipped" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md bg-gray-900 text-white",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, {
															className: "w-3.5 h-3.5",
															"aria-hidden": "true"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Shipped" })]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														disabled: updatingOrderId === order.id,
														onClick: () => handleUpdateOrderStatus(order.id, "Delivered"),
														className: "inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-white bg-[#038D63] hover:bg-[#027350] disabled:opacity-60 rounded-md transition-colors cursor-pointer",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
															className: "w-3.5 h-3.5",
															"aria-hidden": "true"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Mark Delivered" })]
													})] }),
													order.status === "Delivered" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-md bg-emerald-50 border border-emerald-300 text-[#038D63]",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
															className: "w-3.5 h-3.5",
															"aria-hidden": "true"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Delivered" })]
													})
												]
											})]
										}),
										order.status === "Accepted" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#038D63]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
													className: "w-4 h-4 shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Accepted — Ready to print A4 label & tax invoice. Enter courier tracking link below to ship." })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "font-mono text-[11px] bg-white border border-emerald-200 px-2.5 py-0.5 rounded-md text-[#038D63]",
												children: ["Invoice: ", invoiceRef]
											})]
										}),
										order.status === "Rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-red-50 border border-red-200 rounded-lg px-4 py-2.5 flex items-center gap-2 text-xs font-semibold text-red-700",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, {
												className: "w-4 h-4 shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rejected — Order marked as Rejected in customer order details." })]
										}),
										order.status === "Accepted" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center justify-between gap-3 bg-white border border-gray-200 rounded-lg px-4 py-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "text-xs text-gray-600",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "font-bold text-gray-900",
													children: "Dispatch Documents"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "tabular-nums text-[11px] text-gray-500 mt-0.5",
													children: [
														"Label: ",
														labelRef,
														" · Invoice: ",
														invoiceRef
													]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-2",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => downloadShippingLabelPdf(order),
													className: "inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-[#9f2089] bg-[#fdf2fa] border border-[#f2c6ea] hover:bg-[#fae6f5] rounded-md transition-colors cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
														className: "w-3.5 h-3.5",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download Label" })]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													onClick: () => downloadTaxInvoicePdf(order),
													className: "inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold text-gray-900 bg-gray-100 border border-gray-300 hover:bg-gray-200 rounded-md transition-colors cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
														className: "w-3.5 h-3.5",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Download Invoice" })]
												})]
											})]
										}),
										(order.status === "Accepted" || order.status === "Shipped" || order.status === "Delivered") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "bg-[#F8F8FA] border border-gray-200 rounded-lg p-3.5 space-y-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													htmlFor: `tracking-${order.id}`,
													className: "flex items-center justify-between gap-2 text-xs font-bold text-gray-800",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "inline-flex items-center gap-1.5",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link2, {
															className: "w-3.5 h-3.5 text-[#9f2089]",
															"aria-hidden": "true"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
															"Courier Tracking Link",
															" ",
															order.status === "Accepted" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-[#9f2089]",
																children: "(Required to Ship)"
															})
														] })]
													}), isSafeHttpUrl(order.trackingUrl) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
														href: order.trackingUrl,
														target: "_blank",
														rel: "noopener noreferrer",
														className: "inline-flex items-center gap-1 text-[#9f2089] hover:underline font-semibold",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open Saved Link" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
															className: "w-3 h-3",
															"aria-hidden": "true"
														})]
													})]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-col sm:flex-row gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														id: `tracking-${order.id}`,
														type: "url",
														required: order.status === "Accepted",
														value: trackingVal,
														onChange: (e) => {
															const val = e.target.value;
															setTrackingDrafts((prev) => ({
																...prev,
																[order.id]: val
															}));
															if (trackingErrors[order.id]) setTrackingErrors((prev) => {
																const next = { ...prev };
																delete next[order.id];
																return next;
															});
														},
														placeholder: "https://track.delhivery.com/...",
														className: `flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm bg-white border rounded-md focus:outline-none ${trackingError ? "border-red-500 focus:border-red-600" : "border-gray-300 focus:border-[#9f2089]"}`
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: updatingOrderId === order.id,
														onClick: () => order.status === "Accepted" ? handleMoveToShippedWithTracking(order) : handleSaveTrackingUrlOnly(order),
														className: "px-4 py-2 min-h-[38px] text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md whitespace-nowrap cursor-pointer",
														children: order.status === "Accepted" ? "Ship & Save Link" : "Save Tracking Link"
													})]
												}),
												trackingError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs font-semibold text-red-600",
													children: trackingError
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-1 md:grid-cols-12 gap-5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "md:col-span-5 text-sm space-y-1.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs font-bold uppercase tracking-wider text-gray-500",
														children: "Delivery Details"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-gray-900 font-semibold tabular-nums",
														children: ["Phone: ", order.phoneNumber || order.whatsappNumber]
													}),
													order.whatsappNumber && (!order.phoneNumber || order.whatsappNumber !== order.phoneNumber || order.paymentMode === "Pay Online via UPI") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-gray-700 text-xs font-semibold tabular-nums",
														children: ["WhatsApp: ", order.whatsappNumber]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-gray-600 text-xs leading-relaxed",
														children: order.houseStreet ? `${order.houseStreet}, ${order.city || ""}, ${order.state || ""}` : order.address
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
														className: "text-xs font-semibold text-gray-900 tabular-nums",
														children: ["PIN Code: ", order.pinCode]
													})
												]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "md:col-span-7 space-y-2.5",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs font-bold uppercase tracking-wider text-gray-500",
														children: "Ordered Dresses"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "space-y-2",
														children: order.items.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "flex items-center justify-between gap-3 text-sm bg-gray-50 border border-gray-200 rounded-lg p-2.5",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center gap-3 min-w-0",
																children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
																	className: "w-10 h-13 rounded overflow-hidden bg-gray-100 shrink-0",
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
																		className: "text-xs text-gray-500 tabular-nums",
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
														}, `${item.productId}-${item.size}-${idx}`))
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200 text-sm tabular-nums",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "text-xs text-gray-500",
															children: [
																"Subtotal ",
																formatINR(order.subtotal),
																order.couponCode && order.discountAmount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
																	" ",
																	"· Coupon ",
																	order.couponCode,
																	" (-",
																	formatINR(order.discountAmount),
																	")"
																] })
															]
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
															className: "font-bold text-[#9f2089]",
															children: ["Total: ", formatINR(order.totalAmount)]
														})]
													})
												]
											})]
										})
									]
								}, order.id);
							})
						})
					]
				});
			})()
		]
	});
}
export { AdminPanel };
