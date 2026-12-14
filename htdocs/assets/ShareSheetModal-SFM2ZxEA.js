import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { B as Copy, J as Check, L as FileText, P as Image, T as MessageCircle, _ as Share2, f as Star, n as X, nt as require_react, v as Send } from "./vendor-icons-BeS8vq9l.js";
import { r as createShareImageFile, v as ResilientImage } from "./index-BYHY8TMM.js";
import { t as require_jsx_runtime } from "./vendor-react-reGBmzPS.js";
// src/components/ShareSheetModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function ShareSheetModal({ payload, onClose }) {
	const [copiedMode, setCopiedMode] = (0, import_react.useState)(null);
	const [nativeBusy, setNativeBusy] = (0, import_react.useState)(false);
	const [nativeFeedback, setNativeFeedback] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!payload) return;
		setCopiedMode(null);
		setNativeBusy(false);
		setNativeFeedback(null);
		const handleKeyDown = (e) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [payload, onClose]);
	if (!payload) return null;
	const canUseWebShare = typeof navigator !== "undefined" && typeof navigator.share === "function";
	const handleCopy = async (text, mode) => {
		try {
			await navigator.clipboard.writeText(text);
			setCopiedMode(mode);
			window.setTimeout(() => setCopiedMode(null), 2200);
		} catch {}
	};
	const handleNativeShare = async () => {
		if (!canUseWebShare || nativeBusy) return;
		setNativeBusy(true);
		setNativeFeedback(null);
		try {
			const imageFile = await createShareImageFile(payload.imageUrl, payload.title);
			if (imageFile && typeof navigator.canShare === "function" && navigator.canShare({ files: [imageFile] })) {
				await navigator.share({
					files: [imageFile],
					title: payload.title,
					text: payload.richMessage,
					url: payload.url
				});
				onClose();
				return;
			}
			await navigator.share({
				title: payload.title,
				text: payload.richMessage,
				url: payload.url
			});
			onClose();
		} catch (err) {
			if (err instanceof Error && err.name === "AbortError") return;
			setNativeFeedback("Native share was blocked by this browser. Use WhatsApp or Copy Details below.");
		} finally {
			setNativeBusy(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "share-modal-title",
		className: "fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-[2px]",
		onClick: onClose,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-gray-200 overflow-hidden max-h-[92dvh] flex flex-col",
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between px-5 py-4 border-b border-gray-100",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-8 h-8 rounded-full bg-[#fdf2fa] text-[#9f2089] flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, { className: "w-4 h-4" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "share-modal-title",
						className: "text-base font-bold text-gray-900 leading-tight",
						children: payload.kind === "product" ? "Share Dress Card" : "Share KAJU COLLECTION"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-gray-500",
						children: "Includes photo, price, rating, description & direct link"
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close share dialog",
					className: "w-8 h-8 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 flex items-center justify-center cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 space-y-4 overflow-y-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-gray-200 bg-[#FAF8FA] p-3.5 flex gap-3.5 items-start",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-20 h-24 rounded-lg overflow-hidden bg-white border border-gray-200 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResilientImage, {
								src: payload.imageUrl,
								alt: payload.title,
								fallbackLabel: payload.title,
								className: "w-full h-full object-cover object-top"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1 space-y-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] font-bold uppercase tracking-wider text-[#9f2089]",
									children: ["KAJU COLLECTION · ", payload.subtitle]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-sm font-bold text-gray-900 line-clamp-2 leading-snug",
									children: payload.title
								}),
								payload.priceText && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-baseline gap-1.5 tabular-nums",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-extrabold text-gray-900",
											children: payload.priceText
										}),
										payload.originalPriceText && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs text-gray-400 line-through",
											children: payload.originalPriceText
										}),
										typeof payload.discountPercent === "number" && payload.discountPercent > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-[11px] font-bold text-[#038D63]",
											children: [payload.discountPercent, "% OFF"]
										})
									]
								}),
								typeof payload.rating === "number" && typeof payload.reviewCount === "number" && payload.reviewCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#038D63] text-white text-[11px] font-bold tabular-nums",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: payload.rating.toFixed(1) }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "w-3 h-3 fill-white text-white" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-medium opacity-90",
											children: [
												"(",
												payload.reviewCount,
												")"
											]
										})
									]
								}),
								payload.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-600 line-clamp-2 leading-relaxed",
									children: payload.description
								})
							]
						})]
					}),
					canUseWebShare && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleNativeShare,
						disabled: nativeBusy,
						className: "w-full py-3 px-4 rounded-xl bg-[#9f2089] hover:bg-[#841871] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: nativeBusy ? "Preparing photo & details..." : "Share Photo, Rating & Details" })]
					}),
					nativeFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2",
						children: nativeFeedback
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2",
						children: "Share Directly On"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: payload.whatsappHref,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "WhatsApp" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: payload.facebookHref,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold transition-colors",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Facebook" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: payload.twitterHref,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-gray-200 bg-gray-100 hover:bg-gray-200 text-gray-900 text-xs font-bold transition-colors",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "X / Twitter" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: payload.telegramHref,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold transition-colors",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Telegram" })]
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleCopy(payload.richMessage, "caption"),
							className: "py-2.5 px-3.5 rounded-lg border border-[#9f2089] text-[#9f2089] hover:bg-[#fdf2fa] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors",
							children: copiedMode === "caption" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 text-[#038D63]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[#038D63]",
								children: "Full Details Copied"
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy Full Details + Link" })] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => handleCopy(payload.url, "link"),
							className: "py-2.5 px-3.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors",
							children: copiedMode === "link" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "w-4 h-4 text-[#038D63]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[#038D63]",
								children: "Link Copied"
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "w-4 h-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Copy Link Only" })] })
						})]
					})
				]
			})]
		})
	});
}
export { ShareSheetModal };
