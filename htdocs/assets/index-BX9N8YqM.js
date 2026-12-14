const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/AdminPanel-C40PUPV3.js","assets/rolldown-runtime-C78Zp_UF.js","assets/vendor-icons-BeS8vq9l.js","assets/vendor-firebase-wVcr13_P.js","assets/pdfDocuments-CFUPtz9A.js","assets/vendor-react-reGBmzPS.js","assets/AuthModal-DnOAE9FH.js","assets/OrderHistoryList-LrAfwrYM.js","assets/CheckoutPage-COYFF0Tm.js","assets/PolicyModal-CA2D86oh.js","assets/ProductDetailPage-B19EFD-g.js","assets/ShareSheetModal-Djl_MI0M.js","assets/ProductQuickViewModal-BxdJXa91.js"])))=>i.map(i=>d[i]);
import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { a as Routes, c as useNavigate, i as Route, l as require_client, n as BrowserRouter, o as useLocation, r as Navigate, s as useMatch, t as require_jsx_runtime } from "./vendor-react-reGBmzPS.js";
import { $ as ArrowUpDown, A as LogIn, C as Package, E as Menu, F as Heart, H as CircleX, K as ChevronRight, N as LayoutGrid, O as Mail, Q as BadgePercent, R as ExternalLink, U as CircleCheck, W as CircleAlert, X as BellRing, Y as Bell, Z as Banknote, _ as Share2, a as User, b as RotateCcw, c as Truck, d as Store, et as ArrowRight, f as Star, h as ShieldCheck, k as LogOut, l as Trash2, m as ShoppingCart, n as X, nt as require_react, q as ChevronLeft, w as Minus, x as Plus, y as Search } from "./vendor-icons-BeS8vq9l.js";
import { A as initializeApp, O as signOut, S as onAuthStateChanged, a as limit, b as getAuth, c as query, f as where, g as initializeFirestore, h as getFirestore, i as getDocFromServer, k as updateProfile, m as doc, o as onSnapshot, p as collection, r as getDoc, s as orderBy, x as getRedirectResult } from "./vendor-firebase-wVcr13_P.js";
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// src/types.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_client = require_client();
var DRESS_SIZES = [
	"S",
	"M",
	"L",
	"XL"
];
// src/utils/format.ts
function formatINR(amount) {
	const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
	return new Intl.NumberFormat("en-IN", {
		style: "currency",
		currency: "INR",
		maximumFractionDigits: 0
	}).format(safeAmount);
}
function calculateDiscountPercent(originalPrice, offerPrice) {
	if (!Number.isFinite(originalPrice) || !Number.isFinite(offerPrice)) return 0;
	if (originalPrice <= 0 || offerPrice >= originalPrice) return 0;
	return Math.round((originalPrice - offerPrice) / originalPrice * 100);
}
var SAFE_RASTER_DATA_URI_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i;
function isPrivateOrLoopbackHost(hostname) {
	const host = hostname.toLowerCase();
	if (host === "localhost" || host === "0.0.0.0" || host === "[::1]" || host === "::1" || host.endsWith(".local") || host.endsWith(".internal")) return true;
	const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
	if (ipv4Match) {
		const [, a, b] = ipv4Match.map(Number);
		if (a === 127 || a === 10 || a === 0 || a === 169 && b === 254 || a === 172 && b >= 16 && b <= 31 || a === 192 && b === 168) return true;
	}
	return false;
}
function isSafeImageUrl(url) {
	if (!url) return false;
	const trimmed = url.trim();
	if (!trimmed || trimmed.length > 5e5 || /[\r\n\0]/.test(trimmed)) return false;
	if (trimmed.startsWith("/src/assets/")) return !trimmed.includes("..") && !/\s/.test(trimmed);
	if (SAFE_RASTER_DATA_URI_RE.test(trimmed)) return true;
	return parseStrictWebUrl(trimmed) !== null;
}
function parseStrictWebUrl(raw) {
	if (!raw) return null;
	const trimmed = raw.trim();
	if (!trimmed || trimmed.length > 2048 || /[\s\0]/.test(trimmed)) return null;
	if (!/^https?:\/\//i.test(trimmed)) return null;
	try {
		const parsed = new URL(trimmed);
		if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
		if (parsed.username || parsed.password) return null;
		const host = parsed.hostname.toLowerCase();
		if (!host || isPrivateOrLoopbackHost(host) || host.startsWith(".") || host.endsWith(".") || host.includes("..")) return null;
		const parts = host.split(".");
		if (parts.length < 2) return null;
		const tld = parts[parts.length - 1];
		if (!/^[a-z]{2,}$/i.test(tld)) return null;
		if (!parts.every((part) => /^[a-z0-9-]+$/i.test(part) && !part.startsWith("-") && !part.endsWith("-"))) return null;
		return trimmed;
	} catch {
		return null;
	}
}
function isSafeHttpUrl(url) {
	return parseStrictWebUrl(url) !== null;
}
function normalizeTrackingUrl(raw) {
	return parseStrictWebUrl(raw);
}
function sanitizePlainText(raw, maxLength = 200) {
	return raw.replace(/[\u0000-\u001F\u007F<>]/g, "").trim().slice(0, maxLength);
}
function sanitizeMultilineText(raw, maxLength = 1500) {
	return raw.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000B-\u001F\u007F<>]/g, "").trim().slice(0, maxLength);
}
function validateStrongPassword(password) {
	if (password.length < 8) return "Password must be at least 8 characters long.";
	if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) return "Password must include uppercase, lowercase letters, and at least one number.";
	return null;
}
function getCustomerDeliveryMessage(entry) {
	switch (entry.status) {
		case "Pending": return "Order placed successfully.";
		case "Accepted": return entry.trackingUrl ? "Tracking link updated. Now you can track your order." : "Order accepted and confirmed.";
		case "Rejected": return "Order cancelled by the store.";
		case "Shipped": return entry.trackingUrl ? "Order shipped. Now you can track your order." : "Order shipped via courier.";
		case "Delivered": return entry.trackingUrl && /tracking/i.test(entry.message || "") ? "Tracking link updated. Now you can track your order." : "Order delivered successfully.";
		default: return "Order status updated.";
	}
}
function getProductImages(product) {
	const list = Array.isArray(product.imageUrls) ? product.imageUrls.map((u) => u.trim()).filter(Boolean) : [];
	if (list.length > 0) return list.slice(0, 4);
	return product.imageUrl?.trim() ? [product.imageUrl.trim()] : [];
}
function getProductSizes(product) {
	if (Array.isArray(product.sizes) && product.sizes.length > 0) {
		const valid = DRESS_SIZES.filter((size) => product.sizes.includes(size));
		if (valid.length > 0) return valid;
	}
	return [...DRESS_SIZES];
}
function getSizeStockQuantity(product, size) {
	if (product.inStock === false) return 0;
	if (product.sizeQuantities && typeof product.sizeQuantities[size] === "number" && Number.isFinite(product.sizeQuantities[size])) return Math.max(0, Math.floor(product.sizeQuantities[size]));
	if (typeof product.stockQuantity === "number" && Number.isFinite(product.stockQuantity)) return Math.max(0, Math.floor(product.stockQuantity));
	return null;
}
function isSizeOutOfStock(product, size) {
	if (isProductOutOfStock(product)) return true;
	if (product.sizeQuantities && typeof product.sizeQuantities[size] === "number") return product.sizeQuantities[size] <= 0;
	return false;
}
function getBannerImages(banner) {
	const list = Array.isArray(banner.imageUrls) ? banner.imageUrls.map((u) => u.trim()).filter(Boolean) : [];
	if (list.length > 0) return list.slice(0, 4);
	return banner.imageUrl?.trim() ? [banner.imageUrl.trim()] : [];
}
function compressImageFileToDataUrl(file, maxDimension = 900, quality = .78) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onerror = () => reject(/* @__PURE__ */ new Error("Failed to read image file."));
		reader.onload = () => {
			const result = typeof reader.result === "string" ? reader.result : "";
			if (!result) {
				reject(/* @__PURE__ */ new Error("Empty image data."));
				return;
			}
			const img = new Image();
			img.onerror = () => reject(/* @__PURE__ */ new Error("Invalid image file."));
			img.onload = () => {
				const scale = Math.min(1, maxDimension / Math.max(img.width || 1, img.height || 1));
				const width = Math.max(1, Math.round(img.width * scale));
				const height = Math.max(1, Math.round(img.height * scale));
				const canvas = document.createElement("canvas");
				canvas.width = width;
				canvas.height = height;
				const ctx = canvas.getContext("2d");
				if (!ctx) {
					resolve(result);
					return;
				}
				ctx.drawImage(img, 0, 0, width, height);
				resolve(canvas.toDataURL("image/jpeg", quality));
			};
			img.src = result;
		};
		reader.readAsDataURL(file);
	});
}
function generateKajuOrderId() {
	return `KAJU${String(Date.now()).slice(-5)}${String(Math.floor(100 + Math.random() * 900))}`;
}
function formatOrderDisplayId(orderId) {
	const upper = orderId.trim().toUpperCase();
	if (upper.startsWith("KAJU")) return upper;
	return `KAJU${upper.slice(0, 8)}`;
}
function getOrderLabelNumber(orderId, existing) {
	if (existing?.trim()) return existing.trim().toUpperCase();
	return `LBL-${formatOrderDisplayId(orderId)}`;
}
function getOrderInvoiceNumber(orderId, existing) {
	if (existing?.trim()) return existing.trim().toUpperCase();
	return `INV-${formatOrderDisplayId(orderId)}`;
}
function numberToIndianWords(amount) {
	const n = Math.max(0, Math.round(amount));
	if (n === 0) return "Zero Rupees Only";
	const ones = [
		"",
		"One",
		"Two",
		"Three",
		"Four",
		"Five",
		"Six",
		"Seven",
		"Eight",
		"Nine",
		"Ten",
		"Eleven",
		"Twelve",
		"Thirteen",
		"Fourteen",
		"Fifteen",
		"Sixteen",
		"Seventeen",
		"Eighteen",
		"Nineteen"
	];
	const tens = [
		"",
		"",
		"Twenty",
		"Thirty",
		"Forty",
		"Fifty",
		"Sixty",
		"Seventy",
		"Eighty",
		"Ninety"
	];
	const twoDigits = (num) => {
		if (num === 0) return "";
		if (num < 20) return ones[num];
		const t = Math.floor(num / 10);
		const o = num % 10;
		return o ? `${tens[t]} ${ones[o]}` : tens[t];
	};
	const parts = [];
	const crore = Math.floor(n / 1e7);
	const lakh = Math.floor(n % 1e7 / 1e5);
	const thousand = Math.floor(n % 1e5 / 1e3);
	const hundred = Math.floor(n % 1e3 / 100);
	const rest = n % 100;
	if (crore > 0) parts.push(`${twoDigits(crore)} Crore`);
	if (lakh > 0) parts.push(`${twoDigits(lakh)} Lakh`);
	if (thousand > 0) parts.push(`${twoDigits(thousand)} Thousand`);
	if (hundred > 0) parts.push(`${ones[hundred]} Hundred`);
	if (rest > 0) parts.push(twoDigits(rest));
	return `${parts.join(" ")} Rupees Only`;
}
function getUserDisplayName(user) {
	if (!user) return "User";
	if (user.displayName?.trim()) return user.displayName.trim();
	const providerName = user.providerData?.find((p) => p.displayName?.trim())?.displayName?.trim();
	if (providerName) return providerName;
	if (user.email?.trim()) {
		const words = (user.email.split("@")[0] || "").replace(/[._-]+/g, " ").trim().split(/\s+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1));
		if (words.length > 0) return words.join(" ");
	}
	return "User";
}
function getUserPhotoUrl(user) {
	if (!user) return null;
	const direct = user.photoURL?.trim();
	if (isSafeImageUrl(direct)) return direct;
	return user.providerData?.find((p) => isSafeImageUrl(p.photoURL))?.photoURL?.trim() || null;
}
function getUserInitials(name) {
	const parts = name.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "U";
	if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
	return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
function isProductOutOfStock(product) {
	if (product.inStock === false) return true;
	if (typeof product.stockQuantity === "number" && product.stockQuantity <= 0) return true;
	if (product.sizeQuantities) {
		const offered = getProductSizes(product);
		if (offered.some((size) => typeof product.sizeQuantities?.[size] === "number") && offered.every((size) => (product.sizeQuantities?.[size] ?? 0) <= 0)) return true;
	}
	return false;
}
// src/components/ResilientImage.tsx
var import_jsx_runtime = require_jsx_runtime();
function ResilientImage({ src, alt, className = "", fallbackLabel, eager = false }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	const validSrc = isSafeImageUrl(src) && !failed ? src.trim() : null;
	if (!validSrc) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex flex-col items-center justify-center bg-gradient-to-br from-[#F3F1ED] via-[#EAE6DF] to-[#DFD9CE] text-[#6B6560] p-4 text-center select-none ${className}`,
		role: "img",
		"aria-label": alt,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			className: "w-8 h-8 mb-2 opacity-60 text-[#881337]",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.5",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			"aria-hidden": "true",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 3a2 2 0 0 0-2 2c0 .74.4 1.39 1 1.73V8l-7 4.5a1 1 0 0 0 .53 1.85H19.47a1 1 0 0 0 .53-1.85L13 8V6.73A2 2 0 0 0 12 3Z" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M6 14.35 4.5 21h15L18 14.35" })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-xs font-medium tracking-wide line-clamp-2 max-w-[18ch]",
			children: fallbackLabel || alt
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: validSrc,
		alt,
		referrerPolicy: "no-referrer",
		loading: eager ? "eager" : "lazy",
		decoding: "async",
		fetchPriority: eager ? "high" : "auto",
		onError: () => setFailed(true),
		className
	});
}
// src/components/BannerSection.tsx
var DEFAULT_HERO_IMAGE = "/src/assets/images/hero_festive_collection_1796572506121.jpg";
function BannerSection({ banners, loading, onSelectCategory }) {
	const [activeIndex, setActiveIndex] = (0, import_react.useState)(0);
	const slides = banners.flatMap((banner) => getBannerImages(banner).map((imageUrl, idx) => ({
		key: `${banner.id}-${idx}`,
		banner,
		imageUrl
	})));
	(0, import_react.useEffect)(() => {
		setActiveIndex(0);
	}, [slides.length]);
	(0, import_react.useEffect)(() => {
		if (slides.length <= 1) return;
		const timer = window.setInterval(() => {
			setActiveIndex((prev) => (prev + 1) % slides.length);
		}, 4e3);
		return () => window.clearInterval(timer);
	}, [slides.length]);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "w-full aspect-[4/3] sm:aspect-[21/8] rounded-xl bg-gray-200 animate-pulse" })
	});
	if (slides.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full aspect-[4/3] sm:aspect-[21/8] rounded-xl overflow-hidden bg-[#2b1026]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
					src: DEFAULT_HERO_IMAGE,
					alt: "KAJU COLLECTION seasonal women's dresses",
					eager: true,
					className: "w-full h-full object-cover object-center"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-0 flex flex-col justify-center p-5 sm:p-10 lg:p-14 max-w-xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-block w-fit px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider bg-[#9f2089] text-white rounded-sm mb-3",
							children: "Lowest Wholesale Prices"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight [text-wrap:balance]",
							children: "Trending Kurtis, Gowns & Ethnic Dresses"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs sm:text-sm text-white/90 mt-2 hidden sm:block",
							children: "Curated boutique styles with Free Delivery across India and Cash on Delivery."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 sm:mt-5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => onSelectCategory("all"),
								className: "inline-flex items-center gap-2 px-5 py-2.5 min-h-[40px] text-xs sm:text-sm font-semibold bg-[#9f2089] hover:bg-[#821970] text-white rounded-md transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Shop All Collections" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								})]
							})
						})
					]
				})
			]
		})
	});
	const safeIndex = activeIndex % slides.length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-label": "Promotional campaigns",
		className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative w-full aspect-[4/3] sm:aspect-[21/8] rounded-xl overflow-hidden bg-[#2b1026] group",
			children: [slides.map((slide, idx) => {
				const isActive = idx === safeIndex;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onSelectCategory(slide.banner.targetCategory || "all"),
					"aria-hidden": !isActive,
					tabIndex: isActive ? 0 : -1,
					className: `absolute inset-0 block w-full h-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] transform-gpu transition-[opacity,transform] duration-500 ease-out ${isActive ? "opacity-100 translate-x-0 z-10 pointer-events-auto" : idx < safeIndex ? "opacity-0 -translate-x-full z-0 pointer-events-none" : "opacity-0 translate-x-full z-0 pointer-events-none"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
							src: slide.imageUrl,
							alt: slide.banner.title,
							eager: idx === 0,
							fallbackLabel: slide.banner.title,
							className: "w-full h-full object-cover object-center sm:transition-transform sm:duration-500 sm:group-hover:scale-[1.02]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute inset-0 flex flex-col justify-center p-5 sm:p-10 lg:p-14 max-w-xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "inline-block w-fit px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider bg-[#9f2089] text-white rounded-sm mb-2.5",
									children: slide.banner.targetCategory && slide.banner.targetCategory.toLowerCase() !== "all" ? slide.banner.targetCategory : "Featured Offer"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-2xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight [text-wrap:balance]",
									children: slide.banner.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-4",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold bg-white text-[#9f2089] rounded-md group-hover:bg-[#fdf2fa] transition-colors",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: slide.banner.targetCategory && slide.banner.targetCategory.toLowerCase() !== "all" ? `Shop ${slide.banner.targetCategory}` : "Shop Now" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
											className: "w-4 h-4",
											"aria-hidden": "true"
										})]
									})
								})
							]
						})
					]
				}, slide.key);
			}), slides.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: (e) => {
						e.stopPropagation();
						setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
					},
					"aria-label": "Previous banner",
					className: "absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-md flex items-center justify-center transition-colors cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4 sm:w-5 sm:h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: (e) => {
						e.stopPropagation();
						setActiveIndex((prev) => (prev + 1) % slides.length);
					},
					"aria-label": "Next banner",
					className: "absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-md flex items-center justify-center transition-colors cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 sm:w-5 sm:h-5" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5",
					children: slides.map((slide, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: (e) => {
							e.stopPropagation();
							setActiveIndex(idx);
						},
						"aria-label": `Show banner ${idx + 1}: ${slide.banner.title}`,
						className: `h-1.5 rounded-full transition-all cursor-pointer ${idx === safeIndex ? "w-6 bg-white" : "w-2 bg-white/55 hover:bg-white/85"}`
					}, slide.key))
				})
			] })]
		})
	});
}
// src/components/CategoryFilterBar.tsx
function CategoryFilterBar({ categories, selectedCategory, onSelectCategory }) {
	const isAll = selectedCategory.toLowerCase() === "all";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		"aria-label": "Dress categories",
		className: "bg-white border-b border-gray-200",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-4 sm:gap-6 overflow-x-auto no-scrollbar",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: "/",
					onClick: (e) => {
						e.preventDefault();
						onSelectCategory("all");
					},
					className: "flex flex-col items-center gap-1.5 min-w-[72px] shrink-0 group cursor-pointer focus-visible:outline-none",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `w-13 h-13 sm:w-14 sm:h-14 rounded-full flex items-center justify-center transition-all ${isAll ? "bg-[#fdf2fa] text-[#9f2089] ring-2 ring-[#9f2089] ring-offset-2" : "bg-[#F5F5F7] text-gray-600 border border-gray-200 group-hover:border-[#9f2089]/50"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, {
							className: "w-6 h-6",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `text-xs text-center leading-tight whitespace-nowrap ${isAll ? "font-bold text-[#9f2089]" : "font-medium text-gray-700 group-hover:text-[#9f2089]"}`,
						children: "All Collections"
					})]
				}), categories.map((cat) => {
					const active = selectedCategory.trim().toLowerCase() === cat.name.trim().toLowerCase();
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: `/?category=${encodeURIComponent(cat.name)}`,
						onClick: (e) => {
							e.preventDefault();
							onSelectCategory(cat.name);
						},
						className: "flex flex-col items-center gap-1.5 min-w-[72px] max-w-[92px] shrink-0 group cursor-pointer focus-visible:outline-none",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `w-13 h-13 sm:w-14 sm:h-14 rounded-full overflow-hidden bg-[#F5F5F7] transition-all ${active ? "ring-2 ring-[#9f2089] ring-offset-2" : "border border-gray-200 group-hover:border-[#9f2089]/50"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
								src: cat.imageUrl,
								alt: `${cat.name} women's dress collection`,
								fallbackLabel: cat.name,
								className: "w-full h-full object-cover"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `text-xs text-center leading-tight line-clamp-1 max-w-[88px] ${active ? "font-bold text-[#9f2089]" : "font-medium text-gray-700 group-hover:text-[#9f2089]"}`,
							children: cat.name
						})]
					}, cat.id);
				})]
			})
		})
	});
}
// src/components/ErrorBoundary.tsx
var ErrorBoundary = class extends import_react.Component {
	constructor(props) {
		super(props);
		this.state = {
			hasError: false,
			message: ""
		};
	}
	static getDerivedStateFromError(error) {
		return {
			hasError: true,
			message: error.message || "An unexpected error occurred."
		};
	}
	componentDidCatch(error, errorInfo) {
		console.error("Application ErrorBoundary:", error, errorInfo);
	}
	render() {
		if (this.state.hasError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-screen bg-[#FAF9F7] flex items-center justify-center p-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-md w-full bg-white border border-[#E7E3DC] rounded-xl p-8 text-center space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl font-semibold text-[#1C1917]",
						children: "Something went wrong"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-[#6B6560] break-words",
						children: this.state.message
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => window.location.reload(),
						className: "px-5 py-2.5 text-sm font-medium text-white bg-[#881337] hover:bg-[#6D0F2C] rounded-md transition-colors cursor-pointer",
						children: "Reload Storefront"
					})
				]
			})
		});
		return this.props.children;
	}
};
// src/components/Header.tsx
function Header({ currentView, onNavigate, user, isAdmin, searchQuery, onSearchChange, wishlistCount, bagCount, onOpenAuth, onOpenWishlist, onOpenBag, onLogout }) {
	const [headerDpFailed, setHeaderDpFailed] = (0, import_react.useState)(false);
	const [mobileMenuOpen, setMobileMenuOpen] = (0, import_react.useState)(false);
	const userPhotoUrl = getUserPhotoUrl(user);
	const userDisplayName = getUserDisplayName(user);
	(0, import_react.useEffect)(() => {
		setHeaderDpFailed(false);
	}, [userPhotoUrl, user?.uid]);
	(0, import_react.useEffect)(() => {
		setMobileMenuOpen(false);
	}, [currentView, user?.uid]);
	(0, import_react.useEffect)(() => {
		if (!mobileMenuOpen) return;
		const handleKeyDown = (e) => {
			if (e.key === "Escape") setMobileMenuOpen(false);
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [mobileMenuOpen]);
	const handleSearchInput = (val) => {
		onSearchChange(val);
		if (currentView !== "storefront" && val.trim().length > 0) onNavigate("storefront");
	};
	const handleMobileNav = (view) => {
		setMobileMenuOpen(false);
		if (view === "orders" && !user) {
			onOpenAuth();
			return;
		}
		onNavigate(view);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "sticky top-0 z-40 transform-gpu bg-white border-b border-gray-200 shadow-2xs",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1.5 sm:gap-3 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setMobileMenuOpen(true),
						"aria-label": "Open menu",
						"aria-expanded": mobileMenuOpen,
						"aria-controls": "mobile-menu-drawer",
						className: "md:hidden inline-flex items-center justify-center w-10 h-10 -ml-1.5 text-gray-700 hover:text-[#9f2089] hover:bg-[#fdf2fa] rounded-md transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {
							className: "w-6 h-6",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						onClick: (e) => {
							e.preventDefault();
							onNavigate("storefront");
						},
						className: "text-base sm:text-2xl font-extrabold tracking-tight text-[#9f2089] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] rounded-sm",
						children: "KAJU COLLECTION"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hidden md:flex flex-1 max-w-xl relative",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
							className: "w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "search",
							value: searchQuery,
							onChange: (e) => handleSearchInput(e.target.value),
							placeholder: "Search for Kurtis, Sarees, Gown, Western Wear...",
							"aria-label": "Search dresses by title or category",
							className: "w-full h-10 pl-10 pr-9 text-sm bg-white border border-gray-300 rounded-md text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#9f2089] focus:ring-1 focus:ring-[#9f2089]"
						}),
						searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onSearchChange(""),
							"aria-label": "Clear search",
							className: "absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-1 sm:gap-3.5 shrink-0",
					children: [
						isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onNavigate(currentView === "admin" ? "storefront" : "admin"),
							className: `hidden md:flex flex-col items-center justify-center px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] ${currentView === "admin" ? "text-[#9f2089] bg-[#fdf2fa]" : "text-[#9f2089] hover:bg-[#fdf2fa]"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
								className: "w-5 h-5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-semibold leading-tight mt-0.5",
								children: "Admin"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenAuth,
							title: user ? `${userDisplayName}${user.email ? ` (${user.email})` : ""}` : "Profile, Login & Order History",
							className: "flex flex-col items-center justify-center px-2 py-1 text-gray-700 hover:text-[#9f2089] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]",
							children: [user ? userPhotoUrl && !headerDpFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: userPhotoUrl,
								alt: `${userDisplayName} profile photo`,
								referrerPolicy: "no-referrer",
								onError: () => setHeaderDpFailed(true),
								className: "w-5 h-5 rounded-full object-cover border border-[#f2c6ea]"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "w-5 h-5 rounded-full bg-[#fdf2fa] border border-[#f2c6ea] text-[#9f2089] text-[10px] font-bold flex items-center justify-center",
								children: getUserInitials(userDisplayName)
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, {
								className: "w-5 h-5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] sm:text-[11px] font-medium leading-tight mt-0.5 max-w-[60px] sm:max-w-[68px] truncate",
								children: user ? userDisplayName.split(" ")[0] : "Login"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenWishlist,
							"aria-label": `Open wishlist, ${wishlistCount} saved items`,
							className: "hidden md:flex relative flex-col items-center justify-center px-2 py-1 text-gray-700 hover:text-[#9f2089] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									className: "w-5 h-5",
									"aria-hidden": "true"
								}), wishlistCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#9f2089] text-white text-[10px] font-bold flex items-center justify-center tabular-nums",
									children: wishlistCount
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] font-medium leading-tight mt-0.5",
								children: "Wishlist"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: onOpenBag,
							"aria-label": `Open cart, ${bagCount} items`,
							className: "relative flex flex-col items-center justify-center px-2 py-1 text-gray-700 hover:text-[#9f2089] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, {
									className: "w-5 h-5",
									"aria-hidden": "true"
								}), bagCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#9f2089] text-white text-[10px] font-bold flex items-center justify-center tabular-nums",
									children: bagCount
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] sm:text-[11px] font-medium leading-tight mt-0.5",
								children: "CART"
							})]
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "md:hidden px-3 pb-2.5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
						className: "w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "search",
						value: searchQuery,
						onChange: (e) => handleSearchInput(e.target.value),
						placeholder: "Search for Kurtis, Sarees, Gown, Western Wear...",
						"aria-label": "Search dresses by title or category",
						className: "w-full h-9 pl-9 pr-8 text-xs sm:text-sm bg-[#F5F5F7] border border-gray-200 rounded-md text-gray-800 placeholder:text-gray-500 focus:outline-none focus:bg-white focus:border-[#9f2089]"
					}),
					searchQuery && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onSearchChange(""),
						"aria-label": "Clear search",
						className: "absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
					})
				]
			})
		})]
	}), mobileMenuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		id: "mobile-menu-drawer",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Mobile navigation menu",
		className: "md:hidden fixed inset-0 z-50 flex justify-start bg-black/50",
		onClick: () => setMobileMenuOpen(false),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onClick: (e) => e.stopPropagation(),
			className: "w-full max-w-[295px] h-full bg-white shadow-2xl flex flex-col justify-between pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "overflow-y-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-4 border-b border-gray-200 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-base font-extrabold tracking-tight text-[#9f2089]",
							children: "KAJU COLLECTION"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setMobileMenuOpen(false),
							"aria-label": "Close menu",
							className: "p-2 -mr-1 text-gray-500 hover:text-gray-900 rounded-md cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-4 py-3.5 bg-[#F8F8FA] border-b border-gray-200",
						children: user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [userPhotoUrl && !headerDpFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: userPhotoUrl,
								alt: `${userDisplayName} profile photo`,
								referrerPolicy: "no-referrer",
								onError: () => setHeaderDpFailed(true),
								className: "w-10 h-10 rounded-full object-cover border border-[#f2c6ea] shrink-0"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-10 h-10 rounded-full bg-[#fdf2fa] border border-[#f2c6ea] text-[#9f2089] text-sm font-bold flex items-center justify-center shrink-0",
								children: getUserInitials(userDisplayName)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-bold text-gray-900 truncate",
									children: userDisplayName
								}), user.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-500 truncate",
									children: user.email
								})]
							})]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								setMobileMenuOpen(false);
								onOpenAuth();
							},
							className: "w-full py-2.5 px-3 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sign In / Create Account" })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						"aria-label": "Mobile navigation",
						className: "divide-y divide-gray-100",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleMobileNav("storefront"),
								className: `w-full px-4 py-3.5 min-h-[48px] flex items-center gap-3 text-left text-sm font-semibold transition-colors cursor-pointer ${currentView === "storefront" ? "text-[#9f2089] bg-[#fdf2fa]" : "text-gray-800 hover:bg-gray-50"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Store, {
									className: "w-5 h-5 text-[#9f2089] shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Shop Dresses" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleMobileNav("orders"),
								className: `w-full px-4 py-3.5 min-h-[48px] flex items-center gap-3 text-left text-sm font-semibold transition-colors cursor-pointer ${currentView === "orders" ? "text-[#9f2089] bg-[#fdf2fa]" : "text-gray-800 hover:bg-gray-50"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {
									className: "w-5 h-5 text-[#9f2089] shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "My Order History" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMobileMenuOpen(false);
									onOpenWishlist();
								},
								className: "w-full px-4 py-3.5 min-h-[48px] flex items-center justify-between gap-3 text-left text-sm font-semibold text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
										className: "w-5 h-5 text-[#9f2089] shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Saved Wishlist" })]
								}), wishlistCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-bold text-[#9f2089] tabular-nums",
									children: wishlistCount
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMobileMenuOpen(false);
									onOpenAuth();
								},
								className: "w-full px-4 py-3.5 min-h-[48px] flex items-center gap-3 text-left text-sm font-semibold text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, {
									className: "w-5 h-5 text-[#9f2089] shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: user ? "My Account" : "Sign In / Sign Up" })]
							}),
							isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleMobileNav("admin"),
								className: `w-full px-4 py-3.5 min-h-[48px] flex items-center gap-3 text-left text-sm font-semibold transition-colors cursor-pointer ${currentView === "admin" ? "text-[#9f2089] bg-[#fdf2fa]" : "text-[#9f2089] hover:bg-[#fdf2fa]/60"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
									className: "w-5 h-5 text-[#9f2089] shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Admin Panel" })]
							}),
							user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setMobileMenuOpen(false);
									onLogout();
								},
								className: "w-full px-4 py-3.5 min-h-[48px] flex items-center gap-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
									className: "w-5 h-5 text-red-600 shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Logout" })]
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-4 py-3 border-t border-gray-200 text-[11px] text-gray-500",
				children: "KAJU COLLECTION · Women's Boutique Dresses"
			})]
		})
	})] });
}
// src/components/ProductCard.tsx
var ProductCard = (0, import_react.memo)(function ProductCard({ product, coupons = [], liveRating, liveReviewCount, isWishlisted, onToggleWishlist, onRequestSize, onQuickView }) {
	const [imageIndex, setImageIndex] = (0, import_react.useState)(0);
	const images = getProductImages(product);
	const activeImage = images[imageIndex] || images[0] || product.imageUrl;
	const discountPercent = calculateDiscountPercent(product.originalPrice, product.offerPrice);
	const reviewCount = liveReviewCount ?? 0;
	const safeRating = reviewCount > 0 && typeof liveRating === "number" ? Math.min(5, Math.max(0, liveRating)) : 0;
	const outOfStock = isProductOutOfStock(product);
	const matchingCoupons = coupons.filter((c) => c.applicableCategory.toLowerCase() === "all" || c.applicableCategory.toLowerCase() === product.category.toLowerCase());
	const maxCouponPercent = matchingCoupons.reduce((best, c) => Math.max(best, Number(c.discountPercent) || 0), 0);
	const specialOfferPrice = maxCouponPercent > 0 && maxCouponPercent < 100 ? Math.max(1, Math.round(product.offerPrice * (1 - maxCouponPercent / 100))) : null;
	const handleAdd = () => {
		if (outOfStock) return;
		onRequestSize(product);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "kaju-product-tile group bg-white border-0 sm:border sm:border-gray-200 rounded-none sm:rounded-xl overflow-hidden flex flex-col transition-shadow duration-200 sm:hover:shadow-md",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative aspect-[4/4.6] sm:aspect-[3/4] w-full bg-white sm:bg-[#F5F5F7] overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: `/product/${encodeURIComponent(product.id)}`,
					onClick: (e) => {
						e.preventDefault();
						onQuickView(product);
					},
					"aria-label": `View ${product.title}`,
					className: "block w-full h-full text-left cursor-pointer focus-visible:outline-none",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
						src: activeImage,
						alt: `${product.title}${product.category ? ` — ${product.category}` : ""} at KAJU COLLECTION`,
						fallbackLabel: product.title,
						className: "w-full h-full object-cover object-top sm:transition-transform sm:duration-300 sm:group-hover:scale-[1.03]"
					})
				}),
				outOfStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute top-2 left-2 sm:top-2.5 sm:left-2.5 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold bg-red-600 text-white rounded-xs shadow-xs pointer-events-none",
					children: "Out of Stock"
				}) : discountPercent > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "hidden sm:inline-block absolute top-2.5 left-2.5 px-2 py-0.5 text-[11px] font-bold bg-[#9f2089] text-white rounded-xs tabular-nums shadow-xs pointer-events-none",
					children: [discountPercent, "% OFF"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: (e) => {
						e.stopPropagation();
						onToggleWishlist(product);
					},
					"aria-label": isWishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`,
					"aria-pressed": isWishlisted,
					className: "absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 w-10 h-10 sm:w-8 sm:h-8 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] rounded-full",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-8 h-8 rounded-full bg-white/85 hover:bg-white shadow-xs flex items-center justify-center transition-transform active:scale-95",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-4 h-4 transition-colors ${isWishlisted ? "fill-[#9f2089] text-[#9f2089]" : "text-gray-600 hover:text-[#9f2089]"}` })
					})
				}),
				images.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: (e) => {
							e.stopPropagation();
							setImageIndex((prev) => (prev - 1 + images.length) % images.length);
						},
						"aria-label": "Previous dress photo",
						className: "hidden sm:flex absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-sm items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: (e) => {
							e.stopPropagation();
							setImageIndex((prev) => (prev + 1) % images.length);
						},
						"aria-label": "Next dress photo",
						className: "hidden sm:flex absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 hover:bg-white text-gray-800 shadow-sm items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hidden sm:flex absolute bottom-2 left-1/2 -translate-x-1/2 items-center gap-1 px-2 py-1 rounded-full bg-black/35",
						children: images.map((_, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: (e) => {
								e.stopPropagation();
								setImageIndex(idx);
							},
							"aria-label": `View photo ${idx + 1}`,
							className: `h-1.5 rounded-full transition-all cursor-pointer ${idx === imageIndex ? "w-3.5 bg-white" : "w-1.5 bg-white/60"}`
						}, idx))
					})
				] })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-2.5 pt-2 pb-3 sm:p-3.5 flex-1 flex flex-col",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: `/product/${encodeURIComponent(product.id)}`,
				onClick: (e) => {
					e.preventDefault();
					onQuickView(product);
				},
				className: "text-left w-full cursor-pointer focus-visible:outline-none block",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-[13px] sm:text-sm font-normal sm:font-medium text-gray-600 sm:text-gray-700 hover:text-[#9f2089] leading-snug truncate sm:whitespace-normal sm:line-clamp-2 sm:min-h-[2.35rem]",
						children: product.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-baseline gap-1.5 tabular-nums mt-0.5 sm:mt-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[17px] sm:text-lg font-extrabold sm:font-bold text-gray-900 leading-tight",
								children: formatINR(product.offerPrice)
							}),
							product.originalPrice > product.offerPrice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden sm:inline text-xs text-gray-400 line-through",
								children: formatINR(product.originalPrice)
							}),
							discountPercent > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "hidden sm:inline text-xs font-bold text-[#038D63]",
								children: [discountPercent, "% off"]
							})
						]
					}),
					specialOfferPrice !== null && specialOfferPrice < product.offerPrice ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-[11px] font-medium text-[#038D63] truncate mt-0.5 tabular-nums",
						children: [
							formatINR(specialOfferPrice),
							" with ",
							matchingCoupons.length,
							" Special",
							" ",
							matchingCoupons.length === 1 ? "Offer" : "Offers"
						]
					}) : outOfStock && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-semibold text-red-600 truncate mt-0.5 sm:hidden",
						children: "Out of Stock"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hidden sm:flex mt-2 flex-wrap items-center gap-1.5 text-[11px] text-gray-500",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Free Delivery" }), !outOfStock && typeof product.stockQuantity === "number" && product.stockQuantity <= 5 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "·"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold text-amber-700 tabular-nums",
							children: [
								"Only ",
								product.stockQuantity,
								" left"
							]
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1.5 mt-1.5 sm:mt-2",
						children: reviewCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-0.5 sm:gap-1 px-2 py-0.5 rounded-full bg-[#038D63] text-white text-[11px] sm:text-xs font-bold tabular-nums",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: safeRating.toFixed(1) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
								className: "w-2.5 h-2.5 sm:w-3 sm:h-3 fill-white text-white",
								"aria-hidden": "true"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] text-gray-500 tabular-nums",
							children: [
								"(",
								reviewCount,
								")"
							]
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 text-[11px] font-medium text-gray-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
								className: "w-3 h-3 text-gray-300",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No ratings yet" })]
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hidden sm:block mt-auto pt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: outOfStock,
					onClick: handleAdd,
					className: `w-full py-2 px-3 min-h-[40px] inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] focus-visible:ring-offset-1 ${outOfStock ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-[#9f2089] hover:bg-[#821970] text-white cursor-pointer"}`,
					children: outOfStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Out of Stock" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, {
						className: "w-4 h-4",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add to Cart" })] })
				})
			})]
		})]
	});
});
// src/components/ShoppingBagDrawer.tsx
function ShoppingBagDrawer({ isOpen, onClose, items, onUpdateQuantity, onRemoveItem, onProceedToCheckout }) {
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		const handleKeyDown = (e) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isOpen, onClose]);
	const subtotal = (0, import_react.useMemo)(() => items.reduce((sum, item) => sum + item.product.offerPrice * item.quantity, 0), [items]);
	const mrpDiscountSavings = (0, import_react.useMemo)(() => items.reduce((sum, item) => {
		return sum + Math.max(0, item.product.originalPrice - item.product.offerPrice) * item.quantity;
	}, 0), [items]);
	if (!isOpen) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "bag-drawer-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-[#F5F5F7] h-full flex flex-col shadow-2xl border-l border-gray-200",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 bg-white border-b border-gray-200 flex items-center justify-between gap-4 shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, {
							className: "w-5 h-5 text-[#9f2089]",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							id: "bag-drawer-title",
							className: "text-lg font-bold text-gray-900",
							children: [
								"Shopping Cart (",
								items.reduce((s, i) => s + i.quantity, 0),
								")"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close shopping cart",
						className: "p-2 -mr-2 text-gray-500 hover:text-gray-900 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex-1 overflow-y-auto px-4 py-4 space-y-4",
					children: items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-gray-200 rounded-xl p-8 text-center space-y-3 mt-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, {
								className: "w-10 h-10 text-gray-300 mx-auto",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-lg font-bold text-gray-900",
								children: "Your cart is empty"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-gray-500",
								children: "Select a size and add dresses from our collection to get Free Delivery across India."
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						mrpDiscountSavings > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#e8f8f2] border border-[#b7ebd8] text-[#038D63] rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs sm:text-sm font-bold tabular-nums",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgePercent, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"You save ",
								formatINR(mrpDiscountSavings),
								" on this order!"
							] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white border border-gray-200 rounded-xl p-3.5 flex gap-3.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-20 h-26 rounded-lg overflow-hidden bg-[#F5F5F7] shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
										src: item.product.imageUrl,
										alt: item.product.title,
										fallbackLabel: item.product.title,
										className: "w-full h-full object-cover object-top"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 min-w-0 flex flex-col justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-sm font-semibold text-gray-900 line-clamp-2",
											children: item.product.title
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => onRemoveItem(item.key),
											"aria-label": `Remove ${item.product.title}`,
											className: "p-1 text-gray-400 hover:text-red-600 cursor-pointer shrink-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-gray-500 mt-0.5",
										children: [
											"Size: ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold",
												children: item.size
											}),
											" ",
											"· Free Delivery"
										]
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 mt-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "inline-flex items-center border border-gray-300 rounded-md bg-white",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => onUpdateQuantity(item.key, -1),
													"aria-label": "Decrease quantity",
													className: "w-8 h-7 flex items-center justify-center text-gray-800 hover:bg-gray-100 rounded-l-md cursor-pointer",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3.5 h-3.5" })
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "w-8 text-center text-xs font-bold tabular-nums",
													children: item.quantity
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => onUpdateQuantity(item.key, 1),
													"aria-label": "Increase quantity",
													className: "w-8 h-7 flex items-center justify-center text-gray-800 hover:bg-gray-100 rounded-r-md cursor-pointer",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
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
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Order Total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: formatINR(subtotal) })]
								})
							]
						})
					] })
				}),
				items.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 bg-white border-t border-gray-200 shrink-0 space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onProceedToCheckout,
						className: "w-full py-3 px-4 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] focus-visible:ring-offset-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Proceed to Checkout · ", formatINR(subtotal)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-center text-gray-500",
						children: "Apply coupons and select COD or UPI on the Checkout page."
					})]
				})
			]
		})
	});
}
// src/components/SizeSelectModal.tsx
function SizeSelectModal({ product, onClose, onConfirmSize }) {
	const [selectedSize, setSelectedSize] = (0, import_react.useState)(null);
	const [showHint, setShowHint] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!product) return;
		setSelectedSize(null);
		setShowHint(false);
		const handleKeyDown = (e) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [product, onClose]);
	if (!product) return null;
	const availableSizes = getProductSizes(product);
	const discount = calculateDiscountPercent(product.originalPrice, product.offerPrice);
	const handleConfirm = () => {
		if (!selectedSize || isSizeOutOfStock(product, selectedSize)) {
			setShowHint(true);
			return;
		}
		onConfirmSize(product, selectedSize);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "size-select-modal-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden",
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-3.5 border-b border-gray-200 flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "size-select-modal-title",
					className: "text-base font-bold text-gray-900",
					children: "Select Size"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close size selector",
					className: "p-1.5 text-gray-500 hover:text-gray-900 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3.5 bg-[#F8F8FA] border border-gray-200 rounded-xl p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-16 h-20 rounded-lg overflow-hidden bg-gray-100 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
								src: product.imageUrl,
								alt: product.title,
								fallbackLabel: product.title,
								className: "w-full h-full object-cover object-top"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-[#9f2089]",
									children: product.category
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold text-gray-900 line-clamp-2 mt-0.5",
									children: product.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-baseline gap-2 tabular-nums mt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-base font-bold text-gray-900",
											children: formatINR(product.offerPrice)
										}),
										product.originalPrice > product.offerPrice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-gray-400 line-through",
											children: formatINR(product.originalPrice)
										}),
										discount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs font-bold text-[#038D63]",
											children: [discount, "% off"]
										})
									]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-gray-700 mb-2.5",
							children: "Choose a size to add to cart and continue to checkout:"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-4 gap-2.5",
							children: availableSizes.map((size) => {
								const active = selectedSize === size;
								const sizeOut = isSizeOutOfStock(product, size);
								const sizeQty = product.sizeQuantities && typeof product.sizeQuantities[size] === "number" ? product.sizeQuantities[size] : null;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: sizeOut,
									onClick: () => {
										setSelectedSize(size);
										setShowHint(false);
									},
									"aria-pressed": active,
									className: `min-h-[46px] py-1.5 text-sm font-bold rounded-full border transition-colors flex flex-col items-center justify-center leading-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] ${sizeOut ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" : active ? "bg-[#9f2089] text-white border-[#9f2089] cursor-pointer" : "bg-white text-gray-800 border-gray-300 hover:border-[#9f2089] hover:text-[#9f2089] cursor-pointer"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: sizeOut ? "line-through" : "",
										children: size
									}), sizeOut ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-medium text-gray-400",
										children: "Out"
									}) : sizeQty !== null && sizeQty <= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `text-[10px] font-semibold tabular-nums ${active ? "text-white/90" : "text-amber-700"}`,
										children: [sizeQty, " left"]
									})]
								}, size);
							})
						}),
						showHint && !selectedSize && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							role: "alert",
							className: "text-xs font-semibold text-red-600 mt-2",
							children: [
								"Please select a size (",
								availableSizes.join(", "),
								") to continue."
							]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleConfirm,
						className: "w-full py-3 px-4 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] focus-visible:ring-offset-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: selectedSize ? `Add Size ${selectedSize} & Go to Checkout` : "Add to Cart & Go to Checkout" })]
					})
				]
			})]
		})
	});
}
// src/components/SortBar.tsx
var SORT_OPTIONS = [
	{
		id: "relevance",
		label: "Relevance"
	},
	{
		id: "price_asc",
		label: "Price: Low to High"
	},
	{
		id: "price_desc",
		label: "Price: High to Low"
	},
	{
		id: "top_rated",
		label: "Top Rated (4.0★ & above)"
	}
];
function SortBar({ selectedCategory, searchQuery, sortBy, onSortChange, resultCount, onResetFilters }) {
	const hasFilter = selectedCategory.toLowerCase() !== "all" || searchQuery.trim().length > 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-label": "Sort and filter dresses",
		className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-5 pb-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "bg-white border border-gray-200 rounded-xl p-3.5 sm:px-5 sm:py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-base sm:text-lg font-bold text-gray-900",
						children: selectedCategory.toLowerCase() === "all" ? "All Collections" : selectedCategory
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs sm:text-sm text-gray-500 tabular-nums",
						children: [
							"· ",
							resultCount,
							" ",
							resultCount === 1 ? "Product" : "Products"
						]
					}),
					searchQuery.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs font-medium text-[#9f2089]",
						children: [
							"for “",
							searchQuery.trim(),
							"”"
						]
					}),
					hasFilter && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onResetFilters,
						className: "text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer ml-1",
						children: "Reset"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 overflow-x-auto no-scrollbar",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1 text-xs font-semibold text-gray-500 whitespace-nowrap shrink-0 mr-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpDown, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Sort by:" })]
				}), SORT_OPTIONS.map((opt) => {
					const active = sortBy === opt.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onSortChange(opt.id),
						className: `px-3 py-1.5 min-h-[34px] text-xs font-semibold rounded-full border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${active ? "bg-[#fdf2fa] text-[#9f2089] border-[#9f2089]" : "bg-white text-gray-700 border-gray-300 hover:border-gray-400"}`,
						children: opt.label
					}, opt.id);
				})]
			})]
		})
	});
}
// src/components/SplashScreen.tsx
function SplashScreen({ onComplete }) {
	const [exiting, setExiting] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let finishTimer = 0;
		const autoTimer = window.setTimeout(() => {
			setExiting(true);
			finishTimer = window.setTimeout(() => {
				onComplete();
			}, 520);
		}, 2350);
		return () => {
			window.clearTimeout(autoTimer);
			window.clearTimeout(finishTimer);
		};
	}, [onComplete]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Welcome to KAJU COLLECTION",
		className: `kaju-3d-stage fixed inset-0 z-[100] min-h-dvh flex flex-col items-center justify-center px-6 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] bg-gradient-to-b from-[#FFFFFF] via-[#fdf7fb] to-[#f8e7f4] transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${exiting ? "opacity-0 scale-110 pointer-events-none" : "opacity-100 scale-100"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"aria-hidden": "true",
			className: "pointer-events-none fixed inset-4 sm:inset-8 border border-[#9f2089]/12 rounded-2xl"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "kaju-3d-preserve relative flex flex-col items-center text-center max-w-md w-full",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "kaju-3d-preserve relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center mb-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							className: "animate-kaju-orbit-1 absolute inset-0 rounded-full border-2 border-[#9f2089]/30 shadow-[0_0_24px_rgba(159,32,137,0.12)]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							className: "animate-kaju-orbit-2 absolute inset-1.5 rounded-full border border-[#c56bb5]/40"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							"aria-hidden": "true",
							className: "animate-kaju-shadow-3d absolute -bottom-3 w-20 h-6 rounded-full bg-[#9f2089]/30 blur-md"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "animate-kaju-crest-3d kaju-3d-preserve relative w-22 h-22 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-white via-[#fdf5fb] to-[#f5d8ef] border-2 border-[#e9b3de] shadow-[0_18px_36px_-10px_rgba(159,32,137,0.35)] flex items-center justify-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									"aria-hidden": "true",
									className: "absolute inset-0 rounded-full border-2 border-[#9f2089]/25 [transform:translateZ(-10px)]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									"aria-hidden": "true",
									className: "absolute inset-1.5 rounded-full border border-white/80 [transform:translateZ(6px)]"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
									viewBox: "0 0 80 80",
									className: "w-13 h-13 sm:w-14 sm:h-14 [transform:translateZ(16px)] drop-shadow-xs",
									"aria-hidden": "true",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
										cx: "40",
										cy: "40",
										r: "34",
										fill: "none",
										stroke: "#9f2089",
										strokeWidth: "1.8",
										className: "animate-kaju-stroke"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										d: "M27 25v30M27 40l13-13M32 35l10 20M55 29c-4.5-3.2-11.5-1.6-13.5 5.2-2.2 7.5 1.8 18.8 13.5 17",
										fill: "none",
										stroke: "#9f2089",
										strokeWidth: "2.5",
										strokeLinecap: "round",
										strokeLinejoin: "round",
										className: "animate-kaju-stroke"
									})]
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "animate-kaju-rise-3d-1 font-display text-4xl sm:text-5xl font-bold tracking-[0.06em] text-[#9f2089] leading-tight text-balance",
					children: "KAJU COLLECTION"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"aria-hidden": "true",
					className: "animate-kaju-rule w-28 h-px bg-[#9f2089]/35 my-3.5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "animate-kaju-rise-3d-2 text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase text-gray-600",
					children: "Women's Boutique Dresses"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"aria-hidden": "true",
					className: "mt-7 w-44 h-0.5 bg-[#9f2089]/15 rounded-full overflow-hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "animate-kaju-progress h-full w-full bg-[#9f2089] rounded-full" })
				})
			]
		})]
	});
}
// src/components/TrustStrip.tsx
var TRUST_ITEMS = [
	{
		icon: Truck,
		label: "Free Delivery Across India"
	},
	{
		icon: Banknote,
		label: "Cash on Delivery Available"
	},
	{
		icon: RotateCcw,
		label: "7-Day Easy Returns"
	},
	{
		icon: BadgePercent,
		label: "Lowest Wholesale Prices"
	}
];
function TrustStrip() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-label": "Store assurances",
		className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-2",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "bg-white border border-gray-200 rounded-xl px-4 py-3 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4",
			children: TRUST_ITEMS.map((item) => {
				const Icon = item.icon;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5 sm:justify-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-8 h-8 rounded-full bg-[#fdf2fa] text-[#9f2089] flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs sm:text-[13px] font-semibold text-gray-800 leading-snug",
						children: item.label
					})]
				}, item.label);
			})
		})
	});
}
// src/components/WishlistDrawer.tsx
function WishlistDrawer({ isOpen, onClose, items, onRemoveFromWishlist, onMoveToBag, onRequestSize }) {
	const [selectedSizes, setSelectedSizes] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		const handleKeyDown = (e) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isOpen, onClose]);
	if (!isOpen) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "wishlist-drawer-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md bg-[#F5F5F7] h-full flex flex-col shadow-2xl border-l border-gray-200",
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 bg-white border-b border-gray-200 flex items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
						className: "w-5 h-5 text-[#9f2089] fill-[#9f2089]",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: "wishlist-drawer-title",
						className: "text-lg font-bold text-gray-900",
						children: [
							"Wishlist (",
							items.length,
							")"
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close wishlist",
					className: "p-2 -mr-2 text-gray-500 hover:text-gray-900 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex-1 overflow-y-auto px-4 py-4 space-y-3",
				children: items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white border border-gray-200 rounded-xl p-8 text-center space-y-3 mt-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
							className: "w-10 h-10 text-gray-300 mx-auto",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-lg font-bold text-gray-900",
							children: "Your wishlist is empty"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-gray-500",
							children: "Tap the heart icon on any dress to save your favorite styles for later."
						})
					]
				}) : items.map((product) => {
					const size = selectedSizes[product.id];
					const outOfStock = isProductOutOfStock(product);
					const discount = calculateDiscountPercent(product.originalPrice, product.offerPrice);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-gray-200 rounded-xl p-3.5 flex gap-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-20 h-28 rounded-lg overflow-hidden bg-[#F5F5F7] shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
								src: product.imageUrl,
								alt: product.title,
								fallbackLabel: product.title,
								className: "w-full h-full object-cover object-top"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 min-w-0 flex flex-col justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-semibold text-gray-900 line-clamp-2",
									children: product.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onRemoveFromWishlist(product.id),
									"aria-label": `Remove ${product.title} from wishlist`,
									className: "p-1 text-gray-400 hover:text-red-600 cursor-pointer shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline gap-2 tabular-nums mt-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-bold text-gray-900",
										children: formatINR(product.offerPrice)
									}),
									product.originalPrice > product.offerPrice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-gray-400 line-through",
										children: formatINR(product.originalPrice)
									}),
									discount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-bold text-[#038D63]",
										children: [discount, "% off"]
									})
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2.5 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-4 gap-1",
									children: DRESS_SIZES.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setSelectedSizes((prev) => ({
											...prev,
											[product.id]: s
										})),
										className: `h-6 text-[11px] font-semibold rounded-full border cursor-pointer ${size === s ? "bg-[#fdf2fa] text-[#9f2089] border-[#9f2089]" : "bg-white text-gray-700 border-gray-300"}`,
										children: s
									}, s))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: outOfStock,
									onClick: () => {
										if (outOfStock) return;
										if (!size) {
											onRequestSize(product);
											return;
										}
										onMoveToBag(product, size);
									},
									className: `w-full py-2 px-3 min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold rounded-md transition-colors ${outOfStock ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "text-white bg-[#9f2089] hover:bg-[#821970] cursor-pointer"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: outOfStock ? "Out of Stock" : size ? `Move to Cart (${size})` : "Move to Cart" })]
								})]
							})]
						})]
					}, product.id);
				})
			})]
		})
	});
}
// src/firebase.ts
var ADMIN_EMAIL = "kajucollection0@gmail.com";
var FIREBASE_PROJECT_ID = "kaju-collection-be1ca";
var app = initializeApp({
	apiKey: "AIzaSyDbOgffg0P0BCaGo1vZlOgH7wOGqVZi2MY",
	authDomain: "kaju-collection-be1ca.firebaseapp.com",
	projectId: FIREBASE_PROJECT_ID,
	storageBucket: "kaju-collection-be1ca.firebasestorage.app",
	messagingSenderId: "214733556101",
	appId: "1:214733556101:web:7eb7580fcfd50617d01cec",
	measurementId: "G-6XT1YBPZLB"
});
var auth = getAuth(app);
var firestoreInstance;
try {
	firestoreInstance = initializeFirestore(app, { experimentalForceLongPolling: true });
} catch {
	firestoreInstance = getFirestore(app);
}
var db = firestoreInstance;
function isAdminEmail(user) {
	return Boolean(user && !user.isAnonymous && user.email && user.email.trim().toLowerCase() === "kajucollection0@gmail.com");
}
function isAdminUser(user) {
	return Boolean(user && !user.isAnonymous && user.emailVerified && user.email && user.email.trim().toLowerCase() === "kajucollection0@gmail.com");
}
function isUnverifiedAdminEmail(user) {
	return Boolean(user && !user.emailVerified && user.email && user.email.trim().toLowerCase() === "kajucollection0@gmail.com");
}
var OperationType = /* @__PURE__ */ function(OperationType) {
	OperationType["CREATE"] = "create";
	OperationType["UPDATE"] = "update";
	OperationType["DELETE"] = "delete";
	OperationType["LIST"] = "list";
	OperationType["GET"] = "get";
	OperationType["WRITE"] = "write";
	return OperationType;
}({});
function buildFirestoreErrorInfo(error, operationType, path) {
	return {
		error: error instanceof Error ? error.message : String(error),
		authInfo: {
			userId: auth.currentUser?.uid,
			email: auth.currentUser?.email,
			emailVerified: auth.currentUser?.emailVerified,
			isAnonymous: auth.currentUser?.isAnonymous,
			tenantId: auth.currentUser?.tenantId,
			providerInfo: auth.currentUser?.providerData?.map((provider) => ({
				providerId: provider.providerId,
				email: provider.email
			})) || []
		},
		operationType,
		path
	};
}
function handleFirestoreError(error, operationType, path) {
	const errInfo = buildFirestoreErrorInfo(error, operationType, path);
	console.error("Firestore Error: ", JSON.stringify(errInfo));
	throw new Error(JSON.stringify(errInfo));
}
async function testConnection() {
	if (typeof navigator !== "undefined" && !navigator.onLine) return false;
	try {
		await getDocFromServer(doc(db, "products", "connection_check"));
		return true;
	} catch (error) {
		if (error instanceof Error && error.message.includes("the client is offline")) return false;
		return true;
	}
}
// src/utils/adminAlerts.ts
var ADMIN_ALERT_ENABLED_KEY = "kaju_admin_order_alert_enabled_v1";
var sharedAudioCtx = null;
function getOrCreateAudioContext() {
	if (typeof window === "undefined") return null;
	const AudioCtx = window.AudioContext || window.webkitAudioContext;
	if (!AudioCtx) return null;
	if (!sharedAudioCtx || sharedAudioCtx.state === "closed") sharedAudioCtx = new AudioCtx();
	return sharedAudioCtx;
}
function unlockAdminAudio() {
	try {
		const ctx = getOrCreateAudioContext();
		if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
	} catch {}
}
function getAdminAlertEnabled() {
	try {
		return window.localStorage.getItem(ADMIN_ALERT_ENABLED_KEY) !== "0";
	} catch {
		return true;
	}
}
function setAdminAlertEnabled(enabled) {
	try {
		window.localStorage.setItem(ADMIN_ALERT_ENABLED_KEY, enabled ? "1" : "0");
	} catch {}
}
function triggerOrderVibration() {
	if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return false;
	try {
		return navigator.vibrate([
			220,
			90,
			220,
			90,
			440,
			120,
			260
		]);
	} catch {
		return false;
	}
}
/**
* Plays a unique, unmistakable KAJU COLLECTION boutique chime synthesized via Web Audio API:
* Two cascading jewel-toned D-major-9 crystal bell phrases with warm octave shimmer.
*/
async function playUniqueOrderChime() {
	try {
		const ctx = getOrCreateAudioContext();
		if (!ctx) return false;
		if (ctx.state === "suspended") await ctx.resume().catch(() => {});
		if (ctx.state !== "running") return false;
		const masterGain = ctx.createGain();
		masterGain.gain.setValueAtTime(.42, ctx.currentTime);
		masterGain.connect(ctx.destination);
		const notes = [
			{
				freq: 587.33,
				start: 0,
				duration: .34,
				gain: .32
			},
			{
				freq: 739.99,
				start: .09,
				duration: .34,
				gain: .3
			},
			{
				freq: 880,
				start: .18,
				duration: .38,
				gain: .34
			},
			{
				freq: 1318.51,
				start: .27,
				duration: .48,
				gain: .28
			},
			{
				freq: 1174.66,
				start: .38,
				duration: .65,
				gain: .36
			},
			{
				freq: 880,
				start: .66,
				duration: .3,
				gain: .28
			},
			{
				freq: 1174.66,
				start: .76,
				duration: .42,
				gain: .35
			},
			{
				freq: 1479.98,
				start: .87,
				duration: .72,
				gain: .32
			}
		];
		const now = ctx.currentTime + .02;
		for (const note of notes) {
			const t0 = now + note.start;
			const osc1 = ctx.createOscillator();
			const gain1 = ctx.createGain();
			osc1.type = "sine";
			osc1.frequency.setValueAtTime(note.freq, t0);
			gain1.gain.setValueAtTime(1e-4, t0);
			gain1.gain.exponentialRampToValueAtTime(note.gain, t0 + .014);
			gain1.gain.exponentialRampToValueAtTime(1e-4, t0 + note.duration);
			osc1.connect(gain1);
			gain1.connect(masterGain);
			osc1.start(t0);
			osc1.stop(t0 + note.duration + .03);
			const osc2 = ctx.createOscillator();
			const gain2 = ctx.createGain();
			osc2.type = "triangle";
			osc2.frequency.setValueAtTime(note.freq * 2, t0);
			gain2.gain.setValueAtTime(1e-4, t0);
			gain2.gain.exponentialRampToValueAtTime(note.gain * .26, t0 + .01);
			gain2.gain.exponentialRampToValueAtTime(1e-4, t0 + note.duration * .55);
			osc2.connect(gain2);
			gain2.connect(masterGain);
			osc2.start(t0);
			osc2.stop(t0 + note.duration * .6 + .02);
		}
		return true;
	} catch {
		return false;
	}
}
async function triggerAdminNewOrderAlert(force = false) {
	if (!force && !getAdminAlertEnabled()) return {
		soundPlayed: false,
		vibrated: false
	};
	const vibrated = triggerOrderVibration();
	return {
		soundPlayed: await playUniqueOrderChime(),
		vibrated
	};
}
// src/config/seo.config.ts
var SEO_CONFIG = {
	siteName: "KAJU COLLECTION",
	alternateNames: [
		"kajucollection",
		"Kaju Collection",
		"Kaju Collection Dresses"
	],
	productionDomain: "https://kajucollection.unaux.com",
	alternateProductionDomains: ["https://kajucollection.netlify.app"],
	defaultTitle: "KAJU COLLECTION — Women's Boutique Dresses Online",
	titleTemplate: "%s — KAJU COLLECTION",
	defaultDescription: "Shop KAJU COLLECTION for curated women's Kurtis, Sarees, Gowns, and festive dresses across India with free delivery and Cash on Delivery.",
	defaultKeywords: "KAJU COLLECTION, kajucollection, Kaju Collection, women's boutique dresses, kurtis online, sarees online, festive gowns, ethnic wear India",
	defaultSocialImage: "/og-cover.jpg",
	defaultSocialImageWidth: 1200,
	defaultSocialImageHeight: 630,
	defaultFavicon: "/favicon.svg?v=2",
	locale: "en_IN",
	language: "en",
	themeColor: "#9f2089",
	organization: {
		name: "KAJU COLLECTION",
		alternateName: "kajucollection",
		email: "kajucollection0@gmail.com",
		country: "India",
		priceRange: "₹₹",
		currenciesAccepted: "INR",
		paymentAccepted: "Cash on Delivery, UPI",
		logoPath: "/favicon-512x512.png",
		developer: {
			name: "Codeweave Technology",
			founderName: "Kanheilal Behera",
			url: "https://codeweavetechnology.blogspot.com/"
		}
	},
	socialProfiles: [],
	analytics: {
		gaMeasurementId: "".trim(),
		gtmId: "".trim(),
		googleSiteVerification: "".trim(),
		bingSiteVerification: "".trim()
	},
	sitemap: {
		publicRoutes: [{
			path: "/",
			changefreq: "daily",
			priority: "1.0"
		}],
		productPathPrefix: "/product/",
		excludedViews: [
			"admin",
			"orders",
			"checkout",
			"not_found"
		],
		excludedPaths: [
			"/admin",
			"/orders",
			"/checkout",
			"/login"
		]
	}
};
function getActiveOrigin() {
	if (typeof window !== "undefined" && window.location?.origin) return window.location.origin;
	return SEO_CONFIG.productionDomain;
}
// src/utils/analytics.ts
var initialized = false;
function isConfiguredToken(value) {
	const trimmed = value.trim();
	if (!trimmed) return false;
	const upper = trimmed.toUpperCase();
	return !upper.includes("MY_") && !upper.includes("YOUR_") && !upper.includes("PLACEHOLDER") && !upper.includes("XXXX");
}
function setVerificationMeta(name, content) {
	if (typeof document === "undefined" || !isConfiguredToken(content)) return;
	let el = document.querySelector(`meta[name="${name}"]`);
	if (!el) {
		el = document.createElement("meta");
		el.name = name;
		document.head.appendChild(el);
	}
	el.content = content;
}
function initAnalyticsAndVerification() {
	if (initialized || typeof window === "undefined" || typeof document === "undefined") return;
	initialized = true;
	const { googleSiteVerification, bingSiteVerification, gaMeasurementId, gtmId } = SEO_CONFIG.analytics;
	setVerificationMeta("google-site-verification", googleSiteVerification);
	setVerificationMeta("msvalidate.01", bingSiteVerification);
	if (isConfiguredToken(gtmId) && /^GTM-[A-Z0-9]+$/i.test(gtmId)) {
		window.dataLayer = window.dataLayer || [];
		window.dataLayer.push({
			"gtm.start": Date.now(),
			event: "gtm.js"
		});
		const script = document.createElement("script");
		script.async = true;
		script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
		document.head.appendChild(script);
	}
	if (isConfiguredToken(gaMeasurementId) && /^G-[A-Z0-9]+$/i.test(gaMeasurementId)) {
		window.dataLayer = window.dataLayer || [];
		window.gtag = function gtag(...args) {
			window.dataLayer?.push(args);
		};
		window.gtag("js", /* @__PURE__ */ new Date());
		window.gtag("config", gaMeasurementId, { send_page_view: false });
		const script = document.createElement("script");
		script.async = true;
		script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`;
		document.head.appendChild(script);
	}
}
function trackSeoPageView(pageUrl, pageTitle) {
	if (typeof window === "undefined") return;
	const { gaMeasurementId } = SEO_CONFIG.analytics;
	if (typeof window.gtag === "function" && isConfiguredToken(gaMeasurementId) && /^G-[A-Z0-9]+$/i.test(gaMeasurementId)) window.gtag("event", "page_view", {
		page_title: pageTitle,
		page_location: pageUrl
	});
}
// src/utils/share.ts
function getBaseOriginAndPath() {
	if (typeof window === "undefined") return {
		origin: "https://kajucollection.unaux.com",
		pathname: "/"
	};
	const rawPath = window.location.pathname || "/";
	const cleanPath = rawPath === "/index.html" ? "/" : rawPath;
	return {
		origin: window.location.origin,
		pathname: cleanPath
	};
}
function getStoreShareUrl() {
	const { origin } = getBaseOriginAndPath();
	return `${origin}/`;
}
function getCategoryShareUrl(category) {
	const base = getStoreShareUrl();
	const cleanCat = category.trim();
	if (!cleanCat || cleanCat.toLowerCase() === "all") return base;
	return `${base}?category=${encodeURIComponent(cleanCat)}`;
}
function getProductShareUrl(productId) {
	const { origin } = getBaseOriginAndPath();
	return `${origin}/product/${encodeURIComponent(productId)}`;
}
function cleanSnippet(text, maxLen = 155) {
	const normalized = (text || "").replace(/\s+/g, " ").trim();
	if (!normalized) return "";
	if (normalized.length <= maxLen) return normalized;
	return `${normalized.slice(0, maxLen - 1).trimEnd()}…`;
}
function buildSocialLinks(url, richMessage, shortSocialText) {
	const encodedUrl = encodeURIComponent(url);
	const encodedRich = encodeURIComponent(richMessage);
	const encodedShort = encodeURIComponent(shortSocialText);
	return {
		whatsappHref: `https://wa.me/?text=${encodedRich}`,
		facebookHref: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedShort}`,
		twitterHref: `https://twitter.com/intent/tweet?text=${encodedShort}&url=${encodedUrl}`,
		telegramHref: `https://t.me/share/url?url=${encodedUrl}&text=${encodedShort}`,
		linkedinHref: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`
	};
}
function buildProductSharePayload(product, reviews = []) {
	const productReviews = reviews.filter((r) => r.productId === product.id);
	const reviewCount = productReviews.length;
	const avgRating = reviewCount > 0 ? Math.min(5, Math.max(1, productReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviewCount)) : 0;
	const discountPercent = calculateDiscountPercent(product.originalPrice, product.offerPrice);
	const primaryImage = getProductImages(product)[0] || product.imageUrl || "/og-cover.jpg";
	const availableSizes = getProductSizes(product).filter((s) => !isSizeOutOfStock(product, s));
	const sizesText = isProductOutOfStock(product) ? "Currently Out of Stock" : availableSizes.length > 0 ? `Sizes: ${availableSizes.join(", ")}` : "";
	const priceText = formatINR(product.offerPrice);
	const originalPriceText = product.originalPrice > product.offerPrice ? formatINR(product.originalPrice) : void 0;
	const rawDesc = product.description || product.aboutItem || (product.fabric ? `Crafted in ${product.fabric} — curated ${product.category || "boutique dress"} from KAJU COLLECTION.` : `Curated ${product.category || "women’s boutique dress"} from KAJU COLLECTION with Free Delivery across India.`);
	const description = cleanSnippet(rawDesc, 165);
	const ratingLine = reviewCount > 0 ? `⭐ Rating: ${avgRating.toFixed(1)}/5 (${reviewCount} verified ${reviewCount === 1 ? "review" : "reviews"})` : "✨ Boutique Featured Arrival";
	const priceLine = originalPriceText ? `💰 Offer Price: ${priceText} (MRP ${originalPriceText}${discountPercent > 0 ? ` · ${discountPercent}% OFF` : ""})` : `💰 Price: ${priceText}`;
	const url = getProductShareUrl(product.id);
	const richMessage = [
		`✨ *KAJU COLLECTION*`,
		`*${product.title}*`,
		priceLine,
		ratingLine,
		sizesText ? `👗 ${sizesText}` : "",
		description ? `📝 ${description}` : "",
		`🚚 Free Delivery Across India · COD & UPI Available`,
		`🛍️ Order here: ${url}`
	].filter(Boolean).join("\n");
	const shortSocialText = [
		`${product.title} — ${priceText}`,
		discountPercent > 0 ? `(${discountPercent}% OFF)` : "",
		reviewCount > 0 ? `· ★ ${avgRating.toFixed(1)}/5 (${reviewCount})` : "",
		description ? `— ${cleanSnippet(rawDesc, 85)}` : "",
		"at KAJU COLLECTION"
	].filter(Boolean).join(" ");
	const links = buildSocialLinks(url, richMessage, shortSocialText);
	return {
		kind: "product",
		title: product.title,
		subtitle: product.category || "Boutique Collection",
		description,
		priceText,
		originalPriceText,
		discountPercent,
		rating: reviewCount > 0 ? avgRating : void 0,
		reviewCount,
		sizesText,
		imageUrl: primaryImage,
		url,
		richMessage,
		shortSocialText,
		...links
	};
}
function buildStoreSharePayload() {
	const url = getStoreShareUrl();
	const title = "KAJU COLLECTION — Women's Boutique Dresses Online";
	const description = "Explore curated women's Kurtis, Sarees, Gowns, and festive ethnic wear with Free Delivery across India, Cash on Delivery, and UPI payments.";
	const richMessage = [
		"✨ *KAJU COLLECTION — Women’s Boutique Dresses*",
		"👗 Curated Kurtis, Sarees, Gowns & Festive Ethnic Wear",
		"🚚 Free Delivery Across India · Cash on Delivery & Instant UPI",
		"🔁 7-Day Easy Returns & Size Exchanges",
		`🛍️ Shop Now: ${url}`
	].join("\n");
	const shortSocialText = "Shop KAJU COLLECTION for curated women's Kurtis, Sarees, Gowns & festive dresses with Free Delivery across India & COD!";
	return {
		kind: "store",
		title,
		subtitle: "Official Boutique Store",
		description,
		imageUrl: "/og-cover.jpg",
		url,
		richMessage,
		shortSocialText,
		...buildSocialLinks(url, richMessage, shortSocialText)
	};
}
function sanitizeFileSlug(value) {
	return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "kaju-collection-dress";
}
async function createShareImageFile(imageUrl, title) {
	if (!imageUrl || typeof window === "undefined" || typeof File === "undefined") return null;
	let objectUrl = null;
	try {
		let imgSrc = imageUrl;
		if (!imageUrl.startsWith("data:") && !imageUrl.startsWith("blob:")) try {
			const response = await fetch(imageUrl, { mode: "cors" });
			if (response.ok) {
				const blob = await response.blob();
				if (blob.type.startsWith("image/")) {
					objectUrl = URL.createObjectURL(blob);
					imgSrc = objectUrl;
				}
			}
		} catch {}
		const img = await new Promise((resolve, reject) => {
			const el = new Image();
			if (!imgSrc.startsWith("data:") && !imgSrc.startsWith("blob:")) el.crossOrigin = "anonymous";
			el.onload = () => resolve(el);
			el.onerror = () => reject(/* @__PURE__ */ new Error("Image decode failed"));
			el.src = imgSrc;
		});
		const scale = Math.min(1, 1200 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
		const width = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
		const height = Math.max(1, Math.round((img.naturalHeight || 800) * scale));
		const canvas = document.createElement("canvas");
		canvas.width = width;
		canvas.height = height;
		const ctx = canvas.getContext("2d");
		if (!ctx) return null;
		ctx.fillStyle = "#FFFFFF";
		ctx.fillRect(0, 0, width, height);
		ctx.drawImage(img, 0, 0, width, height);
		const jpegBlob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", .9));
		if (!jpegBlob) return null;
		return new File([jpegBlob], `${sanitizeFileSlug(title)}.jpg`, { type: "image/jpeg" });
	} catch {
		return null;
	} finally {
		if (objectUrl) URL.revokeObjectURL(objectUrl);
	}
}
// src/utils/seo.ts
var INDEX_ROBOTS = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
var NOINDEX_ROBOTS = "noindex, nofollow";
function setMetaContent(selector, attrName, attrValue, content) {
	let el = document.querySelector(selector);
	if (!el) {
		el = document.createElement("meta");
		el.setAttribute(attrName, attrValue);
		document.head.appendChild(el);
	}
	el.content = content;
}
function removeMetaIfExists(selector) {
	const el = document.querySelector(selector);
	if (el) el.remove();
}
function getAbsoluteShareImage(rawUrl, origin) {
	if (!rawUrl) return `${origin}${SEO_CONFIG.defaultSocialImage}`;
	const trimmed = rawUrl.trim();
	if (/^https?:\/\//i.test(trimmed)) return trimmed;
	if (trimmed.startsWith("/")) return `${origin}${trimmed}`;
	return `${origin}${SEO_CONFIG.defaultSocialImage}`;
}
function truncateSeo(text, maxLen) {
	const cleaned = text.replace(/\s+/g, " ").trim();
	if (cleaned.length <= maxLen) return cleaned;
	return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}
function updateDynamicSeo(params) {
	if (typeof document === "undefined" || typeof window === "undefined") return;
	const { currentView, activeProduct, products, reviews, selectedCategory, searchQuery = "" } = params;
	const origin = getActiveOrigin();
	let pageTitle = SEO_CONFIG.defaultTitle;
	let pageDescription = SEO_CONFIG.defaultDescription;
	let canonicalUrl = getStoreShareUrl();
	let ogType = "website";
	let ogImage = `${origin}${SEO_CONFIG.defaultSocialImage}`;
	let ogImageAlt = SEO_CONFIG.defaultTitle;
	let robotsDirective = INDEX_ROBOTS;
	if (currentView === "product") {
		if (activeProduct) {
			const productReviews = reviews.filter((r) => r.productId === activeProduct.id);
			const reviewCount = productReviews.length;
			const avgRating = reviewCount > 0 ? Math.min(5, Math.max(1, productReviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviewCount)) : 0;
			const priceLabel = formatINR(activeProduct.offerPrice);
			const ratingSuffix = reviewCount > 0 ? ` · ★ ${avgRating.toFixed(1)} (${reviewCount})` : "";
			pageTitle = truncateSeo(`${activeProduct.title} (${priceLabel}) — ${SEO_CONFIG.siteName}`, 65);
			pageDescription = truncateSeo(`${activeProduct.description || activeProduct.aboutItem || `Buy ${activeProduct.title} at ${priceLabel}${ratingSuffix} from ${SEO_CONFIG.siteName}.`} ${priceLabel}${ratingSuffix} · Free Delivery & Cash on Delivery.`, 160);
			canonicalUrl = getProductShareUrl(activeProduct.id);
			ogType = "product";
			ogImage = getAbsoluteShareImage(getProductImages(activeProduct)[0] || activeProduct.imageUrl, origin);
			ogImageAlt = `${activeProduct.title} — ${SEO_CONFIG.siteName}`;
			setMetaContent("meta[property=\"product:price:amount\"]", "property", "product:price:amount", String(activeProduct.offerPrice));
			setMetaContent("meta[property=\"product:price:currency\"]", "property", "product:price:currency", SEO_CONFIG.organization.currenciesAccepted);
		} else {
			robotsDirective = NOINDEX_ROBOTS;
			pageTitle = `Dress Not Found — ${SEO_CONFIG.siteName}`;
			pageDescription = "This dress is no longer available. Browse all curated Kurtis, Sarees, and Gowns at KAJU COLLECTION.";
			removeMetaIfExists("meta[property=\"product:price:amount\"]");
			removeMetaIfExists("meta[property=\"product:price:currency\"]");
		}
	} else {
		removeMetaIfExists("meta[property=\"product:price:amount\"]");
		removeMetaIfExists("meta[property=\"product:price:currency\"]");
		if (currentView === "storefront") {
			const cleanQuery = searchQuery.trim();
			const hasCategory = selectedCategory && selectedCategory.toLowerCase() !== "all";
			if (cleanQuery.length > 0) {
				robotsDirective = "noindex, follow";
				canonicalUrl = hasCategory ? getCategoryShareUrl(selectedCategory) : getStoreShareUrl();
				pageTitle = truncateSeo(`Search: ${cleanQuery} — ${SEO_CONFIG.siteName}`, 65);
				pageDescription = truncateSeo(`Browse search results for "${cleanQuery}" at ${SEO_CONFIG.siteName} with Free Delivery across India and Cash on Delivery.`, 160);
			} else if (hasCategory) {
				canonicalUrl = getCategoryShareUrl(selectedCategory);
				pageTitle = truncateSeo(`${selectedCategory} Dresses Online — ${SEO_CONFIG.siteName}`, 60);
				pageDescription = truncateSeo(`Shop curated ${selectedCategory} dresses at ${SEO_CONFIG.siteName} with Free Delivery across India, Cash on Delivery, and UPI.`, 160);
			}
		} else if (currentView === "orders") {
			robotsDirective = NOINDEX_ROBOTS;
			pageTitle = `My Orders & Delivery Tracking — ${SEO_CONFIG.siteName}`;
			pageDescription = "Track your KAJU COLLECTION dress orders, shipment status, and invoices.";
		} else if (currentView === "checkout") {
			robotsDirective = NOINDEX_ROBOTS;
			pageTitle = `Secure Checkout — ${SEO_CONFIG.siteName}`;
			pageDescription = "Complete your KAJU COLLECTION order securely with Cash on Delivery or UPI.";
		} else if (currentView === "admin") {
			robotsDirective = NOINDEX_ROBOTS;
			pageTitle = `Store Administration — ${SEO_CONFIG.siteName}`;
			pageDescription = `Private store management console for ${SEO_CONFIG.siteName}.`;
		} else if (currentView === "not_found") {
			robotsDirective = NOINDEX_ROBOTS;
			pageTitle = `Page Not Found (404) — ${SEO_CONFIG.siteName}`;
			pageDescription = "The page you requested could not be found. Explore women’s Kurtis, Sarees, and Gowns at KAJU COLLECTION.";
			canonicalUrl = `${origin}/`;
		}
	}
	document.title = pageTitle;
	let canonicalLink = document.querySelector("link[rel=\"canonical\"]");
	if (!canonicalLink) {
		canonicalLink = document.createElement("link");
		canonicalLink.rel = "canonical";
		document.head.appendChild(canonicalLink);
	}
	canonicalLink.href = canonicalUrl;
	setMetaContent("meta[name=\"robots\"]", "name", "robots", robotsDirective);
	setMetaContent("meta[name=\"googlebot\"]", "name", "googlebot", robotsDirective);
	setMetaContent("meta[name=\"description\"]", "name", "description", pageDescription);
	setMetaContent("meta[property=\"og:type\"]", "property", "og:type", ogType);
	setMetaContent("meta[property=\"og:url\"]", "property", "og:url", canonicalUrl);
	setMetaContent("meta[property=\"og:title\"]", "property", "og:title", pageTitle);
	setMetaContent("meta[property=\"og:description\"]", "property", "og:description", pageDescription);
	setMetaContent("meta[property=\"og:image\"]", "property", "og:image", ogImage);
	setMetaContent("meta[property=\"og:image:secure_url\"]", "property", "og:image:secure_url", ogImage);
	setMetaContent("meta[property=\"og:image:alt\"]", "property", "og:image:alt", ogImageAlt);
	setMetaContent("meta[name=\"twitter:title\"]", "name", "twitter:title", pageTitle);
	setMetaContent("meta[name=\"twitter:description\"]", "name", "twitter:description", pageDescription);
	setMetaContent("meta[name=\"twitter:image\"]", "name", "twitter:image", ogImage);
	setMetaContent("meta[name=\"twitter:image:alt\"]", "name", "twitter:image:alt", ogImageAlt);
	const scriptId = "kaju-dynamic-jsonld";
	let jsonLdScript = document.getElementById(scriptId);
	if (!jsonLdScript) {
		jsonLdScript = document.createElement("script");
		jsonLdScript.id = scriptId;
		jsonLdScript.type = "application/ld+json";
		document.head.appendChild(jsonLdScript);
	}
	if (robotsDirective === NOINDEX_ROBOTS) jsonLdScript.textContent = "";
	else if (currentView === "product" && activeProduct) {
		const productReviews = reviews.filter((r) => r.productId === activeProduct.id);
		const reviewCount = productReviews.length;
		const avgRating = reviewCount > 0 ? Math.min(5, Math.max(1, productReviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviewCount)) : 0;
		const outOfStock = isProductOutOfStock(activeProduct);
		const images = getProductImages(activeProduct).map((img) => getAbsoluteShareImage(img, origin));
		const productSchema = {
			"@type": "Product",
			name: activeProduct.title,
			description: activeProduct.description || activeProduct.aboutItem || `${activeProduct.title} from ${SEO_CONFIG.siteName}`,
			sku: activeProduct.id,
			category: activeProduct.category || "Women's Dresses",
			image: images.length > 0 ? images : [`${origin}${SEO_CONFIG.defaultSocialImage}`],
			brand: {
				"@type": "Brand",
				name: SEO_CONFIG.siteName
			},
			offers: {
				"@type": "Offer",
				url: canonicalUrl,
				priceCurrency: SEO_CONFIG.organization.currenciesAccepted,
				price: String(activeProduct.offerPrice),
				availability: outOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
				itemCondition: "https://schema.org/NewCondition",
				seller: {
					"@type": "Organization",
					name: SEO_CONFIG.siteName
				}
			}
		};
		if (reviewCount > 0) {
			productSchema.aggregateRating = {
				"@type": "AggregateRating",
				ratingValue: avgRating.toFixed(1),
				reviewCount: String(reviewCount),
				bestRating: "5",
				worstRating: "1"
			};
			productSchema.review = productReviews.slice(0, 5).map((r) => ({
				"@type": "Review",
				author: {
					"@type": "Person",
					name: r.customerName || "Verified Customer"
				},
				reviewRating: {
					"@type": "Rating",
					ratingValue: String(r.rating),
					bestRating: "5",
					worstRating: "1"
				},
				...r.comment ? { reviewBody: r.comment } : {}
			}));
		}
		const breadcrumbSchema = {
			"@type": "BreadcrumbList",
			itemListElement: [
				{
					"@type": "ListItem",
					position: 1,
					name: "Home",
					item: getStoreShareUrl()
				},
				...activeProduct.category ? [{
					"@type": "ListItem",
					position: 2,
					name: activeProduct.category,
					item: getCategoryShareUrl(activeProduct.category)
				}] : [],
				{
					"@type": "ListItem",
					position: activeProduct.category ? 3 : 2,
					name: activeProduct.title,
					item: canonicalUrl
				}
			]
		};
		jsonLdScript.textContent = JSON.stringify({
			"@context": "https://schema.org",
			"@graph": [
				{
					"@type": "WebPage",
					name: pageTitle,
					description: pageDescription,
					url: canonicalUrl,
					inLanguage: "en-IN"
				},
				productSchema,
				breadcrumbSchema
			]
		});
	} else if (currentView === "storefront") {
		const itemListElements = products.slice(0, 20).map((item, idx) => {
			const itemReviews = reviews.filter((r) => r.productId === item.id);
			const count = itemReviews.length;
			const avg = count > 0 ? Math.min(5, Math.max(1, itemReviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / count)) : 0;
			const itemImages = getProductImages(item);
			const itemOutOfStock = isProductOutOfStock(item);
			return {
				"@type": "ListItem",
				position: idx + 1,
				item: {
					"@type": "Product",
					name: item.title,
					url: getProductShareUrl(item.id),
					image: getAbsoluteShareImage(itemImages[0] || item.imageUrl, origin),
					category: item.category || "Women's Dresses",
					brand: {
						"@type": "Brand",
						name: SEO_CONFIG.siteName
					},
					offers: {
						"@type": "Offer",
						priceCurrency: SEO_CONFIG.organization.currenciesAccepted,
						price: String(item.offerPrice),
						availability: itemOutOfStock ? "https://schema.org/OutOfStock" : "https://schema.org/InStock"
					},
					...count > 0 ? { aggregateRating: {
						"@type": "AggregateRating",
						ratingValue: avg.toFixed(1),
						reviewCount: String(count),
						bestRating: "5",
						worstRating: "1"
					} } : {}
				}
			};
		});
		const hasCategory = selectedCategory && selectedCategory.toLowerCase() !== "all";
		jsonLdScript.textContent = JSON.stringify({
			"@context": "https://schema.org",
			"@graph": [
				{
					"@type": "CollectionPage",
					name: pageTitle,
					description: pageDescription,
					url: canonicalUrl,
					inLanguage: "en-IN"
				},
				{
					"@type": "BreadcrumbList",
					itemListElement: [{
						"@type": "ListItem",
						position: 1,
						name: "Home",
						item: getStoreShareUrl()
					}, ...hasCategory ? [{
						"@type": "ListItem",
						position: 2,
						name: selectedCategory,
						item: getCategoryShareUrl(selectedCategory)
					}] : []]
				},
				...itemListElements.length > 0 ? [{
					"@type": "ItemList",
					name: hasCategory ? `${SEO_CONFIG.siteName} ${selectedCategory}` : `${SEO_CONFIG.siteName} Boutique Dress Catalog`,
					numberOfItems: products.length,
					itemListElement: itemListElements
				}] : []
			]
		});
	} else jsonLdScript.textContent = "";
	trackSeoPageView(canonicalUrl, pageTitle);
}
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
// src/App.tsx
var AdminPanel = (0, import_react.lazy)(() => __vitePreload(() => import("./AdminPanel-C40PUPV3.js").then((m) => ({ default: m.AdminPanel })), __vite__mapDeps([0,1,2,3,4,5])));
var AuthModal = (0, import_react.lazy)(() => __vitePreload(() => import("./AuthModal-DnOAE9FH.js").then((m) => ({ default: m.AuthModal })), __vite__mapDeps([6,1,2,3,7,4,5])));
var CheckoutPage = (0, import_react.lazy)(() => __vitePreload(() => import("./CheckoutPage-COYFF0Tm.js").then((m) => ({ default: m.CheckoutPage })), __vite__mapDeps([8,1,2,3,5])));
var OrderHistoryList = (0, import_react.lazy)(() => __vitePreload(() => import("./OrderHistoryList-LrAfwrYM.js").then((m) => ({ default: m.OrderHistoryList })), __vite__mapDeps([7,1,2,3,4,5])));
var PolicyModal = (0, import_react.lazy)(() => __vitePreload(() => import("./PolicyModal-CA2D86oh.js").then((m) => ({ default: m.PolicyModal })), __vite__mapDeps([9,1,2,5])));
var ProductDetailPage = (0, import_react.lazy)(() => __vitePreload(() => import("./ProductDetailPage-B19EFD-g.js").then((m) => ({ default: m.ProductDetailPage })), __vite__mapDeps([10,1,2,11,5])));
var ProductQuickViewModal = (0, import_react.lazy)(() => __vitePreload(() => import("./ProductQuickViewModal-BxdJXa91.js").then((m) => ({ default: m.ProductQuickViewModal })), __vite__mapDeps([12,1,2,11,5])));
var ShareSheetModal = (0, import_react.lazy)(() => __vitePreload(() => import("./ShareSheetModal-Djl_MI0M.js").then((m) => ({ default: m.ShareSheetModal })), __vite__mapDeps([11,1,2,5])));
var BAG_STORAGE_KEY = "kaju_collection_bag_v1";
var WISHLIST_STORAGE_KEY = "kaju_collection_wishlist_v1";
var LOCAL_ORDERS_KEY = "kaju_collection_local_orders_v1";
var STRICT_LOGOUT_KEY = "kaju_strict_logged_out_v1";
function isValidProductDocId(id) {
	return /^[a-zA-Z0-9_-]{1,128}$/.test(id);
}
function mapFirestoreProduct(id, data) {
	let parsedSizeQuantities;
	if (data.sizeQuantities && typeof data.sizeQuantities === "object" && !Array.isArray(data.sizeQuantities)) {
		const rawMap = data.sizeQuantities;
		const map = {};
		let hasAny = false;
		for (const s of DRESS_SIZES) if (typeof rawMap[s] === "number" && Number.isFinite(rawMap[s])) {
			map[s] = Math.max(0, Math.floor(rawMap[s]));
			hasAny = true;
		}
		if (hasAny) parsedSizeQuantities = map;
	}
	return {
		id,
		category: String(data.category || ""),
		title: String(data.title || ""),
		originalPrice: Number(data.originalPrice) || 0,
		offerPrice: Number(data.offerPrice) || 0,
		rating: Number(data.rating) || 0,
		imageUrl: String(data.imageUrl || ""),
		imageUrls: Array.isArray(data.imageUrls) ? data.imageUrls.map(String).filter(Boolean).slice(0, 4) : void 0,
		aboutItem: data.aboutItem ? String(data.aboutItem) : void 0,
		description: data.description ? String(data.description) : void 0,
		fabric: data.fabric ? String(data.fabric) : void 0,
		sizes: Array.isArray(data.sizes) ? data.sizes.map((s) => String(s).trim().toUpperCase()).filter((s) => s === "S" || s === "M" || s === "L" || s === "XL") : void 0,
		sizeQuantities: parsedSizeQuantities,
		reviewCount: typeof data.reviewCount === "number" ? data.reviewCount : void 0,
		inStock: data.inStock !== false,
		stockQuantity: typeof data.stockQuantity === "number" ? Math.max(0, Math.floor(data.stockQuantity)) : void 0,
		createdAt: data.createdAt
	};
}
function shouldSkipSplashOnInitialLoad() {
	if (typeof window === "undefined") return false;
	try {
		return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
	} catch {
		return false;
	}
}
function getLegacyProductIdFromLocation(hash, search = "") {
	if (hash.startsWith("#product=")) {
		const raw = hash.slice(9);
		try {
			return decodeURIComponent(raw).trim() || null;
		} catch {
			return raw.trim() || null;
		}
	}
	if (search) try {
		const qVal = new URLSearchParams(search).get("product");
		if (qVal) return qVal.trim() || null;
	} catch {}
	return null;
}
function StorefrontApp() {
	const location = useLocation();
	const navigate = useNavigate();
	const productMatch = useMatch("/product/:productId");
	const routeProductId = (0, import_react.useMemo)(() => {
		const raw = productMatch?.params?.productId;
		if (!raw) return null;
		try {
			return decodeURIComponent(raw).trim() || null;
		} catch {
			return raw.trim() || null;
		}
	}, [productMatch?.params?.productId]);
	const currentView = (0, import_react.useMemo)(() => {
		const p = location.pathname;
		if (p === "/" || p === "" || p === "/index.html") return "storefront";
		if (productMatch) return "product";
		if (p === "/checkout") return "checkout";
		if (p === "/orders") return "orders";
		if (p === "/admin") return "admin";
		return "not_found";
	}, [location.pathname, productMatch]);
	const strictLoggedOutRef = (0, import_react.useRef)((() => {
		try {
			return window.sessionStorage.getItem(STRICT_LOGOUT_KEY) === "1";
		} catch {
			return false;
		}
	})());
	const prevUserUidRef = (0, import_react.useRef)(null);
	const [selectedProductSnapshot, setSelectedProductSnapshot] = (0, import_react.useState)(null);
	const [directProductLookup, setDirectProductLookup] = (0, import_react.useState)(null);
	const [user, setUser] = (0, import_react.useState)(null);
	const [authReady, setAuthReady] = (0, import_react.useState)(false);
	const [, setProfileVersion] = (0, import_react.useState)(0);
	const [showSplash, setShowSplash] = (0, import_react.useState)(() => !shouldSkipSplashOnInitialLoad());
	const [authModalOpen, setAuthModalOpen] = (0, import_react.useState)(false);
	const [authModalMode, setAuthModalMode] = (0, import_react.useState)("login");
	const [authCloseOnSuccess, setAuthCloseOnSuccess] = (0, import_react.useState)(false);
	const [bagOpen, setBagOpen] = (0, import_react.useState)(false);
	const [wishlistOpen, setWishlistOpen] = (0, import_react.useState)(false);
	const [quickViewProduct, setQuickViewProduct] = (0, import_react.useState)(null);
	const [sizePromptState, setSizePromptState] = (0, import_react.useState)(null);
	const [banners, setBanners] = (0, import_react.useState)([]);
	const [allBanners, setAllBanners] = (0, import_react.useState)([]);
	const [categories, setCategories] = (0, import_react.useState)([]);
	const [products, setProducts] = (0, import_react.useState)([]);
	const [coupons, setCoupons] = (0, import_react.useState)([]);
	const [cloudReviews, setCloudReviews] = (0, import_react.useState)([]);
	const [localReviewTick, setLocalReviewTick] = (0, import_react.useState)(0);
	const [bannersLoading, setBannersLoading] = (0, import_react.useState)(true);
	const [productsLoading, setProductsLoading] = (0, import_react.useState)(true);
	const [firestorePermissionNotice, setFirestorePermissionNotice] = (0, import_react.useState)(null);
	const [selectedCategory, setSelectedCategory] = (0, import_react.useState)(() => {
		try {
			return new URLSearchParams(window.location.search).get("category")?.trim() || "all";
		} catch {
			return "all";
		}
	});
	const [searchQuery, setSearchQuery] = (0, import_react.useState)(() => {
		try {
			return new URLSearchParams(window.location.search).get("q")?.trim() || "";
		} catch {
			return "";
		}
	});
	const [sortBy, setSortBy] = (0, import_react.useState)("relevance");
	const [footerLogoFailed, setFooterLogoFailed] = (0, import_react.useState)(false);
	const [activePolicy, setActivePolicy] = (0, import_react.useState)(null);
	const [storeSharePayload, setStoreSharePayload] = (0, import_react.useState)(null);
	const [bagItems, setBagItems] = (0, import_react.useState)(() => {
		try {
			const saved = window.localStorage.getItem(BAG_STORAGE_KEY);
			if (!saved) return [];
			const parsed = JSON.parse(saved);
			if (!Array.isArray(parsed)) return [];
			return parsed.filter((item) => Boolean(item) && typeof item.key === "string" && Boolean(item.product) && typeof item.product.id === "string" && [
				"S",
				"M",
				"L",
				"XL"
			].includes(String(item.size)) && typeof item.quantity === "number" && Number.isFinite(item.quantity) && item.quantity >= 1).map((item) => ({
				...item,
				quantity: Math.min(20, Math.max(1, Math.floor(item.quantity)))
			})).slice(0, 50);
		} catch {
			return [];
		}
	});
	const [wishlistItems, setWishlistItems] = (0, import_react.useState)(() => {
		try {
			const saved = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
			if (!saved) return [];
			const parsed = JSON.parse(saved);
			return Array.isArray(parsed) ? parsed.filter((p) => p && typeof p.id === "string").slice(0, 100) : [];
		} catch {
			return [];
		}
	});
	const [orderNotifications, setOrderNotifications] = (0, import_react.useState)([]);
	const cloudOrdersRef = (0, import_react.useRef)([]);
	const [adminOrderAlerts, setAdminOrderAlerts] = (0, import_react.useState)([]);
	const knownAdminOrderIdsRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const adminOrdersInitializedRef = (0, import_react.useRef)(false);
	const adminStatus = isAdminUser(user);
	const adminMenuVisible = isAdminEmail(user);
	const dismissOrderNotification = (0, import_react.useCallback)((id) => {
		setOrderNotifications((prev) => prev.filter((item) => item.id !== id));
	}, []);
	const dismissAdminOrderAlert = (0, import_react.useCallback)((id) => {
		setAdminOrderAlerts((prev) => prev.filter((item) => item.id !== id));
	}, []);
	(0, import_react.useEffect)(() => {
		try {
			window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(bagItems));
		} catch {}
	}, [bagItems]);
	(0, import_react.useEffect)(() => {
		try {
			window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistItems));
		} catch {}
	}, [wishlistItems]);
	const applyStrictLoggedOutCleanup = (0, import_react.useCallback)((pushGuard = false) => {
		strictLoggedOutRef.current = true;
		try {
			window.sessionStorage.setItem(STRICT_LOGOUT_KEY, "1");
			window.localStorage.removeItem(BAG_STORAGE_KEY);
			window.localStorage.removeItem(WISHLIST_STORAGE_KEY);
			window.localStorage.removeItem(LOCAL_ORDERS_KEY);
			const keysToClear = [];
			for (let i = 0; i < window.localStorage.length; i++) {
				const k = window.localStorage.key(i);
				if (k && k.startsWith("kaju_seen_order_updates_")) keysToClear.push(k);
			}
			for (const k of keysToClear) window.localStorage.removeItem(k);
		} catch {}
		cloudOrdersRef.current = [];
		knownAdminOrderIdsRef.current.clear();
		adminOrdersInitializedRef.current = false;
		setBagItems([]);
		setWishlistItems([]);
		setOrderNotifications([]);
		setAdminOrderAlerts([]);
		setAuthModalOpen(false);
		setBagOpen(false);
		setWishlistOpen(false);
		setQuickViewProduct(null);
		setSelectedProductSnapshot(null);
		setSizePromptState(null);
		setActivePolicy(null);
		navigate("/", { replace: true });
		if (pushGuard) try {
			window.history.pushState({
				view: "storefront",
				loggedOut: true
			}, "", "/");
		} catch {}
	}, [navigate]);
	const handleGlobalLogout = (0, import_react.useCallback)(async () => {
		applyStrictLoggedOutCleanup(true);
		try {
			await signOut(auth);
		} catch (err) {
			console.error("Error signing out:", err);
		} finally {
			applyStrictLoggedOutCleanup(false);
			window.scrollTo({
				top: 0,
				behavior: "smooth"
			});
		}
	}, [applyStrictLoggedOutCleanup]);
	(0, import_react.useEffect)(() => {
		initAnalyticsAndVerification();
		testConnection();
		getRedirectResult(auth).catch(() => {});
		return onAuthStateChanged(auth, (nextUser) => {
			setUser(nextUser);
			setAuthReady(true);
			if (nextUser) {
				prevUserUidRef.current = nextUser.uid;
				strictLoggedOutRef.current = false;
				try {
					window.sessionStorage.removeItem(STRICT_LOGOUT_KEY);
				} catch {}
				const googleProvider = nextUser.providerData.find((p) => p.providerId === "google.com");
				const importedPhoto = googleProvider?.photoURL?.trim();
				const importedName = googleProvider?.displayName?.trim();
				if (importedPhoto && !nextUser.photoURL || importedName && !nextUser.displayName) updateProfile(nextUser, {
					...importedPhoto && !nextUser.photoURL ? { photoURL: importedPhoto } : {},
					...importedName && !nextUser.displayName ? { displayName: importedName } : {}
				}).then(() => setProfileVersion((v) => v + 1)).catch(() => {});
			} else {
				const wasSignedIn = prevUserUidRef.current !== null;
				prevUserUidRef.current = null;
				let strictFlag = strictLoggedOutRef.current;
				try {
					strictFlag = strictFlag || window.sessionStorage.getItem(STRICT_LOGOUT_KEY) === "1";
				} catch {}
				if (wasSignedIn || strictFlag) applyStrictLoggedOutCleanup(false);
			}
		});
	}, [applyStrictLoggedOutCleanup]);
	(0, import_react.useEffect)(() => {
		let strictFlag = strictLoggedOutRef.current;
		try {
			strictFlag = strictFlag || window.sessionStorage.getItem(STRICT_LOGOUT_KEY) === "1";
		} catch {}
		const legacyProductId = getLegacyProductIdFromLocation(location.hash, location.search);
		if (legacyProductId) {
			navigate(`/product/${encodeURIComponent(legacyProductId)}`, { replace: true });
			return;
		}
		if (location.hash === "#admin") {
			if (isAdminEmail(auth.currentUser)) navigate("/admin", { replace: true });
			else navigate("/", { replace: true });
			return;
		}
		if (location.hash === "#orders") {
			if (auth.currentUser) navigate("/orders", { replace: true });
			else navigate("/", { replace: true });
			return;
		}
		if (location.hash === "#checkout") {
			navigate("/checkout", { replace: true });
			return;
		}
		if (!auth.currentUser && strictFlag && (currentView === "admin" || currentView === "orders" || currentView === "checkout")) applyStrictLoggedOutCleanup(false);
	}, [
		location.pathname,
		location.search,
		location.hash,
		currentView,
		navigate,
		applyStrictLoggedOutCleanup
	]);
	(0, import_react.useEffect)(() => {
		const handlePageShow = (event) => {
			let strictFlag = strictLoggedOutRef.current;
			try {
				strictFlag = strictFlag || window.sessionStorage.getItem(STRICT_LOGOUT_KEY) === "1";
			} catch {}
			if ((event.persisted || strictFlag) && !auth.currentUser && strictFlag && (location.pathname === "/admin" || location.pathname === "/orders" || location.pathname === "/checkout")) applyStrictLoggedOutCleanup(false);
		};
		window.addEventListener("pageshow", handlePageShow);
		return () => {
			window.removeEventListener("pageshow", handlePageShow);
		};
	}, [location.pathname, applyStrictLoggedOutCleanup]);
	(0, import_react.useEffect)(() => {
		if (!authReady) return;
		if (currentView === "orders" && !user) {
			navigate("/", { replace: true });
			return;
		}
		if (currentView === "admin" && !isAdminEmail(user)) navigate("/", { replace: true });
	}, [
		authReady,
		user,
		currentView,
		navigate
	]);
	(0, import_react.useEffect)(() => {
		if (currentView !== "storefront") return;
		try {
			const urlCat = new URLSearchParams(location.search).get("category")?.trim() || "all";
			setSelectedCategory(urlCat);
		} catch {}
	}, [currentView, location.search]);
	(0, import_react.useEffect)(() => {
		if (!user?.uid) {
			cloudOrdersRef.current = [];
			setOrderNotifications([]);
			return;
		}
		const seenKey = `kaju_seen_order_updates_${user.uid}`;
		const readSeenMap = () => {
			try {
				const raw = window.localStorage.getItem(seenKey);
				if (!raw) return {};
				const parsed = JSON.parse(raw);
				return parsed && typeof parsed === "object" ? parsed : {};
			} catch {
				return {};
			}
		};
		const writeSeenMap = (map) => {
			try {
				window.localStorage.setItem(seenKey, JSON.stringify(map));
			} catch {}
		};
		const pushNotification = (order, message) => {
			const notifId = `${order.id}-${order.status}-${order.lastUpdatedAt ?? Date.now()}`;
			setOrderNotifications((prev) => {
				if (prev.some((n) => n.id === notifId)) return prev;
				return [{
					id: notifId,
					orderId: order.id,
					status: order.status,
					message,
					trackingUrl: isSafeHttpUrl(order.trackingUrl) ? order.trackingUrl : void 0,
					timestamp: Date.now()
				}, ...prev].slice(0, 4);
			});
			window.setTimeout(() => {
				setOrderNotifications((prev) => prev.filter((n) => n.id !== notifId));
			}, 3e4);
			if (typeof window !== "undefined" && "Notification" in window && window.Notification.permission === "granted") try {
				new window.Notification(`KAJU COLLECTION · Order #${formatOrderDisplayId(order.id)}`, { body: message });
			} catch {}
		};
		const buildUpdateMessage = (order) => {
			const latestHistory = Array.isArray(order.deliveryHistory) && order.deliveryHistory.length > 0 ? order.deliveryHistory[order.deliveryHistory.length - 1] : null;
			if (latestHistory) return getCustomerDeliveryMessage(latestHistory);
			if (order.status === "Accepted") return "Order accepted and confirmed.";
			if (order.status === "Shipped") return isSafeHttpUrl(order.trackingUrl) ? "Order shipped. Now you can track your order." : "Order shipped via courier.";
			if (order.status === "Delivered") return "Order delivered successfully.";
			if (order.status === "Rejected") return "Order cancelled by the store.";
			return "Order status updated.";
		};
		const evaluateOrders = () => {
			let localList = [];
			try {
				const rawLocal = window.localStorage.getItem(LOCAL_ORDERS_KEY);
				const parsed = rawLocal ? JSON.parse(rawLocal) : [];
				if (Array.isArray(parsed)) localList = parsed.filter((o) => o && (o.userId === user.uid || !o.userId));
			} catch {
				localList = [];
			}
			const byId = /* @__PURE__ */ new Map();
			for (const o of cloudOrdersRef.current) byId.set(o.id, o);
			for (const lo of localList) if (!byId.has(lo.id)) byId.set(lo.id, lo);
			const combined = Array.from(byId.values());
			if (combined.length === 0) return;
			const seenMap = readSeenMap();
			let seenDirty = false;
			const nowMs = Date.now();
			for (const order of combined) {
				const lastUpdatedAt = typeof order.lastUpdatedAt === "number" ? order.lastUpdatedAt : 0;
				const historyCount = Array.isArray(order.deliveryHistory) ? order.deliveryHistory.length : 0;
				const trackingUrl = isSafeHttpUrl(order.trackingUrl) ? order.trackingUrl : void 0;
				const prev = seenMap[order.id];
				if (!prev) {
					seenMap[order.id] = {
						status: order.status,
						lastUpdatedAt,
						trackingUrl,
						historyCount
					};
					seenDirty = true;
					if (order.status !== "Pending" && lastUpdatedAt > 0 && nowMs - lastUpdatedAt < 6e4) pushNotification(order, buildUpdateMessage(order));
					continue;
				}
				const statusChanged = prev.status !== order.status;
				const timestampAdvanced = lastUpdatedAt > 0 && lastUpdatedAt > prev.lastUpdatedAt;
				const trackingAddedOrChanged = Boolean(trackingUrl) && trackingUrl !== prev.trackingUrl;
				const historyGrew = historyCount > prev.historyCount;
				if (statusChanged || timestampAdvanced || trackingAddedOrChanged || historyGrew) {
					seenMap[order.id] = {
						status: order.status,
						lastUpdatedAt: Math.max(lastUpdatedAt, prev.lastUpdatedAt),
						trackingUrl: trackingUrl ?? prev.trackingUrl,
						historyCount: Math.max(historyCount, prev.historyCount)
					};
					seenDirty = true;
					pushNotification(order, buildUpdateMessage(order));
				}
			}
			if (seenDirty) writeSeenMap(seenMap);
		};
		const q = query(collection(db, "orders"), where("userId", "==", user.uid), limit(50));
		const unsubOrders = onSnapshot(q, (snap) => {
			cloudOrdersRef.current = snap.docs.map((docSnap) => {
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
			evaluateOrders();
		}, () => {
			evaluateOrders();
		});
		evaluateOrders();
		window.addEventListener("kaju-orders-updated", evaluateOrders);
		window.addEventListener("storage", evaluateOrders);
		const interval = window.setInterval(evaluateOrders, 3e4);
		return () => {
			unsubOrders();
			window.removeEventListener("kaju-orders-updated", evaluateOrders);
			window.removeEventListener("storage", evaluateOrders);
			window.clearInterval(interval);
		};
	}, [user?.uid]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !adminStatus) return;
		const handleUnlock = () => {
			unlockAdminAudio();
		};
		window.addEventListener("pointerdown", handleUnlock, { passive: true });
		window.addEventListener("keydown", handleUnlock, { passive: true });
		return () => {
			window.removeEventListener("pointerdown", handleUnlock);
			window.removeEventListener("keydown", handleUnlock);
		};
	}, [authReady, adminStatus]);
	(0, import_react.useEffect)(() => {
		if (!authReady || !adminStatus) {
			knownAdminOrderIdsRef.current.clear();
			adminOrdersInitializedRef.current = false;
			setAdminOrderAlerts([]);
			return;
		}
		const adminOrdersQuery = query(collection(db, "orders"), orderBy("createdAt", "desc"), limit(25));
		const unsub = onSnapshot(adminOrdersQuery, (snap) => {
			if (!adminOrdersInitializedRef.current) {
				knownAdminOrderIdsRef.current = new Set(snap.docs.map((d) => d.id));
				adminOrdersInitializedRef.current = true;
				return;
			}
			const newAlerts = [];
			for (const change of snap.docChanges()) {
				if (change.type !== "added") continue;
				const orderId = change.doc.id;
				if (knownAdminOrderIdsRef.current.has(orderId)) continue;
				knownAdminOrderIdsRef.current.add(orderId);
				const data = change.doc.data();
				const customerName = String(data.customerName || "Customer").trim();
				const totalAmount = Number(data.totalAmount) || 0;
				const itemCount = Array.isArray(data.items) ? data.items.reduce((sum, item) => sum + (Number(item?.quantity) || 1), 0) : 1;
				const paymentMode = String(data.paymentMode || "Cash on Delivery");
				newAlerts.push({
					id: `admin-order-${orderId}-${Date.now()}`,
					orderId,
					customerName,
					totalAmount,
					itemCount: Math.max(1, itemCount),
					paymentMode,
					timestamp: Date.now()
				});
			}
			if (newAlerts.length > 0) {
				setAdminOrderAlerts((prev) => [...newAlerts, ...prev].slice(0, 5));
				for (const alert of newAlerts) window.setTimeout(() => {
					setAdminOrderAlerts((prev) => prev.filter((item) => item.id !== alert.id));
				}, 45e3);
				triggerAdminNewOrderAlert();
				if (typeof window !== "undefined" && "Notification" in window && window.Notification.permission === "granted") {
					const latest = newAlerts[0];
					try {
						const browserNotif = new window.Notification("KAJU COLLECTION · New Order Received!", {
							body: `Order #${formatOrderDisplayId(latest.orderId)} from ${latest.customerName} · ${formatINR(latest.totalAmount)} (${latest.paymentMode})`,
							icon: "/favicon.svg",
							tag: `kaju-order-${latest.orderId}`
						});
						browserNotif.onclick = () => {
							window.focus();
							navigate("/admin");
							browserNotif.close();
						};
					} catch {}
				}
			}
		}, () => {});
		return () => unsub();
	}, [authReady, adminStatus]);
	(0, import_react.useEffect)(() => {
		const activeBannersQuery = query(collection(db, "banners"), where("active", "==", true), limit(20));
		return onSnapshot(activeBannersQuery, (snap) => {
			const list = snap.docs.map((d) => {
				const data = d.data();
				const imageUrls = Array.isArray(data.imageUrls) ? data.imageUrls.map(String).filter(Boolean).slice(0, 4) : void 0;
				return {
					id: d.id,
					title: String(data.title || ""),
					imageUrl: String(data.imageUrl || imageUrls?.[0] || ""),
					imageUrls,
					targetCategory: String(data.targetCategory || "all"),
					active: Boolean(data.active),
					createdAt: data.createdAt
				};
			});
			setBanners(list);
			setBannersLoading(false);
		}, (err) => {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.LIST, "banners")));
			setBannersLoading(false);
			setFirestorePermissionNotice("Unable to load Firestore collections. Verify your Firestore security rules allow public reads on categories, banners, products, and coupons.");
		});
	}, []);
	(0, import_react.useEffect)(() => {
		if (!authReady || !adminStatus) {
			setAllBanners([]);
			return;
		}
		const q = query(collection(db, "banners"), limit(50));
		return onSnapshot(q, (snap) => {
			setAllBanners(snap.docs.map((d) => {
				const data = d.data();
				const imageUrls = Array.isArray(data.imageUrls) ? data.imageUrls.map(String).filter(Boolean).slice(0, 4) : void 0;
				return {
					id: d.id,
					title: String(data.title || ""),
					imageUrl: String(data.imageUrl || imageUrls?.[0] || ""),
					imageUrls,
					targetCategory: String(data.targetCategory || "all"),
					active: Boolean(data.active),
					createdAt: data.createdAt
				};
			}));
		}, (err) => {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.LIST, "banners")));
		});
	}, [authReady, adminStatus]);
	(0, import_react.useEffect)(() => {
		const q = query(collection(db, "categories"), limit(50));
		return onSnapshot(q, (snap) => {
			setCategories(snap.docs.map((d) => {
				const data = d.data();
				return {
					id: d.id,
					name: String(data.name || ""),
					imageUrl: String(data.imageUrl || ""),
					createdAt: data.createdAt
				};
			}));
		}, (err) => {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.LIST, "categories")));
		});
	}, []);
	(0, import_react.useEffect)(() => {
		const q = query(collection(db, "products"), limit(100));
		return onSnapshot(q, (snap) => {
			setProducts(snap.docs.map((d) => mapFirestoreProduct(d.id, d.data())));
			setProductsLoading(false);
		}, (err) => {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.LIST, "products")));
			setProductsLoading(false);
		});
	}, []);
	(0, import_react.useEffect)(() => {
		const q = query(collection(db, "coupons"), limit(50));
		return onSnapshot(q, (snap) => {
			setCoupons(snap.docs.map((d) => {
				const data = d.data();
				const rawPayMode = data.applicablePaymentMode;
				const applicablePaymentMode = rawPayMode === "online_only" || rawPayMode === "cod_only" ? rawPayMode : "both";
				return {
					id: d.id,
					code: String(data.code || ""),
					discountPercent: Number(data.discountPercent) || 0,
					applicableCategory: String(data.applicableCategory || "all"),
					applicablePaymentMode,
					createdAt: data.createdAt
				};
			}));
		}, (err) => {
			console.error("Firestore Error: ", JSON.stringify(buildFirestoreErrorInfo(err, OperationType.LIST, "coupons")));
		});
	}, []);
	(0, import_react.useEffect)(() => {
		const refresh = () => setLocalReviewTick((t) => t + 1);
		window.addEventListener("kaju-reviews-updated", refresh);
		window.addEventListener("storage", refresh);
		const q = query(collection(db, "reviews"), limit(200));
		const unsub = onSnapshot(q, (snap) => {
			setCloudReviews(snap.docs.map((d) => {
				const data = d.data();
				return {
					id: d.id,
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
		return () => {
			window.removeEventListener("kaju-reviews-updated", refresh);
			window.removeEventListener("storage", refresh);
			unsub();
		};
	}, []);
	const allReviews = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		try {
			const raw = window.localStorage.getItem("kaju_collection_reviews_v1");
			if (raw) {
				const parsed = JSON.parse(raw);
				if (Array.isArray(parsed)) {
					for (const r of parsed) if (r && typeof r.id === "string") map.set(r.id, r);
				}
			}
		} catch {}
		for (const r of cloudReviews) map.set(r.id, r);
		return Array.from(map.values());
	}, [cloudReviews, localReviewTick]);
	const liveRatingByProductId = (0, import_react.useMemo)(() => {
		const sums = /* @__PURE__ */ new Map();
		for (const r of allReviews) {
			if (!r.productId) continue;
			const cur = sums.get(r.productId) || {
				sum: 0,
				count: 0
			};
			sums.set(r.productId, {
				sum: cur.sum + (Number(r.rating) || 0),
				count: cur.count + 1
			});
		}
		const result = /* @__PURE__ */ new Map();
		for (const p of products) {
			const extra = sums.get(p.id);
			if (extra && extra.count > 0) {
				const avg = Math.min(5, Math.max(1, extra.sum / extra.count));
				result.set(p.id, {
					rating: avg,
					count: extra.count
				});
			}
		}
		return result;
	}, [allReviews, products]);
	const displayedProducts = (0, import_react.useMemo)(() => {
		let list = [...products];
		if (selectedCategory.trim().toLowerCase() !== "all") {
			const target = selectedCategory.trim().toLowerCase();
			list = list.filter((p) => p.category.trim().toLowerCase() === target);
		}
		const q = searchQuery.trim().toLowerCase();
		if (q) list = list.filter((p) => p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.fabric && p.fabric.toLowerCase().includes(q));
		if (sortBy === "price_asc") list.sort((a, b) => a.offerPrice - b.offerPrice);
		else if (sortBy === "price_desc") list.sort((a, b) => b.offerPrice - a.offerPrice);
		else if (sortBy === "top_rated") list = list.filter((p) => (liveRatingByProductId.get(p.id)?.rating ?? 0) >= 4).sort((a, b) => {
			const rDiff = (liveRatingByProductId.get(b.id)?.rating ?? 0) - (liveRatingByProductId.get(a.id)?.rating ?? 0);
			if (rDiff !== 0) return rDiff;
			return (liveRatingByProductId.get(b.id)?.count ?? 0) - (liveRatingByProductId.get(a.id)?.count ?? 0);
		});
		return list;
	}, [
		products,
		selectedCategory,
		searchQuery,
		sortBy,
		liveRatingByProductId
	]);
	const liveWishlistItems = (0, import_react.useMemo)(() => wishlistItems.map((w) => products.find((p) => p.id === w.id) ?? w), [wishlistItems, products]);
	const liveBagItems = (0, import_react.useMemo)(() => {
		if (products.length === 0) return bagItems;
		return bagItems.map((item) => {
			const liveProd = products.find((p) => p.id === item.product.id);
			return liveProd ? {
				...item,
				product: liveProd
			} : item;
		});
	}, [bagItems, products]);
	const liveQuickViewProduct = (0, import_react.useMemo)(() => quickViewProduct ? products.find((p) => p.id === quickViewProduct.id) ?? quickViewProduct : null, [quickViewProduct, products]);
	(0, import_react.useEffect)(() => {
		if (!routeProductId) {
			setDirectProductLookup(null);
			return;
		}
		if (products.some((p) => p.id === routeProductId)) {
			setDirectProductLookup(null);
			return;
		}
		if (!isValidProductDocId(routeProductId)) {
			setDirectProductLookup({
				id: routeProductId,
				product: null,
				loading: false
			});
			return;
		}
		let cancelled = false;
		setDirectProductLookup({
			id: routeProductId,
			product: null,
			loading: true
		});
		getDoc(doc(db, "products", routeProductId)).then((snap) => {
			if (cancelled) return;
			if (snap.exists()) setDirectProductLookup({
				id: routeProductId,
				product: mapFirestoreProduct(snap.id, snap.data()),
				loading: false
			});
			else setDirectProductLookup({
				id: routeProductId,
				product: null,
				loading: false
			});
		}).catch(() => {
			if (cancelled) return;
			setDirectProductLookup({
				id: routeProductId,
				product: null,
				loading: false
			});
		});
		return () => {
			cancelled = true;
		};
	}, [routeProductId, products]);
	const liveSelectedProduct = (0, import_react.useMemo)(() => {
		if (!routeProductId) return null;
		const fromList = products.find((p) => p.id === routeProductId);
		if (fromList) return fromList;
		if (directProductLookup?.id === routeProductId && directProductLookup.product) return directProductLookup.product;
		if (selectedProductSnapshot?.id === routeProductId) return selectedProductSnapshot;
		return null;
	}, [
		routeProductId,
		products,
		directProductLookup,
		selectedProductSnapshot
	]);
	const isSelectedProductLoading = Boolean(routeProductId) && !liveSelectedProduct && (productsLoading || directProductLookup?.id !== routeProductId || directProductLookup.loading);
	(0, import_react.useEffect)(() => {
		updateDynamicSeo({
			currentView,
			activeProduct: liveSelectedProduct,
			products,
			reviews: allReviews,
			selectedCategory,
			searchQuery
		});
	}, [
		currentView,
		liveSelectedProduct,
		products,
		allReviews,
		selectedCategory,
		searchQuery
	]);
	const wishlistIds = (0, import_react.useMemo)(() => new Set(wishlistItems.map((item) => item.id)), [wishlistItems]);
	const bagCount = (0, import_react.useMemo)(() => liveBagItems.reduce((sum, item) => sum + item.quantity, 0), [liveBagItems]);
	const clearStrictLogoutForGuestAction = () => {
		if (strictLoggedOutRef.current) {
			strictLoggedOutRef.current = false;
			try {
				window.sessionStorage.removeItem(STRICT_LOGOUT_KEY);
			} catch {}
		}
	};
	const handleOpenProductPage = (product) => {
		clearStrictLogoutForGuestAction();
		setSelectedProductSnapshot(product);
		setQuickViewProduct(null);
		navigate(`/product/${encodeURIComponent(product.id)}`);
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const handleNavigate = (view) => {
		if (view === "admin" && !isAdminEmail(auth.currentUser)) {
			navigate("/");
			return;
		}
		if (view === "orders" && !auth.currentUser) {
			setAuthModalOpen(true);
			return;
		}
		if (view === "checkout") clearStrictLogoutForGuestAction();
		const targetPath = view === "admin" ? "/admin" : view === "orders" ? "/orders" : view === "checkout" ? "/checkout" : view === "product" && routeProductId ? `/product/${encodeURIComponent(routeProductId)}` : "/";
		navigate(targetPath);
		window.scrollTo({
			top: 0,
			behavior: "smooth"
		});
	};
	const handleSelectCategory = (0, import_react.useCallback)((category) => {
		const nextCat = (category || "all").trim() || "all";
		setSelectedCategory(nextCat);
		const targetUrl = nextCat.toLowerCase() === "all" ? "/" : `/?category=${encodeURIComponent(nextCat)}`;
		if (`${location.pathname}${location.search}` !== targetUrl) navigate(targetUrl);
	}, [
		location.pathname,
		location.search,
		navigate
	]);
	const handleBannerCategoryClick = (category) => {
		handleSelectCategory(category || "all");
		const catalogEl = document.getElementById("dress-catalog");
		if (catalogEl) catalogEl.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	};
	const handleAddToBag = (product, size, qty = 1) => {
		clearStrictLogoutForGuestAction();
		const liveProduct = products.find((p) => p.id === product.id) ?? product;
		if (isProductOutOfStock(liveProduct) || isSizeOutOfStock(liveProduct, size)) return;
		const safeQty = Math.max(1, Math.min(20, Math.floor(Number(qty) || 1)));
		const key = `${liveProduct.id}_${size}`;
		setBagItems((prev) => {
			let addable = safeQty;
			if (liveProduct.sizeQuantities && typeof liveProduct.sizeQuantities[size] === "number") {
				const remaining = Math.max(0, Math.floor(liveProduct.sizeQuantities[size])) - prev.filter((item) => item.product.id === liveProduct.id && item.size === size).reduce((sum, item) => sum + item.quantity, 0);
				if (remaining <= 0) return prev;
				addable = Math.min(addable, remaining);
			} else if (typeof liveProduct.stockQuantity === "number") {
				const totalInBag = prev.filter((item) => item.product.id === liveProduct.id).reduce((sum, item) => sum + item.quantity, 0);
				const remaining = liveProduct.stockQuantity - totalInBag;
				if (remaining <= 0) return prev;
				addable = Math.min(addable, remaining);
			}
			if (prev.find((item) => item.key === key)) return prev.map((item) => item.key === key ? {
				...item,
				product: liveProduct,
				quantity: Math.min(20, item.quantity + addable)
			} : item);
			return [...prev, {
				key,
				product: liveProduct,
				size,
				quantity: addable
			}];
		});
	};
	const handleAddAndGoToCheckout = (product, size, qty = 1) => {
		clearStrictLogoutForGuestAction();
		const liveProduct = products.find((p) => p.id === product.id) ?? product;
		if (isProductOutOfStock(liveProduct) || isSizeOutOfStock(liveProduct, size)) return;
		handleAddToBag(liveProduct, size, qty);
		setQuickViewProduct(null);
		setWishlistOpen(false);
		setBagOpen(false);
		setSizePromptState(null);
		handleNavigate("checkout");
	};
	const handleConfirmSizePrompt = (product, size) => {
		if (Boolean(sizePromptState?.fromWishlist)) setWishlistItems((prev) => prev.filter((item) => item.id !== product.id));
		handleAddAndGoToCheckout(product, size);
	};
	const handleToggleWishlist = (product) => {
		clearStrictLogoutForGuestAction();
		setWishlistItems((prev) => {
			if (prev.some((item) => item.id === product.id)) return prev.filter((item) => item.id !== product.id);
			return [product, ...prev];
		});
	};
	const handleMoveWishlistToBag = (product, size) => {
		const liveProduct = products.find((p) => p.id === product.id) ?? product;
		if (isProductOutOfStock(liveProduct) || isSizeOutOfStock(liveProduct, size)) return;
		setWishlistItems((prev) => prev.filter((item) => item.id !== product.id));
		handleAddAndGoToCheckout(liveProduct, size);
	};
	const handleUpdateQuantity = (key, delta) => {
		setBagItems((prev) => {
			if (delta > 0) {
				const target = prev.find((item) => item.key === key);
				if (target) {
					const liveProduct = products.find((p) => p.id === target.product.id) ?? target.product;
					if (isProductOutOfStock(liveProduct) || isSizeOutOfStock(liveProduct, target.size)) return prev;
					if (liveProduct.sizeQuantities && typeof liveProduct.sizeQuantities[target.size] === "number") {
						const sizeLimit = Math.max(0, Math.floor(liveProduct.sizeQuantities[target.size]));
						if (prev.filter((item) => item.product.id === liveProduct.id && item.size === target.size).reduce((sum, item) => sum + item.quantity, 0) + delta > sizeLimit) return prev;
					} else if (typeof liveProduct.stockQuantity === "number") {
						if (prev.filter((item) => item.product.id === liveProduct.id).reduce((sum, item) => sum + item.quantity, 0) + delta > liveProduct.stockQuantity) return prev;
					}
				}
			}
			return prev.map((item) => item.key === key ? {
				...item,
				quantity: item.quantity + delta
			} : item).filter((item) => item.quantity > 0);
		});
	};
	const handleRemoveItem = (key) => {
		setBagItems((prev) => prev.filter((item) => item.key !== key));
	};
	const handleResetFilters = () => {
		setSelectedCategory("all");
		setSearchQuery("");
		setSortBy("relevance");
		if (location.pathname !== "/" || location.search) navigate("/");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen flex flex-col bg-[#F5F5F7] text-[#1F2937]",
		children: [
			showSplash && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SplashScreen, { onComplete: () => {
				setShowSplash(false);
			} }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {
				currentView,
				onNavigate: handleNavigate,
				user,
				isAdmin: adminMenuVisible,
				searchQuery,
				onSearchChange: setSearchQuery,
				wishlistCount: wishlistItems.length,
				bagCount,
				onOpenAuth: () => {
					setAuthModalMode("login");
					setAuthCloseOnSuccess(false);
					setAuthModalOpen(true);
				},
				onOpenWishlist: () => setWishlistOpen(true),
				onOpenBag: () => setBagOpen(true),
				onLogout: handleGlobalLogout
			}),
			currentView === "storefront" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryFilterBar, {
				categories,
				selectedCategory,
				onSelectCategory: handleSelectCategory
			}),
			firestorePermissionNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 pt-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg px-4 py-3 text-xs sm:text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
						className: "w-4 h-4 shrink-0 mt-0.5",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: firestorePermissionNotice })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "flex-1",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "max-w-7xl mx-auto px-4 py-12 text-center text-sm text-gray-500",
						children: "Loading..."
					}),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Routes, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
							path: "/",
							element: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BannerSection, {
									banners,
									loading: bannersLoading,
									onSelectCategory: handleBannerCategoryClick
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrustStrip, {}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									id: "dress-catalog",
									className: "scroll-mt-20",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SortBar, {
										selectedCategory,
										searchQuery,
										sortBy,
										onSortChange: setSortBy,
										resultCount: displayedProducts.length,
										onResetFilters: handleResetFilters
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
										"aria-label": "Women's dresses",
										className: "max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 pb-10 sm:pb-14",
										children: productsLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-2 gap-px bg-gray-200 border-y border-gray-200 sm:border-0 sm:bg-transparent sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 sm:gap-4",
											children: Array.from({ length: 6 }).map((_, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "bg-white border-0 sm:border sm:border-gray-200 rounded-none sm:rounded-xl overflow-hidden animate-pulse",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[4/4.6] sm:aspect-[3/4] bg-gray-200" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "p-2.5 sm:p-3.5 space-y-2",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-3.5 w-4/5 bg-gray-200 rounded" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-1/3 bg-gray-200 rounded" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-4 w-12 bg-gray-200 rounded-full" })
													]
												})]
											}, idx))
										}) : displayedProducts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mx-3 sm:mx-0 bg-white border border-gray-200 rounded-xl p-10 sm:p-14 text-center space-y-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "text-xl sm:text-2xl font-bold text-gray-900",
													children: searchQuery.trim() ? `No dresses matched "${searchQuery.trim()}"` : selectedCategory === "all" ? "Collection Coming Soon" : `No dresses found in "${selectedCategory}"`
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-sm text-gray-500 max-w-md mx-auto",
													children: searchQuery.trim() || selectedCategory !== "all" || sortBy === "top_rated" ? "Try clearing your search or filter to explore all women’s dresses." : "Our newest dresses are being curated. Sign in as the store administrator to add categories and dresses."
												}),
												(searchQuery.trim() || selectedCategory !== "all" || sortBy !== "relevance") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: handleResetFilters,
													className: "mt-2 px-5 py-2.5 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer",
													children: "Show All Dresses"
												})
											]
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-2 gap-px bg-gray-200 border-y border-gray-200 sm:border-0 sm:bg-transparent sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 sm:gap-4",
											children: displayedProducts.map((product) => {
												const liveStats = liveRatingByProductId.get(product.id);
												return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductCard, {
													product,
													coupons,
													liveRating: liveStats?.rating,
													liveReviewCount: liveStats?.count,
													isWishlisted: wishlistIds.has(product.id),
													onToggleWishlist: handleToggleWishlist,
													onRequestSize: (p) => setSizePromptState({ product: p }),
													onQuickView: handleOpenProductPage
												}, product.id);
											})
										})
									})]
								})
							] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
							path: "/index.html",
							element: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
								to: `/${location.search}`,
								replace: true
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
							path: "/product/:productId",
							element: liveSelectedProduct ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductDetailPage, {
								product: liveSelectedProduct,
								allProducts: products,
								coupons,
								reviews: allReviews,
								isWishlisted: wishlistIds.has(liveSelectedProduct.id),
								wishlistIds,
								onToggleWishlist: handleToggleWishlist,
								onAddToBag: handleAddToBag,
								onBuyNow: handleAddAndGoToCheckout,
								onOpenBag: () => setBagOpen(true),
								onSelectProduct: handleOpenProductPage,
								onNavigateHome: (category = "all") => {
									handleSelectCategory(category);
								}
							}, liveSelectedProduct.id) : isSelectedProductLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "max-w-7xl mx-auto px-4 py-10",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white border border-gray-200 rounded-xl p-6 animate-pulse space-y-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[4/4.6] max-w-md mx-auto bg-gray-200 rounded-lg" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-5 w-2/3 bg-gray-200 rounded" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-6 w-1/3 bg-gray-200 rounded" })
									]
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "max-w-lg mx-auto px-4 py-16 text-center space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "text-xl font-bold text-gray-900",
										children: "Dress Not Found"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-gray-600",
										children: "This item may no longer be available in our catalog."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "/",
										onClick: (e) => {
											e.preventDefault();
											handleNavigate("storefront");
										},
										className: "inline-block px-5 py-2.5 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md cursor-pointer",
										children: "Browse All Dresses"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
							path: "/checkout",
							element: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckoutPage, {
								user,
								items: liveBagItems,
								products,
								coupons,
								onUpdateQuantity: handleUpdateQuantity,
								onRemoveItem: handleRemoveItem,
								onClearBag: () => setBagItems([]),
								onBackToStore: () => handleNavigate("storefront"),
								onViewOrders: () => handleNavigate("orders"),
								onRequestAuth: (mode = "login") => {
									setAuthModalMode(mode);
									setAuthCloseOnSuccess(true);
									setAuthModalOpen(true);
								}
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
							path: "/orders",
							element: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
								className: "max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-8 space-y-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-4",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
										className: "text-2xl sm:text-3xl font-extrabold text-gray-900",
										children: "My Order History"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs sm:text-sm text-gray-500 mt-0.5",
										children: user ? `Lifetime orders for ${user.email}` : "View orders on this device or sign in for lifetime history"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => handleNavigate("storefront"),
										className: "px-4 py-2 text-xs sm:text-sm font-semibold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] rounded-md w-fit cursor-pointer",
										children: "Continue Shopping"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderHistoryList, {
									user,
									onRequestLogin: () => setAuthModalOpen(true),
									onStartShopping: () => handleNavigate("storefront")
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
							path: "/admin",
							element: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPanel, {
								user,
								authReady,
								categories,
								banners: allBanners.length > 0 ? allBanners : banners,
								products,
								coupons,
								reviews: allReviews,
								onBackToStore: () => handleNavigate("storefront")
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Route, {
							path: "*",
							element: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
								className: "max-w-xl mx-auto px-4 py-16 text-center space-y-5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "bg-white border border-gray-200 rounded-2xl p-8 sm:p-10 shadow-xs space-y-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-extrabold uppercase tracking-widest text-[#9f2089]",
											children: "Error 404"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
											className: "text-2xl sm:text-3xl font-extrabold text-gray-900",
											children: "Page Not Found"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-gray-600 leading-relaxed",
											children: "The page you requested does not exist or may have been moved. Explore our curated women's Kurtis, Sarees, Gowns, and festive dresses."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "pt-2 flex flex-wrap items-center justify-center gap-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
												href: "/",
												onClick: (e) => {
													e.preventDefault();
													handleResetFilters();
													handleNavigate("storefront");
												},
												className: "inline-block px-5 py-2.5 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer",
												children: "Back to Home Storefront"
											})
										})
									]
								})
							})
						})
					] })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "border-t border-gray-200 bg-white pt-10 pb-7",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8 border-b border-gray-200",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												handleResetFilters();
												handleNavigate("storefront");
											},
											className: "text-lg font-extrabold tracking-tight text-[#9f2089] cursor-pointer text-left",
											children: "KAJU COLLECTION"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-gray-600 leading-relaxed",
											children: "Curated women's ethnic and western wear delivered across India with transparent pricing, Cash on Delivery, and UPI checkout."
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "space-y-1.5 pt-1 text-xs text-gray-600",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
												href: "mailto:kajucollection0@gmail.com",
												className: "flex items-center gap-2 text-gray-700 hover:text-[#9f2089] transition-colors break-all",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
													className: "w-3.5 h-3.5 text-[#9f2089] shrink-0",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "kajucollection0@gmail.com" })]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-gray-500",
												children: "Customer Support: Mon – Sat, 10:00 AM – 7:00 PM IST"
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-bold text-gray-900",
										children: "Shop & Account"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
										className: "space-y-2 text-xs text-gray-600",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
												href: "/",
												onClick: (e) => {
													e.preventDefault();
													handleResetFilters();
													handleNavigate("storefront");
												},
												className: "hover:text-[#9f2089] hover:underline transition-colors cursor-pointer",
												children: "All Women's Dresses"
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setAuthModalOpen(true),
												className: "hover:text-[#9f2089] hover:underline transition-colors cursor-pointer",
												children: "My Account"
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => handleNavigate("orders"),
												className: "hover:text-[#9f2089] hover:underline transition-colors cursor-pointer",
												children: "My Orders & Tracking"
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setWishlistOpen(true),
												className: "hover:text-[#9f2089] hover:underline transition-colors cursor-pointer",
												children: "Saved Wishlist"
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setBagOpen(true),
												className: "hover:text-[#9f2089] hover:underline transition-colors cursor-pointer",
												children: "Shopping Cart"
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => setStoreSharePayload(buildStoreSharePayload()),
												className: "inline-flex items-center gap-1.5 font-semibold text-[#9f2089] hover:underline transition-colors cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share Store on Social Media" })]
											}) })
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-bold text-gray-900",
										children: "Customer Policies"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
										className: "space-y-2 text-xs text-gray-600",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setActivePolicy("privacy"),
												className: "hover:text-[#9f2089] hover:underline transition-colors cursor-pointer",
												children: "Privacy Policy"
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setActivePolicy("terms"),
												className: "hover:text-[#9f2089] hover:underline transition-colors cursor-pointer",
												children: "Terms & Conditions"
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setActivePolicy("returns"),
												className: "hover:text-[#9f2089] hover:underline transition-colors cursor-pointer",
												children: "Return, Refund & Exchange Policy"
											}) }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setActivePolicy("shipping"),
												className: "hover:text-[#9f2089] hover:underline transition-colors cursor-pointer",
												children: "Shipping & Delivery Policy"
											}) })
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-sm font-bold text-gray-900",
										children: "Payments & Assurance"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
										className: "space-y-2 text-xs text-gray-600",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Cash on Delivery (COD) Available" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Instant UPI Payments Accepted" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Free Delivery Across All India PIN Codes" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "7-Day Easy Returns & Size Exchanges" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Quality-Checked Apparel Dispatch" })
										]
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								"© ",
								(/* @__PURE__ */ new Date()).getFullYear(),
								" KAJU COLLECTION. All rights reserved."
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-center gap-x-3 gap-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setActivePolicy("privacy"),
										className: "hover:text-[#9f2089] hover:underline cursor-pointer",
										children: "Privacy Policy"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setActivePolicy("terms"),
										className: "hover:text-[#9f2089] hover:underline cursor-pointer",
										children: "Terms & Conditions"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setActivePolicy("returns"),
										className: "hover:text-[#9f2089] hover:underline cursor-pointer",
										children: "Returns"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setActivePolicy("shipping"),
										className: "hover:text-[#9f2089] hover:underline cursor-pointer",
										children: "Shipping"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 pt-4 border-t border-gray-100 flex items-center justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-gray-500 text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Developed by" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: "https://codeweavetechnology.blogspot.com/",
									target: "_blank",
									rel: "noopener noreferrer",
									className: "group inline-flex items-center gap-1.5 px-2 py-1 rounded-md font-semibold text-gray-700 hover:text-[#9f2089] hover:bg-[#fdf2fa] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]",
									children: [!footerLogoFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "https://i.postimg.cc/XY6j7ScQ/Chat-GPTImage-Jun1202609-32-48PM.png",
										alt: "Codeweave Technology logo",
										width: 20,
										height: 20,
										loading: "lazy",
										decoding: "async",
										referrerPolicy: "no-referrer",
										onError: () => setFooterLogoFailed(true),
										className: "w-5 h-5 rounded-full object-cover border border-gray-200 group-hover:border-[#f2c6ea] shrink-0 transition-colors"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: "w-5 h-5 rounded-full bg-[#fdf2fa] border border-[#f2c6ea] text-[#9f2089] text-[9px] font-bold flex items-center justify-center shrink-0",
										children: "CT"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Codeweave Technology" })]
								})]
							})
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Suspense, {
				fallback: null,
				children: [
					authModalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModal, {
						isOpen: authModalOpen,
						onClose: () => {
							setAuthModalOpen(false);
							setAuthCloseOnSuccess(false);
						},
						user,
						initialTab: "auth",
						initialMode: authModalMode,
						closeOnAuthSuccess: authCloseOnSuccess,
						onOpenAdminPanel: () => handleNavigate("admin"),
						onOpenOrderHistory: () => handleNavigate("orders"),
						onSignOut: handleGlobalLogout,
						onProfileUpdated: () => setProfileVersion((v) => v + 1)
					}),
					liveQuickViewProduct && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductQuickViewModal, {
						product: liveQuickViewProduct,
						reviews: allReviews,
						isWishlisted: wishlistIds.has(liveQuickViewProduct.id),
						onClose: () => setQuickViewProduct(null),
						onToggleWishlist: handleToggleWishlist,
						onAddToBag: handleAddAndGoToCheckout,
						onBuyNow: handleAddAndGoToCheckout
					}),
					activePolicy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PolicyModal, {
						activePolicy,
						onSelectPolicy: setActivePolicy,
						onClose: () => setActivePolicy(null)
					}),
					storeSharePayload && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareSheetModal, {
						payload: storeSharePayload,
						onClose: () => setStoreSharePayload(null)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WishlistDrawer, {
				isOpen: wishlistOpen,
				onClose: () => setWishlistOpen(false),
				items: liveWishlistItems,
				onRemoveFromWishlist: (id) => setWishlistItems((prev) => prev.filter((item) => item.id !== id)),
				onMoveToBag: handleMoveWishlistToBag,
				onRequestSize: (p) => setSizePromptState({
					product: p,
					fromWishlist: true
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingBagDrawer, {
				isOpen: bagOpen,
				onClose: () => setBagOpen(false),
				items: liveBagItems,
				onUpdateQuantity: handleUpdateQuantity,
				onRemoveItem: handleRemoveItem,
				onProceedToCheckout: () => {
					setBagOpen(false);
					handleNavigate("checkout");
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SizeSelectModal, {
				product: sizePromptState?.product ?? null,
				onClose: () => setSizePromptState(null),
				onConfirmSize: handleConfirmSizePrompt
			}),
			(adminOrderAlerts.length > 0 || orderNotifications.length > 0) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				"aria-live": "assertive",
				"aria-label": "Order notifications",
				className: `fixed right-4 z-50 w-[calc(100vw-2rem)] max-w-sm space-y-2.5 ${currentView === "product" ? "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-[max(1rem,env(safe-area-inset-bottom))]" : "bottom-[max(1rem,env(safe-area-inset-bottom))]"}`,
				children: [adminOrderAlerts.map((alert) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "alert",
					className: "bg-white rounded-xl shadow-xl border-2 border-[#9f2089] p-4 space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2.5 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-8 h-8 rounded-full bg-[#fdf2fa] text-[#9f2089] flex items-center justify-center shrink-0 animate-pulse",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-extrabold uppercase tracking-wider text-[#9f2089]",
										children: "New Order Received"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs font-extrabold text-gray-900 truncate",
										children: [
											"Order #",
											formatOrderDisplayId(alert.orderId),
											" ·",
											" ",
											formatINR(alert.totalAmount)
										]
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => dismissAdminOrderAlert(alert.id),
								"aria-label": "Dismiss new order alert",
								className: "p-1 text-gray-400 hover:text-gray-700 rounded cursor-pointer shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "w-4 h-4",
									"aria-hidden": "true"
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-gray-700 leading-relaxed",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-gray-900",
									children: alert.customerName
								}),
								" ",
								"placed an order for ",
								alert.itemCount,
								" ",
								alert.itemCount === 1 ? "item" : "items",
								" (",
								alert.paymentMode,
								")."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 pt-0.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									dismissAdminOrderAlert(alert.id);
									handleNavigate("admin");
								},
								className: "px-3.5 py-1.5 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer",
								children: "Open Orders"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => dismissAdminOrderAlert(alert.id),
								className: "px-3 py-1.5 text-xs font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors cursor-pointer",
								children: "Dismiss"
							})]
						})
					]
				}, alert.id)), orderNotifications.map((notif) => {
					const isRejected = notif.status === "Rejected";
					const isShipped = notif.status === "Shipped";
					const isPositive = notif.status === "Accepted" || notif.status === "Delivered";
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "status",
						className: `bg-white rounded-xl shadow-lg border p-4 space-y-2.5 ${isRejected ? "border-red-300" : isPositive ? "border-emerald-300" : "border-[#f2c6ea]"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${isRejected ? "bg-red-50 text-red-600" : isPositive ? "bg-emerald-50 text-[#038D63]" : "bg-[#fdf2fa] text-[#9f2089]"}`,
										children: isRejected ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, {
											className: "w-4 h-4",
											"aria-hidden": "true"
										}) : isShipped ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, {
											className: "w-4 h-4",
											"aria-hidden": "true"
										}) : isPositive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
											className: "w-4 h-4",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
											className: "w-4 h-4",
											"aria-hidden": "true"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-extrabold text-gray-900 truncate",
											children: [
												"Order #",
												formatOrderDisplayId(notif.orderId),
												" ·",
												" ",
												notif.status
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-gray-500",
											children: "Delivery History Update"
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => dismissOrderNotification(notif.id),
									"aria-label": "Dismiss notification",
									className: "p-1 text-gray-400 hover:text-gray-700 rounded cursor-pointer shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
										className: "w-4 h-4",
										"aria-hidden": "true"
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-700 leading-relaxed",
								children: notif.message
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 pt-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										dismissOrderNotification(notif.id);
										handleNavigate("orders");
									},
									className: "px-3 py-1.5 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md transition-colors cursor-pointer",
									children: "View Order"
								}), notif.trackingUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: notif.trackingUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-[#9f2089] bg-[#fdf2fa] border border-[#f2c6ea] hover:bg-[#fae6f5] rounded-md transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Track Courier" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
										className: "w-3 h-3",
										"aria-hidden": "true"
									})]
								})]
							})
						]
					}, notif.id);
				})]
			})
		]
	});
}
function App() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrowserRouter, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StorefrontApp, {}) }) });
}
// src/main.tsx
(0, import_client.createRoot)(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(App, {}));
export { getSizeStockQuantity as A, sanitizeMultilineText as B, generateKajuOrderId as C, getOrderLabelNumber as D, getOrderInvoiceNumber as E, isSafeHttpUrl as F, validateStrongPassword as H, isSafeImageUrl as I, isSizeOutOfStock as L, getUserInitials as M, getUserPhotoUrl as N, getProductImages as O, isProductOutOfStock as P, normalizeTrackingUrl as R, formatOrderDisplayId as S, getCustomerDeliveryMessage as T, DRESS_SIZES as U, sanitizePlainText as V, isUnverifiedAdminEmail as _, setAdminAlertEnabled as a, compressImageFileToDataUrl as b, ADMIN_EMAIL as c, auth as d, buildFirestoreErrorInfo as f, isAdminUser as g, isAdminEmail as h, getAdminAlertEnabled as i, getUserDisplayName as j, getProductSizes as k, FIREBASE_PROJECT_ID as l, handleFirestoreError as m, buildProductSharePayload as n, triggerAdminNewOrderAlert as o, db as p, createShareImageFile as r, unlockAdminAudio as s, __vitePreload as t, OperationType as u, ResilientImage as v, getBannerImages as w, formatINR as x, calculateDiscountPercent as y, numberToIndianWords as z };
