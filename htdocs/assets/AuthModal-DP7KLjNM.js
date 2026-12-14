import { n as __toESM } from "./rolldown-runtime-C78Zp_UF.js";
import { C as Package, J as Check, K as ChevronRight, S as Pencil, U as CircleCheck, h as ShieldCheck, k as LogOut, n as X, nt as require_react, tt as ArrowLeft } from "./vendor-icons-BeS8vq9l.js";
import { C as sendEmailVerification, D as signInWithRedirect, E as signInWithPopup, O as signOut, T as signInWithEmailAndPassword, k as updateProfile, v as GoogleAuthProvider, w as sendPasswordResetEmail, y as createUserWithEmailAndPassword } from "./vendor-firebase-wVcr13_P.js";
import { H as validateStrongPassword, M as getUserInitials, N as getUserPhotoUrl, V as sanitizePlainText, d as auth, g as isAdminUser, h as isAdminEmail, j as getUserDisplayName } from "./index-BYHY8TMM.js";
import { OrderHistoryList } from "./OrderHistoryList-A5MoZwio.js";
import { t as require_jsx_runtime } from "./vendor-react-reGBmzPS.js";
// src/components/AuthModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function AuthModal({ isOpen, onClose, user, initialTab = "auth", initialMode = "login", closeOnAuthSuccess = false, onOpenAdminPanel, onOpenOrderHistory, onSignOut, onProfileUpdated }) {
	const [activeTab, setActiveTab] = (0, import_react.useState)(initialTab);
	const [mode, setMode] = (0, import_react.useState)(initialMode);
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [googleLoading, setGoogleLoading] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const [showEmailFallbackAction, setShowEmailFallbackAction] = (0, import_react.useState)(false);
	const [resetMessage, setResetMessage] = (0, import_react.useState)(null);
	const [isEditingName, setIsEditingName] = (0, import_react.useState)(false);
	const [nameInput, setNameInput] = (0, import_react.useState)("");
	const [nameSaving, setNameSaving] = (0, import_react.useState)(false);
	const [nameError, setNameError] = (0, import_react.useState)(null);
	const [nameOverride, setNameOverride] = (0, import_react.useState)(null);
	const [dpFailed, setDpFailed] = (0, import_react.useState)(false);
	const [profileNotice, setProfileNotice] = (0, import_react.useState)(null);
	const [accountNotice, setAccountNotice] = (0, import_react.useState)(null);
	const [failedAttempts, setFailedAttempts] = (0, import_react.useState)(0);
	const [lockoutUntil, setLockoutUntil] = (0, import_react.useState)(0);
	const [lockoutSeconds, setLockoutSeconds] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (lockoutUntil <= Date.now()) {
			setLockoutSeconds(0);
			return;
		}
		const updateCountdown = () => {
			const remaining = Math.ceil((lockoutUntil - Date.now()) / 1e3);
			if (remaining <= 0) {
				setLockoutSeconds(0);
				setLockoutUntil(0);
			} else setLockoutSeconds(remaining);
		};
		updateCountdown();
		const timer = window.setInterval(updateCountdown, 1e3);
		return () => window.clearInterval(timer);
	}, [lockoutUntil]);
	(0, import_react.useEffect)(() => {
		setNameOverride(null);
		setDpFailed(false);
		setIsEditingName(false);
		setNameError(null);
		setProfileNotice(null);
	}, [
		user?.uid,
		user?.photoURL,
		user?.displayName
	]);
	(0, import_react.useEffect)(() => {
		if (!isOpen) {
			setMode(initialMode);
			setError(null);
			setShowEmailFallbackAction(false);
			setResetMessage(null);
			setIsEditingName(false);
			setNameError(null);
			setProfileNotice(null);
			setAccountNotice(null);
			return;
		}
		setActiveTab(initialTab);
		setMode(initialMode);
		const handleKeyDown = (e) => {
			if (e.key === "Escape") onClose();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [
		isOpen,
		initialTab,
		initialMode,
		onClose
	]);
	if (!isOpen) return null;
	const formatAuthError = (err) => {
		const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
		const msg = err instanceof Error ? err.message : "Authentication failed.";
		if (code === "auth/invalid-credential" || code === "auth/wrong-password" || msg.includes("invalid-credential") || msg.includes("wrong-password")) return "Incorrect email or password. Please try again.";
		if (code === "auth/user-not-found" || msg.includes("user-not-found")) return "No account found for this email address.";
		if (code === "auth/invalid-email" || msg.includes("invalid-email")) return "Please enter a valid email address.";
		if (code === "auth/email-already-in-use" || msg.includes("email-already-in-use")) return "An account with this email already exists. Please sign in.";
		if (code === "auth/weak-password" || msg.includes("weak-password")) return "Password must be at least 6 characters.";
		if (code === "auth/too-many-requests" || msg.includes("too-many-requests")) return "Too many attempts. Please wait a few minutes and try again.";
		if (code === "auth/popup-closed-by-user" || msg.includes("popup-closed-by-user")) return "Google sign-in popup was closed before finishing.";
		if (code === "auth/cancelled-popup-request" || msg.includes("cancelled-popup-request")) return "Google sign-in popup was cancelled. Please try again.";
		if (code === "auth/popup-blocked" || msg.includes("popup-blocked")) return "Popup was blocked by your browser. Please allow popups for this site or sign in with Email & Password above.";
		if (code === "auth/unauthorized-domain" || msg.includes("unauthorized-domain")) return "Google Sign-In is unavailable on this website right now. Please sign in or create an account with Email & Password above.";
		if (code === "auth/operation-not-allowed" || msg.includes("operation-not-allowed")) return "Google Sign-In is not enabled yet. Please sign in or create an account with Email & Password above.";
		if (code === "auth/account-exists-with-different-credential" || msg.includes("account-exists-with-different-credential")) return "An account already exists with this email using a password. Please sign in with your email and password.";
		if (code === "auth/network-request-failed" || msg.includes("network-request-failed")) return "Network error while connecting to Google. Please check your connection and try again.";
		return msg.replace("Firebase: ", "");
	};
	const resolvedName = nameOverride || getUserDisplayName(user);
	const resolvedPhotoUrl = getUserPhotoUrl(user);
	const handleGoogleSignIn = async () => {
		setError(null);
		setShowEmailFallbackAction(false);
		setResetMessage(null);
		setAccountNotice(null);
		setGoogleLoading(true);
		const provider = new GoogleAuthProvider();
		provider.setCustomParameters({ prompt: "select_account" });
		try {
			const cred = await signInWithPopup(auth, provider);
			if (cred.user) {
				const googleProfile = cred.user.providerData.find((p) => p.providerId === "google.com");
				const importedPhoto = cred.user.photoURL || googleProfile?.photoURL;
				const importedName = cred.user.displayName || googleProfile?.displayName;
				if (importedPhoto && !cred.user.photoURL || importedName && !cred.user.displayName) await updateProfile(cred.user, {
					...importedPhoto && !cred.user.photoURL ? { photoURL: importedPhoto } : {},
					...importedName && !cred.user.displayName ? { displayName: importedName } : {}
				}).catch(() => {});
				await cred.user.reload().catch(() => {});
				onProfileUpdated?.();
			}
			setActiveTab("auth");
			if (closeOnAuthSuccess) onClose();
		} catch (err) {
			const code = err && typeof err === "object" && "code" in err ? String(err.code) : "";
			const msg = err instanceof Error ? err.message : "";
			const isTopFrame = (() => {
				try {
					return window.self === window.top;
				} catch {
					return false;
				}
			})();
			if (code === "auth/unauthorized-domain" || msg.includes("unauthorized-domain")) {
				setShowEmailFallbackAction(true);
				setError(formatAuthError(err));
			} else if (isTopFrame && (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment")) try {
				await signInWithRedirect(auth, provider);
				return;
			} catch (redirectErr) {
				setError(formatAuthError(redirectErr));
			}
			else setError(formatAuthError(err));
		} finally {
			setGoogleLoading(false);
		}
	};
	const handleSaveName = async (e) => {
		e.preventDefault();
		if (!user) return;
		const trimmed = sanitizePlainText(nameInput, 50);
		if (trimmed.length < 2) {
			setNameError("Name must be at least 2 valid characters.");
			return;
		}
		setNameError(null);
		setProfileNotice(null);
		setNameSaving(true);
		try {
			await updateProfile(user, { displayName: trimmed });
			setNameOverride(trimmed);
			setIsEditingName(false);
			setProfileNotice("Name updated.");
			onProfileUpdated?.();
		} catch (err) {
			setNameError(formatAuthError(err));
		} finally {
			setNameSaving(false);
		}
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		setShowEmailFallbackAction(false);
		setResetMessage(null);
		setAccountNotice(null);
		if (lockoutUntil > Date.now()) {
			setError(`Too many failed attempts. For your security, please wait ${Math.max(1, Math.ceil((lockoutUntil - Date.now()) / 1e3))} seconds before trying again.`);
			return;
		}
		const trimmedEmail = email.trim().toLowerCase();
		if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
			setError("Please enter a valid email address.");
			return;
		}
		if (mode !== "reset" && !password) {
			setError("Please enter both your email address and password.");
			return;
		}
		if (mode === "signup") {
			const strengthError = validateStrongPassword(password);
			if (strengthError) {
				setError(strengthError);
				return;
			}
		}
		setLoading(true);
		try {
			if (mode === "reset") {
				await sendPasswordResetEmail(auth, trimmedEmail);
				setResetMessage(`Password reset link sent to ${trimmedEmail}. Please check your inbox and spam folder.`);
			} else if (mode === "login") {
				await signInWithEmailAndPassword(auth, trimmedEmail, password);
				setFailedAttempts(0);
				setLockoutUntil(0);
				setPassword("");
				setActiveTab("auth");
				if (closeOnAuthSuccess) onClose();
			} else {
				const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
				setFailedAttempts(0);
				setLockoutUntil(0);
				if (cred.user) sendEmailVerification(cred.user).catch(() => {});
				setPassword("");
				setActiveTab("auth");
				if (closeOnAuthSuccess) onClose();
			}
		} catch (err) {
			if (mode === "login") {
				const nextAttempts = failedAttempts + 1;
				setFailedAttempts(nextAttempts);
				if (nextAttempts >= 5) {
					setLockoutUntil(Date.now() + 3e4);
					setFailedAttempts(0);
					setError("Too many failed login attempts. Account sign-in is paused for 30 seconds for security.");
					setLoading(false);
					return;
				}
			}
			setError(formatAuthError(err));
		} finally {
			setLoading(false);
		}
	};
	const switchMode = (nextMode) => {
		setMode(nextMode);
		setError(null);
		setShowEmailFallbackAction(false);
		setResetMessage(null);
		setAccountNotice(null);
	};
	const handleUseEmailFallback = () => {
		if (mode === "login") setMode("signup");
		setError(null);
		setShowEmailFallbackAction(false);
		window.requestAnimationFrame(() => {
			document.getElementById("auth-email")?.focus();
		});
	};
	const handleSignOut = async () => {
		setIsEditingName(false);
		setNameOverride(null);
		setActiveTab("auth");
		setMode("login");
		if (onSignOut) await onSignOut();
		else {
			await signOut(auth);
			onClose();
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-4",
		onClick: onClose,
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "auth-modal-title",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `w-full ${activeTab === "orders" ? "max-w-2xl" : "max-w-md"} bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col transition-all`,
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 sm:px-6 pt-5 pb-3 border-b border-gray-200 flex items-start justify-between gap-4 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "auth-modal-title",
					className: "text-xl sm:text-2xl font-bold text-gray-900",
					children: activeTab === "orders" ? "My Order History" : user ? "My Account" : mode === "login" ? "Sign In" : mode === "signup" ? "Create Account" : "Reset Password"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs sm:text-sm text-gray-500 mt-0.5",
					children: activeTab === "orders" ? user ? "View your lifetime order history and delivery status." : "View your saved orders or sign in to your account." : user ? `Signed in as ${user.email}` : mode === "reset" ? "Enter your email address to receive a password reset link." : "Sign in to access My Account and My Order History."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close account dialog",
					className: "p-2 -mr-2 -mt-1 text-gray-500 hover:text-gray-800 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-5 sm:p-6 overflow-y-auto flex-1",
				children: user && activeTab === "orders" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setActiveTab("auth"),
						className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
							className: "w-3.5 h-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to My Account" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrderHistoryList, {
						user,
						compact: true,
						onRequestLogin: () => {
							setActiveTab("auth");
							setMode("login");
						},
						onStartShopping: onClose
					})]
				}) : user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-[#F8F8FA] border border-gray-200 rounded-xl p-4 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3.5",
							children: [resolvedPhotoUrl && !dpFailed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: resolvedPhotoUrl,
								alt: `${resolvedName} profile photo`,
								referrerPolicy: "no-referrer",
								onError: () => setDpFailed(true),
								className: "w-14 h-14 rounded-full object-cover border-2 border-[#f2c6ea] shrink-0 bg-white"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-14 h-14 rounded-full bg-[#fdf2fa] border-2 border-[#f2c6ea] flex items-center justify-center text-[#9f2089] text-lg font-extrabold shrink-0",
								children: getUserInitials(resolvedName)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [!isEditingName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-base font-bold text-gray-900 truncate",
										children: resolvedName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => {
											setNameInput(resolvedName);
											setNameError(null);
											setProfileNotice(null);
											setIsEditingName(true);
										},
										"aria-label": "Edit display name",
										className: "inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-[#9f2089] bg-[#fdf2fa] hover:bg-[#f9e1f4] border border-[#f2c6ea] rounded-md shrink-0 cursor-pointer transition-colors",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
											className: "w-3 h-3",
											"aria-hidden": "true"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Edit" })]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleSaveName,
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1.5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "text",
												value: nameInput,
												onChange: (e) => setNameInput(e.target.value),
												maxLength: 50,
												autoFocus: true,
												"aria-label": "Display name",
												placeholder: "Enter your name",
												className: "flex-1 min-w-0 px-2.5 py-1.5 text-sm bg-white border border-[#9f2089] rounded-md text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#9f2089]"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "submit",
												disabled: nameSaving,
												className: "inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md cursor-pointer shrink-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
													className: "w-3.5 h-3.5",
													"aria-hidden": "true"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: nameSaving ? "Saving" : "Save" })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: nameSaving,
												onClick: () => {
													setIsEditingName(false);
													setNameError(null);
												},
												className: "px-2 py-1.5 text-xs font-semibold text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 rounded-md cursor-pointer shrink-0",
												children: "Cancel"
											})
										]
									}), nameError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-medium text-red-600",
										children: nameError
									})]
								}), user.email && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-gray-500 truncate mt-0.5",
									children: user.email
								})]
							})]
						}), profileNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "text-xs font-medium text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2",
							children: profileNotice
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-gray-200 rounded-xl divide-y divide-gray-200 overflow-hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									if (onOpenOrderHistory) {
										onClose();
										onOpenOrderHistory();
									} else setActiveTab("orders");
								},
								className: "w-full px-4 py-3.5 min-h-[48px] flex items-center justify-between gap-3 text-left hover:bg-gray-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9f2089]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, {
										className: "w-5 h-5 text-[#9f2089] shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-sm font-semibold text-gray-900",
										children: "My Order History"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-xs text-gray-500",
										children: "View your lifetime order history and delivery status"
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
									className: "w-4 h-4 text-gray-400 shrink-0",
									"aria-hidden": "true"
								})]
							}),
							isAdminEmail(user) && onOpenAdminPanel && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									onClose();
									onOpenAdminPanel();
								},
								className: "w-full px-4 py-3.5 min-h-[48px] flex items-center justify-between gap-3 text-left hover:bg-gray-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9f2089]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
										className: "w-5 h-5 text-[#9f2089] shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-sm font-semibold text-gray-900",
										children: "Admin Panel"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-xs text-gray-500",
										children: isAdminUser(user) ? "Manage dresses, banners & orders" : "Verify admin email to manage store"
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
									className: "w-4 h-4 text-gray-400 shrink-0",
									"aria-hidden": "true"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleSignOut,
								className: "w-full px-4 py-3.5 min-h-[48px] flex items-center justify-between gap-3 text-left hover:bg-gray-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9f2089]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "flex items-center gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
										className: "w-5 h-5 text-gray-700 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-sm font-semibold text-gray-900",
										children: "Logout"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-xs text-gray-500",
										children: "Sign out of your account"
									})] })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
									className: "w-4 h-4 text-gray-400 shrink-0",
									"aria-hidden": "true"
								})]
							})
						]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					accountNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "status",
						className: "mb-4 flex items-start gap-2 text-xs font-medium text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: accountNotice })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSubmit,
						className: "space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "auth-email",
								className: "block text-xs font-semibold text-gray-700 mb-1.5",
								children: "Email Address"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "auth-email",
								type: "email",
								autoComplete: "email",
								required: true,
								value: email,
								onChange: (e) => setEmail(e.target.value),
								placeholder: "name@example.com",
								className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-[#9f2089] focus:ring-1 focus:ring-[#9f2089]"
							})] }),
							mode !== "reset" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 mb-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "auth-password",
										className: "block text-xs font-semibold text-gray-700",
										children: "Password"
									}), mode === "login" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => switchMode("reset"),
										className: "text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer",
										children: "Forgot password?"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "auth-password",
									type: "password",
									autoComplete: mode === "login" ? "current-password" : "new-password",
									required: true,
									minLength: mode === "signup" ? 8 : 6,
									maxLength: 128,
									value: password,
									onChange: (e) => setPassword(e.target.value),
									placeholder: mode === "signup" ? "Min 8 chars (A-Z, a-z, 0-9)" : "Enter your password",
									className: "w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-[#9f2089] focus:ring-1 focus:ring-[#9f2089]"
								}),
								mode === "signup" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-gray-500 mt-1",
									children: "Use at least 8 characters with uppercase, lowercase, and a number."
								})
							] }),
							error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								role: "alert",
								className: "text-xs text-red-800 bg-red-50 border border-red-200 rounded-md px-3 py-2.5 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium leading-relaxed",
									children: error
								}), showEmailFallbackAction && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "pt-1 border-t border-red-200/80",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: handleUseEmailFallback,
										className: "inline-flex items-center px-2.5 py-1 text-[11px] font-bold text-[#9f2089] bg-white border border-[#e7b5df] hover:bg-[#fdf2fa] rounded transition-colors cursor-pointer",
										children: mode === "login" ? "Create Account with Email" : "Enter Email & Password above"
									})
								})]
							}),
							resetMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								role: "status",
								className: "flex items-start gap-2 text-xs font-medium text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: resetMessage })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: loading || googleLoading || lockoutSeconds > 0,
								className: "w-full py-2.5 px-4 min-h-[44px] text-sm font-semibold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] focus-visible:ring-offset-2",
								children: lockoutSeconds > 0 ? `Wait ${lockoutSeconds}s...` : loading ? "Please wait..." : mode === "login" ? "Sign In" : mode === "signup" ? "Create Account" : "Send Reset Link"
							})
						]
					}),
					mode !== "reset" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 space-y-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-center justify-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-full border-t border-gray-200" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "px-2.5 bg-white text-[11px] font-medium text-gray-400 whitespace-nowrap",
									children: mode === "signup" ? "or sign up with Google" : "or continue with Gmail"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-full border-t border-gray-200" })
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: loading || googleLoading,
							onClick: handleGoogleSignIn,
							className: "w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2.5 text-sm font-semibold text-gray-800 bg-white hover:bg-gray-50 border border-gray-300 disabled:opacity-60 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
								className: "w-4 h-4 shrink-0",
								viewBox: "0 0 24 24",
								"aria-hidden": "true",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#EA4335",
										d: "M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#4285F4",
										d: "M21.4 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.4-1.2 2.5-2.4 3.2l3.7 2.9c2.2-2 2.7-5 2.7-8.4z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#FBBC05",
										d: "M6.1 14c-.2-.6-.4-1.3-.4-2s.1-1.4.4-2L2.4 7.1C1.6 8.6 1.2 10.2 1.2 12s.4 3.4 1.2 4.9L6.1 14z"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
										fill: "#34A853",
										d: "M12 21.8c2.7 0 5-.9 6.7-2.4l-3.7-2.9c-.9.6-2 .9-3 .9-2.3 0-4.3-1.6-5-3.7l-3.7 2.9c1.7 3.2 5 5.2 8.7 5.2z"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: googleLoading ? "Connecting Google..." : mode === "signup" ? "Sign up with Google" : "Continue with Google" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5 pt-4 border-t border-gray-200 text-center",
						children: mode === "reset" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => switchMode("login"),
							className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Back to Sign In" })]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => switchMode(mode === "login" ? "signup" : "login"),
							className: "text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer",
							children: mode === "login" ? "New to KAJU COLLECTION? Create an account" : "Already have an account? Sign in"
						})
					})
				] })
			})]
		})
	});
}
export { AuthModal };
