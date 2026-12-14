import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { D as MapPin, F as Heart, J as Check, _ as Share2, b as RotateCcw, c as Truck, f as Star, h as ShieldCheck, m as ShoppingCart, n as X, nt as require_react, t as Zap } from "./vendor-icons-BeS8vq9l.js";
import { L as isSizeOutOfStock, O as getProductImages, P as isProductOutOfStock, k as getProductSizes, n as buildProductSharePayload, v as ResilientImage, x as formatINR, y as calculateDiscountPercent } from "./index-BYHY8TMM.js";
import { ShareSheetModal } from "./ShareSheetModal-SFM2ZxEA.js";
import { t as require_jsx_runtime } from "./vendor-react-reGBmzPS.js";
// src/components/ProductQuickViewModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function ProductQuickViewModal({ product, reviews = [], isWishlisted, onClose, onToggleWishlist, onAddToBag, onBuyNow }) {
	const [selectedSize, setSelectedSize] = (0, import_react.useState)(null);
	const [sizeError, setSizeError] = (0, import_react.useState)(false);
	const [activeImgIdx, setActiveImgIdx] = (0, import_react.useState)(0);
	const [pinCode, setPinCode] = (0, import_react.useState)("");
	const [pinStatus, setPinStatus] = (0, import_react.useState)(null);
	const [justAdded, setJustAdded] = (0, import_react.useState)(false);
	const [sharePayload, setSharePayload] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!product) return;
		setSelectedSize(null);
		setSizeError(false);
		setActiveImgIdx(0);
		setPinStatus(null);
		setJustAdded(false);
		setSharePayload(null);
		const handleKeyDown = (e) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [product, onClose]);
	if (!product) return null;
	const images = getProductImages(product);
	const availableSizes = getProductSizes(product);
	const mainImage = images[activeImgIdx] || images[0] || product.imageUrl;
	const discountPercent = calculateDiscountPercent(product.originalPrice, product.offerPrice);
	const productReviews = reviews.filter((r) => r.productId === product.id);
	const reviewCount = productReviews.length;
	const safeRating = reviewCount > 0 ? Math.min(5, Math.max(1, productReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviewCount)) : 0;
	const outOfStock = isProductOutOfStock(product);
	const handleCheckPin = (e) => {
		e.preventDefault();
		const cleaned = pinCode.replace(/\D/g, "");
		if (cleaned.length !== 6) {
			setPinStatus({
				valid: false,
				message: "Please enter a valid 6-digit Indian PIN code."
			});
			return;
		}
		setPinStatus({
			valid: true,
			message: `Estimated delivery in 4-6 days to PIN ${cleaned} · Cash on Delivery available`
		});
	};
	const handleAdd = () => {
		if (outOfStock) return;
		if (!selectedSize || isSizeOutOfStock(product, selectedSize)) {
			setSizeError(true);
			return;
		}
		onAddToBag(product, selectedSize);
		setJustAdded(true);
		window.setTimeout(() => setJustAdded(false), 1200);
	};
	const handleBuy = () => {
		if (outOfStock) return;
		if (!selectedSize || isSizeOutOfStock(product, selectedSize)) {
			setSizeError(true);
			return;
		}
		onBuyNow(product, selectedSize);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "quick-view-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200 my-auto max-h-[92vh] flex flex-col",
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 sm:px-6 py-3 border-b border-gray-200 flex items-center justify-between gap-4 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-semibold uppercase tracking-wider text-[#9f2089]",
					children: product.category
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close product quick view",
					className: "p-1.5 text-gray-500 hover:text-gray-900 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "overflow-y-auto grid grid-cols-1 md:grid-cols-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "md:col-span-5 bg-[#F5F5F7] flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative aspect-[3/4] w-full flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
								src: mainImage,
								alt: product.title,
								eager: true,
								fallbackLabel: product.title,
								className: "w-full h-full object-cover object-top"
							}),
							discountPercent > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "absolute top-3 left-3 px-2.5 py-1 text-xs font-bold bg-[#9f2089] text-white rounded-sm tabular-nums",
								children: [discountPercent, "% OFF"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute top-3 right-3 flex flex-col gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onToggleWishlist(product),
									"aria-label": isWishlisted ? "Remove from wishlist" : "Save to wishlist",
									className: "w-10 h-10 rounded-full bg-white/95 hover:bg-white shadow-md flex items-center justify-center cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-5 h-5 ${isWishlisted ? "fill-[#9f2089] text-[#9f2089]" : "text-gray-700"}` })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setSharePayload(buildProductSharePayload(product, reviews)),
									"aria-label": "Share product with photo, rating and description",
									className: "w-10 h-10 rounded-full bg-white/95 hover:bg-white shadow-md flex items-center justify-center text-gray-700 hover:text-[#9f2089] cursor-pointer",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-5 h-5" })
								})]
							})
						]
					}), images.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-3 bg-white border-t border-gray-200 grid grid-cols-4 gap-2",
						children: images.map((imgUrl, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActiveImgIdx(idx),
							"aria-label": `Preview photo ${idx + 1}`,
							className: `aspect-[3/4] rounded-md overflow-hidden border-2 transition-all cursor-pointer ${activeImgIdx === idx ? "border-[#9f2089] ring-1 ring-[#9f2089]" : "border-transparent opacity-75 hover:opacity-100"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
								src: imgUrl,
								alt: `${product.title} view ${idx + 1}`,
								className: "w-full h-full object-cover object-top"
							})
						}, `${imgUrl.slice(0, 32)}-${idx}`))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "md:col-span-7 p-5 sm:p-7 flex flex-col gap-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "quick-view-title",
							className: "text-xl sm:text-2xl font-bold text-gray-900 leading-snug",
							children: product.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap items-center gap-2.5 mt-2.5",
							children: reviewCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#038D63] text-white text-xs font-bold tabular-nums",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: safeRating.toFixed(1) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3 fill-white text-white" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs text-gray-500 tabular-nums",
								children: [
									reviewCount,
									" ",
									reviewCount === 1 ? "rating" : "ratings"
								]
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 text-xs font-medium text-gray-500",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3.5 h-3.5 text-gray-300" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No ratings yet" })]
							})
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "bg-[#F8F8FA] border border-gray-200 rounded-xl p-4 space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-baseline gap-2.5 tabular-nums",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-2xl sm:text-3xl font-extrabold text-gray-900",
										children: formatINR(product.offerPrice)
									}),
									product.originalPrice > product.offerPrice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm text-gray-400 line-through",
										children: formatINR(product.originalPrice)
									}),
									discountPercent > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-sm font-bold text-[#038D63]",
										children: [discountPercent, "% off"]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 pt-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "inline-block px-2.5 py-0.5 text-xs font-medium bg-white border border-gray-200 text-gray-700 rounded-full",
										children: "Free Delivery"
									}),
									outOfStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "inline-block px-2.5 py-0.5 text-xs font-bold bg-red-50 border border-red-200 text-red-700 rounded-full",
										children: "Out of Stock"
									}) : typeof product.stockQuantity === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-block px-2.5 py-0.5 text-xs font-semibold bg-emerald-50 border border-emerald-200 text-[#038D63] rounded-full tabular-nums",
										children: [
											"In Stock · ",
											product.stockQuantity,
											" available"
										]
									}),
									product.originalPrice > product.offerPrice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-semibold text-[#038D63] tabular-nums",
										children: [
											"You save",
											" ",
											formatINR(product.originalPrice - product.offerPrice)
										]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2",
								children: "Select Size"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: availableSizes.map((size) => {
									const active = selectedSize === size;
									const sizeOut = isSizeOutOfStock(product, size);
									const sizeQty = product.sizeQuantities && typeof product.sizeQuantities[size] === "number" ? product.sizeQuantities[size] : null;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										disabled: outOfStock || sizeOut,
										onClick: () => {
											setSelectedSize(size);
											setSizeError(false);
										},
										"aria-pressed": active,
										className: `min-w-[58px] min-h-[42px] px-3.5 py-1 text-sm font-semibold rounded-full border transition-colors flex flex-col items-center justify-center leading-tight ${outOfStock || sizeOut ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" : active ? "bg-[#fdf2fa] text-[#9f2089] border-[#9f2089] cursor-pointer" : sizeError ? "bg-red-50/40 text-gray-800 border-red-400 hover:border-[#9f2089] cursor-pointer" : "bg-white text-gray-800 border-gray-300 hover:border-gray-400 cursor-pointer"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: sizeOut ? "line-through" : "",
											children: size
										}), sizeOut ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[10px] font-medium text-gray-400",
											children: "Out"
										}) : sizeQty !== null && sizeQty <= 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[10px] font-semibold text-amber-700 tabular-nums",
											children: [sizeQty, " left"]
										})]
									}, size);
								})
							}),
							sizeError && !selectedSize && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								role: "alert",
								className: "text-xs font-semibold text-red-600 mt-2",
								children: [
									"Please select a size (",
									availableSizes.join(", "),
									") before continuing."
								]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border border-gray-200 rounded-xl p-4 space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									htmlFor: "quick-view-pin",
									className: "flex items-center gap-1.5 text-xs font-bold text-gray-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
										className: "w-4 h-4 text-[#9f2089]",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Check Delivery Date" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleCheckPin,
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "quick-view-pin",
										type: "text",
										inputMode: "numeric",
										maxLength: 6,
										value: pinCode,
										onChange: (e) => setPinCode(e.target.value.replace(/\D/g, "").slice(0, 6)),
										placeholder: "Enter 6-digit PIN code",
										className: "flex-1 min-w-0 px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										className: "px-4 py-2 text-xs font-bold text-[#9f2089] border border-[#9f2089] hover:bg-[#fdf2fa] rounded-md cursor-pointer whitespace-nowrap",
										children: "Check"
									})]
								}),
								pinStatus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: `text-xs font-medium ${pinStatus.valid ? "text-[#038D63]" : "text-red-600"}`,
									children: pinStatus.message
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "border-t border-gray-200 pt-4 space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-bold text-gray-900",
									children: "Product & Fabric Details"
								}),
								product.fabric && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-gray-700",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: "Fabric:"
										}),
										" ",
										product.fabric
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs sm:text-sm text-gray-600 leading-relaxed",
									children: product.description?.trim() || `Tailored women's ${product.category.toLowerCase()} silhouette designed for all-day comfort, breathable drape, and effortless festive or casual styling.`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-3 gap-2 pt-2 text-[11px] text-gray-600",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, { className: "w-3.5 h-3.5 text-[#9f2089] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Free Delivery" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5 text-[#9f2089] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "7-Day Returns" })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "w-3.5 h-3.5 text-[#9f2089] shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Quality Assured" })]
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3 pt-2 mt-auto",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: outOfStock,
								onClick: handleAdd,
								className: `py-3 px-4 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-bold rounded-md border transition-colors ${outOfStock ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed" : justAdded ? "bg-[#038D63] border-[#038D63] text-white cursor-pointer" : "bg-white border-[#9f2089] text-[#9f2089] hover:bg-[#fdf2fa] cursor-pointer"}`,
								children: outOfStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Out of Stock" }) : justAdded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"Added (",
									selectedSize,
									")"
								] })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add to Cart" })] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: outOfStock,
								onClick: handleBuy,
								className: `py-3 px-4 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-bold rounded-md transition-colors ${outOfStock ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "text-white bg-[#9f2089] hover:bg-[#821970] cursor-pointer"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: outOfStock ? "Unavailable" : "Buy Now" })]
							})]
						})
					]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareSheetModal, {
			payload: sharePayload,
			onClose: () => setSharePayload(null)
		})]
	});
}
export { ProductQuickViewModal };
