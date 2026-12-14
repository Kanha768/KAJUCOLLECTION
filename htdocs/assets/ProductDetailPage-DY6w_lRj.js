import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { D as MapPin, F as Heart, G as ChevronsRight, J as Check, K as ChevronRight, U as CircleCheck, _ as Share2, b as RotateCcw, c as Truck, f as Star, h as ShieldCheck, m as ShoppingCart, nt as require_react, q as ChevronLeft, u as Tag, w as Minus, x as Plus } from "./vendor-icons-BeS8vq9l.js";
import { A as getSizeStockQuantity, L as isSizeOutOfStock, O as getProductImages, P as isProductOutOfStock, k as getProductSizes, n as buildProductSharePayload, v as ResilientImage, x as formatINR, y as calculateDiscountPercent } from "./index-BYHY8TMM.js";
import { ShareSheetModal } from "./ShareSheetModal-SFM2ZxEA.js";
import { t as require_jsx_runtime } from "./vendor-react-reGBmzPS.js";
// src/components/ProductDetailPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function ProductDetailPage({ product, allProducts, coupons, reviews = [], isWishlisted, wishlistIds, onToggleWishlist, onAddToBag, onBuyNow, onOpenBag, onSelectProduct, onNavigateHome }) {
	const images = (0, import_react.useMemo)(() => getProductImages(product), [product]);
	const availableSizes = (0, import_react.useMemo)(() => getProductSizes(product), [product]);
	const [activeImgIdx, setActiveImgIdx] = (0, import_react.useState)(0);
	const [isSliderPaused, setIsSliderPaused] = (0, import_react.useState)(false);
	const [selectedSize, setSelectedSize] = (0, import_react.useState)(null);
	const [quantity, setQuantity] = (0, import_react.useState)(1);
	const [sizeError, setSizeError] = (0, import_react.useState)(false);
	const [showSizeGuide, setShowSizeGuide] = (0, import_react.useState)(false);
	const [justAdded, setJustAdded] = (0, import_react.useState)(false);
	const [showOfferDetails, setShowOfferDetails] = (0, import_react.useState)(false);
	const [sharePayload, setSharePayload] = (0, import_react.useState)(null);
	const [pinCode, setPinCode] = (0, import_react.useState)("");
	const [pinStatus, setPinStatus] = (0, import_react.useState)(null);
	const touchStartXRef = (0, import_react.useRef)(null);
	const sizeSectionRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		setActiveImgIdx(0);
		setSelectedSize(null);
		setQuantity(1);
		setSizeError(false);
		setShowSizeGuide(false);
		setJustAdded(false);
		setShowOfferDetails(false);
		setSharePayload(null);
		setPinStatus(null);
	}, [product.id]);
	(0, import_react.useEffect)(() => {
		if (images.length <= 1 || isSliderPaused) return;
		if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
		const timer = window.setInterval(() => {
			setActiveImgIdx((prev) => (prev + 1) % images.length);
		}, 3200);
		return () => window.clearInterval(timer);
	}, [
		images.length,
		isSliderPaused,
		product.id
	]);
	const discountPercent = calculateDiscountPercent(product.originalPrice, product.offerPrice);
	const savingsAmount = Math.max(0, (Number(product.originalPrice) || 0) - (Number(product.offerPrice) || 0));
	const productCustomerReviews = (0, import_react.useMemo)(() => reviews.filter((r) => r.productId === product.id).sort((a, b) => {
		const getMs = (ts) => {
			if (typeof ts === "number") return ts;
			if (ts && typeof ts === "object") {
				const t = ts;
				if (typeof t.toMillis === "function") return t.toMillis();
				if (typeof t.seconds === "number") return t.seconds * 1e3;
			}
			return 0;
		};
		return getMs(b.createdAt) - getMs(a.createdAt);
	}), [reviews, product.id]);
	const customerRatingSum = productCustomerReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0);
	const reviewCount = productCustomerReviews.length;
	const safeRating = reviewCount > 0 ? Math.min(5, Math.max(1, customerRatingSum / reviewCount)) : 0;
	const outOfStock = isProductOutOfStock(product);
	const selectedSizeStock = selectedSize ? getSizeStockQuantity(product, selectedSize) : typeof product.stockQuantity === "number" ? product.stockQuantity : null;
	const maxSelectableQty = typeof selectedSizeStock === "number" && selectedSizeStock > 0 ? Math.min(20, selectedSizeStock) : 20;
	(0, import_react.useEffect)(() => {
		setQuantity((q) => Math.max(1, Math.min(maxSelectableQty, q)));
	}, [maxSelectableQty]);
	const matchingCoupons = (0, import_react.useMemo)(() => coupons.filter((c) => c.applicableCategory.toLowerCase() === "all" || c.applicableCategory.toLowerCase() === product.category.toLowerCase()), [coupons, product.category]);
	const maxCouponPercent = matchingCoupons.reduce((best, c) => Math.max(best, Number(c.discountPercent) || 0), 0);
	const specialOfferPrice = maxCouponPercent > 0 && maxCouponPercent < 100 ? Math.max(1, Math.round(product.offerPrice * (1 - maxCouponPercent / 100))) : null;
	const similarProducts = (0, import_react.useMemo)(() => {
		const others = allProducts.filter((p) => p.id !== product.id);
		const sameCategory = others.filter((p) => p.category.toLowerCase() === product.category.toLowerCase());
		if (sameCategory.length >= 5) return sameCategory.slice(0, 10);
		const otherCategory = others.filter((p) => p.category.toLowerCase() !== product.category.toLowerCase());
		return [...sameCategory, ...otherCategory].slice(0, 10);
	}, [allProducts, product]);
	const ratingBars = (0, import_react.useMemo)(() => {
		const counts = /* @__PURE__ */ new Map([
			[5, 0],
			[4, 0],
			[3, 0],
			[2, 0],
			[1, 0]
		]);
		for (const r of productCustomerReviews) {
			const stars = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 0)));
			counts.set(stars, (counts.get(stars) || 0) + 1);
		}
		const total = productCustomerReviews.length;
		return [
			5,
			4,
			3,
			2,
			1
		].map((stars) => {
			const count = counts.get(stars) || 0;
			return {
				stars,
				count,
				pct: total > 0 ? Math.round(count / total * 100) : 0
			};
		});
	}, [productCustomerReviews]);
	const aboutBullets = (0, import_react.useMemo)(() => {
		const bullets = [];
		if (product.aboutItem?.trim()) {
			const lines = product.aboutItem.split(/\n+/).map((line) => line.replace(/^[•\-*]\s*/, "").trim()).filter(Boolean);
			bullets.push(...lines);
		} else if (product.description?.trim()) {
			const parts = product.description.split(/\n+|\.\s+/).map((s) => s.trim()).filter((s) => s.length > 4);
			bullets.push(...parts.slice(0, 4));
		}
		if (bullets.length === 0) bullets.push(`Elegant women's ${product.category.toLowerCase()} tailored for festive occasions, casual outings, and everyday wear.`, "Soft, breathable fabric drape crafted for lasting all-day comfort and effortless movement.");
		if (product.fabric && !product.aboutItem?.trim()) bullets.push(`Fabric composition: ${product.fabric}.`);
		if (!product.aboutItem?.trim()) bullets.push(`Available in boutique sizes ${availableSizes.join(", ")} with quality-checked stitching and finishing.`);
		return bullets;
	}, [product, availableSizes]);
	const handleTouchStart = (e) => {
		setIsSliderPaused(true);
		touchStartXRef.current = e.touches[0]?.clientX ?? null;
	};
	const handleTouchEnd = (e) => {
		const startX = touchStartXRef.current;
		const endX = e.changedTouches[0]?.clientX ?? null;
		touchStartXRef.current = null;
		if (startX !== null && endX !== null && images.length > 1) {
			const delta = endX - startX;
			if (Math.abs(delta) > 36) {
				if (delta < 0) setActiveImgIdx((prev) => (prev + 1) % images.length);
				else setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length);
			}
		}
		window.setTimeout(() => setIsSliderPaused(false), 2500);
	};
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
			message: `Estimated delivery in 4–6 days to PIN ${cleaned} · Cash on Delivery available`
		});
	};
	const ensureSizeSelected = () => {
		if (!selectedSize) {
			setSizeError(true);
			sizeSectionRef.current?.scrollIntoView({
				behavior: "smooth",
				block: "center"
			});
			return null;
		}
		return selectedSize;
	};
	const handleAdd = () => {
		if (outOfStock) return;
		const size = ensureSizeSelected();
		if (!size) return;
		onAddToBag(product, size, quantity);
		setJustAdded(true);
		window.setTimeout(() => setJustAdded(false), 2400);
	};
	const handleBuy = () => {
		if (outOfStock) return;
		const size = ensureSizeSelected();
		if (!size) return;
		onBuyNow(product, size, quantity);
	};
	const handleShare = () => {
		setSharePayload(buildProductSharePayload(product, reviews));
	};
	const renderShowcaseCard = (item) => {
		const itemDiscount = calculateDiscountPercent(item.originalPrice, item.offerPrice);
		const itemRealReviews = reviews.filter((r) => r.productId === item.id);
		const itemReviews = itemRealReviews.length;
		const itemRating = itemReviews > 0 ? Math.min(5, Math.max(1, itemRealReviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / itemReviews)) : 0;
		const itemOutOfStock = isProductOutOfStock(item);
		const itemWishlisted = wishlistIds.has(item.id);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "kaju-product-tile group bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col sm:hover:shadow-md transition-shadow",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-[4/4.6] bg-[#F8F8FA] overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onSelectProduct(item),
						"aria-label": `View ${item.title}`,
						className: "block w-full h-full cursor-pointer focus-visible:outline-none",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
							src: item.imageUrl,
							alt: item.title,
							fallbackLabel: item.title,
							className: "w-full h-full object-cover object-top sm:transition-transform sm:duration-300 sm:group-hover:scale-[1.03]"
						})
					}),
					itemOutOfStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold bg-red-600 text-white rounded-xs",
						children: "Out of Stock"
					}) : itemDiscount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hidden sm:inline-block absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold bg-[#9f2089] text-white rounded-xs tabular-nums",
						children: [itemDiscount, "% OFF"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: (e) => {
							e.stopPropagation();
							onToggleWishlist(item);
						},
						"aria-label": itemWishlisted ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`,
						className: "absolute top-1.5 right-1.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow-xs flex items-center justify-center cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-4 h-4 ${itemWishlisted ? "fill-[#9f2089] text-[#9f2089]" : "text-gray-600"}` })
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: `/product/${encodeURIComponent(item.id)}`,
				onClick: (e) => {
					e.preventDefault();
					onSelectProduct(item);
				},
				className: "p-2.5 sm:p-3 text-left flex-1 flex flex-col gap-1 cursor-pointer focus-visible:outline-none",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs sm:text-[13px] font-medium text-gray-800 group-hover:text-[#9f2089] line-clamp-2 leading-snug",
						children: item.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-1.5 mt-0.5",
						children: itemReviews > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm bg-[#038D63] text-white text-[10px] font-bold tabular-nums",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: itemRating.toFixed(1) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
								className: "w-2.5 h-2.5 fill-white text-white",
								"aria-hidden": "true"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-[11px] text-gray-500 tabular-nums",
							children: [
								"(",
								itemReviews,
								")"
							]
						})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1 text-[11px] font-medium text-gray-400",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
								className: "w-3 h-3 text-gray-300",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No ratings yet" })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-baseline gap-1.5 tabular-nums pt-0.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm sm:text-base font-extrabold text-gray-900",
								children: formatINR(item.offerPrice)
							}),
							item.originalPrice > item.offerPrice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[11px] text-gray-400 line-through",
								children: formatINR(item.originalPrice)
							}),
							itemDiscount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-[11px] font-bold text-[#038D63]",
								children: [itemDiscount, "% off"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-auto pt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-gray-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
							className: "w-3 h-3 text-[#038D63] shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Quality Certified" })]
					})
				]
			})]
		}, item.id);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-[#F5F5F7] min-h-screen pb-24 md:pb-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Breadcrumb",
				className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-2 text-xs text-gray-500 flex items-center gap-1.5 overflow-x-auto no-scrollbar whitespace-nowrap",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						onClick: (e) => {
							e.preventDefault();
							onNavigateHome("all");
						},
						className: "text-[#9f2089] hover:underline font-medium cursor-pointer shrink-0",
						children: "Home"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "/"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						onClick: (e) => {
							e.preventDefault();
							onNavigateHome("all");
						},
						className: "text-[#9f2089] hover:underline font-medium cursor-pointer shrink-0",
						children: "Products"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "/"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `/?category=${encodeURIComponent(product.category)}`,
						onClick: (e) => {
							e.preventDefault();
							onNavigateHome(product.category);
						},
						className: "text-[#9f2089] hover:underline font-medium cursor-pointer shrink-0",
						children: product.category
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "/"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-gray-700 font-medium truncate max-w-[200px] sm:max-w-md",
						children: product.title
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-7xl mx-auto px-0 sm:px-6 lg:px-8 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "lg:col-span-6 lg:sticky lg:top-20",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "bg-white border-y sm:border border-gray-200 sm:rounded-xl p-3 sm:p-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col-reverse sm:flex-row gap-3 items-stretch",
									children: [images.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto no-scrollbar sm:w-16 shrink-0",
										children: images.map((imgUrl, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setIsSliderPaused(true);
												setActiveImgIdx(idx);
											},
											"aria-label": `View photo ${idx + 1}`,
											className: `w-14 h-16 sm:w-16 sm:h-20 rounded-lg overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${idx === activeImgIdx ? "border-[#9f2089] ring-1 ring-[#9f2089]" : "border-gray-200 opacity-75 hover:opacity-100"}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
												src: imgUrl,
												alt: `${product.title} view ${idx + 1}`,
												className: "w-full h-full object-cover object-top"
											})
										}, `rail-thumb-${idx}`))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex-1 min-w-0 space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "relative w-full aspect-[4/4.6] sm:aspect-[4/4.3] bg-[#F8F8FA] rounded-lg overflow-hidden select-none",
											onMouseEnter: () => setIsSliderPaused(true),
											onMouseLeave: () => setIsSliderPaused(false),
											onTouchStart: handleTouchStart,
											onTouchEnd: handleTouchEnd,
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex h-full w-full transform-gpu transition-transform duration-500 ease-out",
													style: { transform: `translate3d(-${activeImgIdx * 100}%, 0, 0)` },
													children: images.map((imgUrl, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "w-full h-full shrink-0",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
															src: imgUrl,
															alt: `${product.title} photo ${idx + 1}`,
															eager: idx === 0,
															fallbackLabel: product.title,
															className: "w-full h-full object-cover object-top"
														})
													}, `${imgUrl.slice(0, 32)}-${idx}`))
												}),
												outOfStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "absolute top-3 left-3 px-2.5 py-1 text-xs font-bold bg-red-600 text-white rounded-sm shadow-xs pointer-events-none",
													children: "Out of Stock"
												}) : discountPercent > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "absolute top-3 left-3 px-2.5 py-1 text-xs font-bold bg-[#9f2089] text-white rounded-sm tabular-nums shadow-xs pointer-events-none",
													children: [discountPercent, "% off"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "absolute top-3 right-3 flex flex-col gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => onToggleWishlist(product),
														"aria-label": isWishlisted ? "Remove from wishlist" : "Save to wishlist",
														"aria-pressed": isWishlisted,
														className: "w-9 h-9 rounded-full bg-white/95 hover:bg-white shadow-sm border border-gray-200 flex items-center justify-center cursor-pointer",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: `w-4 h-4 ${isWishlisted ? "fill-[#9f2089] text-[#9f2089]" : "text-gray-700"}` })
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: handleShare,
														"aria-label": "Share product with photo, rating and description",
														className: "w-9 h-9 rounded-full bg-white/95 hover:bg-white shadow-sm border border-gray-200 flex items-center justify-center text-gray-700 hover:text-[#9f2089] cursor-pointer",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" })
													})]
												}),
												images.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "absolute bottom-2.5 right-2.5 px-2 py-0.5 text-[11px] font-semibold bg-black/55 text-white rounded-full tabular-nums",
														children: [
															activeImgIdx + 1,
															" / ",
															images.length
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															setIsSliderPaused(true);
															setActiveImgIdx((prev) => (prev - 1 + images.length) % images.length);
														},
														"aria-label": "Previous image",
														className: "hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md items-center justify-center cursor-pointer",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "w-4 h-4" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															setIsSliderPaused(true);
															setActiveImgIdx((prev) => (prev + 1) % images.length);
														},
														"aria-label": "Next image",
														className: "hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-800 shadow-md items-center justify-center cursor-pointer",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4" })
													})
												] })
											]
										}), images.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex items-center justify-center gap-1.5 pt-0.5",
											children: images.map((_, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => {
													setIsSliderPaused(true);
													setActiveImgIdx(idx);
												},
												"aria-label": `Show image ${idx + 1}`,
												className: `h-1.5 rounded-full transition-all cursor-pointer ${idx === activeImgIdx ? "w-5 bg-[#9f2089]" : "w-1.5 bg-gray-300 hover:bg-gray-400"}`
											}, idx))
										})]
									})]
								})
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-6 space-y-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-6 space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-medium text-gray-500",
											children: [
												product.category,
												" ·",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-[#9f2089] font-semibold",
													children: "KAJU COLLECTION"
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
											className: "text-lg sm:text-2xl font-bold text-gray-900 leading-snug",
											children: product.title
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "bg-[#F8F8FA] border border-gray-200 rounded-lg p-3 space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "inline-flex items-center gap-1.5 text-xs font-bold text-gray-900",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
												className: "w-4 h-4 text-[#038D63]",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Quality Certified" })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-gray-600",
											children: "This product is quality checked before dispatch for reliable stitching, fabric finish, and sizing."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: reviewCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#038D63] text-white text-xs font-bold tabular-nums",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: safeRating.toFixed(1) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
												className: "w-3 h-3 fill-white text-white",
												"aria-hidden": "true"
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-gray-600 tabular-nums",
											children: [
												reviewCount,
												" ",
												reviewCount === 1 ? "rating" : "ratings"
											]
										})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1 text-xs font-medium text-gray-500",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
												className: "w-3.5 h-3.5 text-gray-300",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "No ratings yet" })]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-1.5 pt-1 border-t border-gray-100",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-gray-500",
												children: "Inclusive of all taxes"
											}),
											savingsAmount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "inline-block px-2.5 py-1 text-xs font-semibold text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md tabular-nums",
												children: [
													"You save ",
													formatINR(savingsAmount),
													" on this order"
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-2 border-t border-gray-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "text-xs font-bold uppercase tracking-wider text-gray-700",
											children: "Available Offers"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
											className: "space-y-1.5 text-xs text-gray-700",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
													className: "flex items-start gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
														className: "w-4 h-4 text-[#038D63] shrink-0 mt-0.5",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Free delivery on this order across India" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
													className: "flex items-start gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
														className: "w-4 h-4 text-[#038D63] shrink-0 mt-0.5",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Secure online payment via UPI & Cash on Delivery" })]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
													className: "flex items-start gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
														className: "w-4 h-4 text-[#038D63] shrink-0 mt-0.5",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "7-day easy returns and size exchange" })]
												}),
												specialOfferPrice !== null && specialOfferPrice < product.offerPrice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
													className: "flex items-start gap-2",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
														className: "w-4 h-4 text-[#038D63] shrink-0 mt-0.5",
														"aria-hidden": "true"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => setShowOfferDetails((prev) => !prev),
														className: "font-semibold text-[#038D63] hover:underline cursor-pointer text-left",
														children: [
															"Get it for ",
															formatINR(specialOfferPrice),
															" with",
															" ",
															matchingCoupons.length,
															" Special",
															" ",
															matchingCoupons.length === 1 ? "Offer" : "Offers"
														]
													}), showOfferDetails && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
														className: "mt-1.5 space-y-1 text-[11px] bg-emerald-50 border border-emerald-200 rounded-md p-2",
														children: matchingCoupons.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
															className: "text-gray-700",
															children: [
																"Apply code",
																" ",
																/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "font-bold text-[#038D63]",
																	children: c.code
																}),
																" ",
																"for ",
																c.discountPercent,
																"% extra off at checkout"
															]
														}, c.id))
													})] })]
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										ref: sizeSectionRef,
										id: "product-size-selector",
										className: "space-y-2.5 pt-2 border-t border-gray-100",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-between",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs font-bold text-gray-800",
													children: [
														"Size:",
														" ",
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															className: "text-[#9f2089]",
															children: selectedSize || `Choose ${availableSizes.join(", ")}`
														})
													]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setShowSizeGuide((prev) => !prev),
													className: "text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer",
													children: showSizeGuide ? "Hide size guide" : "Size guide"
												})]
											}),
											showSizeGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "p-3 bg-[#F8F8FA] border border-gray-200 rounded-lg text-[11px] text-gray-700 grid grid-cols-4 gap-2 text-center tabular-nums",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-bold text-gray-900",
														children: "S"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Bust 36\"" })] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-bold text-gray-900",
														children: "M"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Bust 38\"" })] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-bold text-gray-900",
														children: "L"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Bust 40\"" })] }),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "font-bold text-gray-900",
														children: "XL"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Bust 42\"" })] })
												]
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
														className: `min-w-[64px] min-h-[42px] px-3.5 py-1.5 text-xs sm:text-sm font-bold rounded-md border transition-colors flex flex-col items-center justify-center leading-tight ${outOfStock || sizeOut ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" : active ? "bg-[#fdf2fa] text-[#9f2089] border-[#9f2089] cursor-pointer" : sizeError ? "bg-red-50/40 text-gray-800 border-red-400 hover:border-[#9f2089] cursor-pointer" : "bg-white text-gray-800 border-gray-300 hover:border-[#9f2089] cursor-pointer"}`,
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
											sizeError && !selectedSize && !outOfStock && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												role: "alert",
												className: "text-xs font-semibold text-red-600",
												children: [
													"Please select a size (",
													availableSizes.join(", "),
													") before continuing."
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-3 pt-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-bold text-gray-700",
												children: "Quantity"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "inline-flex items-center border border-gray-300 rounded-md overflow-hidden bg-white",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: outOfStock || quantity <= 1,
														onClick: () => setQuantity((q) => Math.max(1, q - 1)),
														"aria-label": "Decrease quantity",
														className: "w-9 h-9 flex items-center justify-center text-gray-700 hover:bg-gray-100 disabled:opacity-40 cursor-pointer",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-3.5 h-3.5" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "w-10 text-center text-sm font-bold text-gray-900 tabular-nums",
														children: quantity
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														disabled: outOfStock || quantity >= maxSelectableQty,
														onClick: () => setQuantity((q) => Math.min(maxSelectableQty, q + 1)),
														"aria-label": "Increase quantity",
														className: "w-9 h-9 flex items-center justify-center text-gray-700 hover:bg-gray-100 disabled:opacity-40 cursor-pointer",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
													})
												]
											}),
											!outOfStock && selectedSize && typeof selectedSizeStock === "number" && selectedSizeStock > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-semibold text-amber-700 tabular-nums",
												children: selectedSizeStock <= 5 ? `Only ${selectedSizeStock} left in size ${selectedSize}` : `${selectedSizeStock} available in size ${selectedSize}`
											}),
											!outOfStock && !selectedSize && typeof product.stockQuantity === "number" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-semibold text-amber-700 tabular-nums",
												children: product.stockQuantity <= 5 ? `Only ${product.stockQuantity} left in stock` : `${product.stockQuantity} available`
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "space-y-2 pt-2 border-t border-gray-100",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												htmlFor: "product-page-pin",
												className: "flex items-center gap-1.5 text-xs font-bold text-gray-800",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
													className: "w-4 h-4 text-[#9f2089]",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Deliver to" })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
												onSubmit: handleCheckPin,
												className: "flex gap-2 max-w-sm",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													id: "product-page-pin",
													type: "text",
													inputMode: "numeric",
													maxLength: 6,
													value: pinCode,
													onChange: (e) => setPinCode(e.target.value.replace(/\D/g, "").slice(0, 6)),
													placeholder: "Enter 6-digit PIN code",
													className: "flex-1 min-w-0 px-3 py-2 text-sm bg-gray-50 border border-gray-300 rounded-md tabular-nums focus:outline-none focus:bg-white focus:border-[#9f2089]"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "submit",
													className: "px-4 py-2 text-xs font-bold text-white bg-gray-900 hover:bg-gray-800 rounded-md cursor-pointer whitespace-nowrap",
													children: "Check"
												})]
											}),
											pinStatus ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: `text-xs font-medium ${pinStatus.valid ? "text-[#038D63]" : "text-red-600"}`,
												children: pinStatus.message
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-gray-500",
												children: "Enter pincode to check delivery estimate"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "hidden md:grid grid-cols-2 gap-3 pt-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: outOfStock,
											onClick: justAdded ? onOpenBag : handleAdd,
											className: `py-3 px-4 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-bold rounded-md border transition-colors ${outOfStock ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed" : justAdded ? "bg-[#038D63] border-[#038D63] text-white cursor-pointer" : "bg-white border-gray-900 text-gray-900 hover:bg-gray-50 cursor-pointer"}`,
											children: outOfStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Out of Stock" }) : justAdded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Added · View Cart" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add to cart" })] })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: outOfStock,
											onClick: handleBuy,
											className: `py-3 px-4 min-h-[46px] inline-flex items-center justify-center gap-2 text-sm font-bold rounded-md transition-colors ${outOfStock ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "text-white bg-[#9f2089] hover:bg-[#821970] cursor-pointer"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronsRight, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: outOfStock ? "Unavailable" : "Buy now" })]
										})]
									}),
									justAdded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#038D63]",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
											"Added ",
											quantity,
											" × size ",
											selectedSize,
											" to your cart."
										] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: onOpenBag,
											className: "underline font-bold cursor-pointer shrink-0",
											children: "Open Cart"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-2 pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-gray-500",
											children: [
												"Sold by",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-gray-700",
													children: "KAJU COLLECTION"
												}),
												" ",
												"· Ships from India · 7-day return policy"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: handleShare,
											className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#f2c6ea] bg-[#fdf2fa] hover:bg-[#fae3f4] text-[#9f2089] text-xs font-bold cursor-pointer transition-colors",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Share Dress" })]
										})]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-5 space-y-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-bold text-gray-900",
									children: "Highlights"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-y-2 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-500",
											children: "Country of Origin"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-gray-800",
											children: "India"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-500",
											children: "Category"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-gray-800",
											children: product.category
										}),
										product.fabric && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-500",
											children: "Fabric"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-gray-800",
											children: product.fabric
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-500",
											children: "Sizes Available"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-gray-800",
											children: availableSizes.join(", ")
										})
									]
								})]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-6 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base sm:text-lg font-bold text-gray-900",
								children: "About this item"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-gray-700 leading-relaxed",
								children: aboutBullets.map((point, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: point }, idx))
							}),
							product.description?.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-3 border-t border-gray-100 space-y-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-xs sm:text-sm font-bold text-gray-900",
									children: "Description & Styling Notes"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs sm:text-sm text-gray-700 leading-relaxed whitespace-pre-line",
									children: product.description
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-6 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base sm:text-lg font-bold text-gray-900",
							children: "Specifications"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "divide-y divide-gray-200 text-xs sm:text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-500",
										children: "Country of Origin"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-gray-900 sm:col-span-2",
										children: "India"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-500",
										children: "Fabric & Material"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-gray-900 sm:col-span-2",
										children: product.fabric || "Boutique Comfort Blend"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-500",
										children: "Collection Category"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-gray-900 sm:col-span-2",
										children: product.category
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-500",
										children: "Sizes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-gray-900 sm:col-span-2",
										children: availableSizes.join(", ")
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2.5 grid grid-cols-2 sm:grid-cols-3 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-gray-500",
										children: "Payment Support"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-gray-900 sm:col-span-2",
										children: "Cash on Delivery & UPI"
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-6 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base sm:text-lg font-bold text-gray-900",
							children: "Delivery & returns"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 md:grid-cols-3 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border border-gray-200 rounded-lg p-3.5 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "inline-flex items-center gap-1.5 text-xs font-bold text-gray-900",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Truck, {
											className: "w-4 h-4 text-[#9f2089]",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Free delivery, 4–6 Days" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-600 leading-relaxed",
										children: "Dispatched within 24 hours of confirmation with live order tracking updates."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border border-gray-200 rounded-lg p-3.5 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "inline-flex items-center gap-1.5 text-xs font-bold text-gray-900",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
											className: "w-4 h-4 text-[#9f2089]",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "7-day returns & size exchange" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-600 leading-relaxed",
										children: "Request an easy return or size replacement directly through customer support."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "border border-amber-200 bg-amber-50/40 rounded-lg p-3.5 space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "inline-flex items-center gap-1.5 text-xs font-bold text-gray-900",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
											className: "w-4 h-4 text-[#038D63]",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Quality checked before dispatch" })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-600 leading-relaxed",
										children: "Check our size guide before ordering. Keep original tags intact for returns."
									})]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "bg-white border-y sm:border border-gray-200 sm:rounded-xl p-4 sm:p-6 space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base sm:text-lg font-bold text-gray-900",
							children: "Ratings & reviews"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-12 gap-5 items-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sm:col-span-3 text-center sm:text-left space-y-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-3xl sm:text-4xl font-extrabold text-gray-900 tabular-nums",
										children: reviewCount > 0 ? safeRating.toFixed(1) : "0.0"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex items-center justify-center sm:justify-start gap-0.5 text-amber-500",
										children: Array.from({ length: 5 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
											className: `w-4 h-4 ${reviewCount > 0 && i < Math.round(safeRating) ? "fill-amber-500 text-amber-500" : "text-gray-300"}`,
											"aria-hidden": "true"
										}, i))
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-gray-500 tabular-nums",
										children: reviewCount === 0 ? "No ratings yet" : `${reviewCount} ${reviewCount === 1 ? "rating" : "ratings"}`
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sm:col-span-9 space-y-1.5 max-w-xl",
								children: ratingBars.map((bar) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5 text-xs tabular-nums",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "w-7 text-gray-700 font-semibold shrink-0",
											children: [bar.stars, " ★"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex-1 h-2 bg-gray-100 rounded-full overflow-hidden",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-full bg-[#038D63] rounded-full",
												style: { width: `${bar.pct}%` }
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-10 text-right text-gray-500 shrink-0",
											children: bar.count
										})
									]
								}, bar.stars))
							})]
						})]
					}),
					similarProducts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-label": "Similar products",
						className: "bg-white border-y sm:border border-gray-200 sm:rounded-xl p-3 sm:p-6 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base sm:text-lg font-bold text-gray-900",
								children: "Similar products"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-gray-500",
								children: "In this same category"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onNavigateHome(product.category),
								className: "px-3 py-1.5 text-xs font-semibold text-gray-800 bg-white border border-gray-300 hover:bg-gray-50 rounded-md cursor-pointer",
								children: "View all"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4",
							children: similarProducts.slice(0, 10).map(renderShowcaseCard)
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 px-3 py-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.08)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: outOfStock,
						onClick: justAdded ? onOpenBag : handleAdd,
						className: `py-2.5 px-3 min-h-[44px] inline-flex items-center justify-center gap-1.5 text-sm font-bold rounded-md border transition-colors ${outOfStock ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed" : justAdded ? "bg-[#038D63] border-[#038D63] text-white cursor-pointer" : "bg-white border-[#9f2089] text-[#9f2089] active:bg-[#fdf2fa] cursor-pointer"}`,
						children: outOfStock ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Out of Stock" }) : justAdded ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "View Cart" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add to Cart" })] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: outOfStock,
						onClick: handleBuy,
						className: `py-2.5 px-3 min-h-[44px] inline-flex items-center justify-center gap-1.5 text-sm font-bold rounded-md transition-colors ${outOfStock ? "bg-gray-200 text-gray-500 cursor-not-allowed" : "bg-[#9f2089] active:bg-[#821970] text-white cursor-pointer"}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronsRight, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: outOfStock ? "Unavailable" : "Buy Now" })]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareSheetModal, {
				payload: sharePayload,
				onClose: () => setSharePayload(null)
			})
		]
	});
}
export { ProductDetailPage };
