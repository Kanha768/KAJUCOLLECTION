import { FormEvent, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  LogOut,
  Package,
  Pencil,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { auth, isAdminUser } from '../firebase';
import {
  getUserDisplayName,
  getUserInitials,
  getUserPhotoUrl,
  sanitizePlainText,
  validateStrongPassword,
} from '../utils/format';
import { OrderHistoryList } from './OrderHistoryList';

type AuthTab = 'auth' | 'orders';
type AuthFormMode = 'login' | 'signup' | 'reset';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  initialTab?: AuthTab;
  initialMode?: AuthFormMode;
  closeOnAuthSuccess?: boolean;
  onOpenAdminPanel?: () => void;
  onOpenOrderHistory?: () => void;
  onSignOut?: () => Promise<void> | void;
  onProfileUpdated?: () => void;
}

export function AuthModal({
  isOpen,
  onClose,
  user,
  initialTab = 'auth',
  initialMode = 'login',
  closeOnAuthSuccess = false,
  onOpenAdminPanel,
  onOpenOrderHistory,
  onSignOut,
  onProfileUpdated,
}: AuthModalProps) {
  const [activeTab, setActiveTab] = useState<AuthTab>(initialTab);
  const [mode, setMode] = useState<AuthFormMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [nameSaving, setNameSaving] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameOverride, setNameOverride] = useState<string | null>(null);
  const [dpFailed, setDpFailed] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [requiresReauth, setRequiresReauth] = useState(false);
  const [reauthPassword, setReauthPassword] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [accountNotice, setAccountNotice] = useState<string | null>(null);

  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntil, setLockoutUntil] = useState<number>(0);
  const [lockoutSeconds, setLockoutSeconds] = useState<number>(0);

  useEffect(() => {
    if (lockoutUntil <= Date.now()) {
      setLockoutSeconds(0);
      return;
    }
    const updateCountdown = () => {
      const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockoutSeconds(0);
        setLockoutUntil(0);
      } else {
        setLockoutSeconds(remaining);
      }
    };
    updateCountdown();
    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutUntil]);

  useEffect(() => {
    setNameOverride(null);
    setDpFailed(false);
    setIsEditingName(false);
    setNameError(null);
    setProfileNotice(null);
  }, [user?.uid, user?.photoURL, user?.displayName]);

  useEffect(() => {
    if (!isOpen) {
      setMode(initialMode);
      setError(null);
      setResetMessage(null);
      setIsEditingName(false);
      setNameError(null);
      setProfileNotice(null);
      setShowDeleteConfirm(false);
      setRequiresReauth(false);
      setReauthPassword('');
      setDeleteError(null);
      setAccountNotice(null);
      return;
    }
    setActiveTab(initialTab);
    setMode(initialMode);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, initialTab, initialMode, onClose]);

  if (!isOpen) return null;

  const formatAuthError = (err: unknown): string => {
    const code =
      err && typeof err === 'object' && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';
    const msg = err instanceof Error ? err.message : 'Authentication failed.';

    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      msg.includes('invalid-credential') ||
      msg.includes('wrong-password')
    ) {
      return 'Incorrect email or password. Please try again.';
    }
    if (code === 'auth/user-not-found' || msg.includes('user-not-found')) {
      return 'No account found for this email address.';
    }
    if (code === 'auth/invalid-email' || msg.includes('invalid-email')) {
      return 'Please enter a valid email address.';
    }
    if (
      code === 'auth/email-already-in-use' ||
      msg.includes('email-already-in-use')
    ) {
      return 'An account with this email already exists. Please sign in.';
    }
    if (code === 'auth/weak-password' || msg.includes('weak-password')) {
      return 'Password must be at least 6 characters.';
    }
    if (code === 'auth/too-many-requests' || msg.includes('too-many-requests')) {
      return 'Too many attempts. Please wait a few minutes and try again.';
    }
    if (
      code === 'auth/popup-closed-by-user' ||
      msg.includes('popup-closed-by-user')
    ) {
      return 'Google sign-in popup was closed before finishing.';
    }
    if (
      code === 'auth/cancelled-popup-request' ||
      msg.includes('cancelled-popup-request')
    ) {
      return 'Google sign-in popup was cancelled. Please try again.';
    }
    if (code === 'auth/popup-blocked' || msg.includes('popup-blocked')) {
      return 'Popup was blocked by your browser. Please allow popups for this site or sign up with Email & Password below.';
    }
    if (
      code === 'auth/unauthorized-domain' ||
      msg.includes('unauthorized-domain')
    ) {
      return `Google Sign-In is not yet authorized for "${window.location.hostname}". Add it in Firebase Console → Authentication → Authorized domains, or sign up with Email & Password below.`;
    }
    if (
      code === 'auth/operation-not-allowed' ||
      msg.includes('operation-not-allowed')
    ) {
      return 'Google Sign-In is not enabled in Firebase Authentication. Please sign up with Email & Password below.';
    }
    if (
      code === 'auth/account-exists-with-different-credential' ||
      msg.includes('account-exists-with-different-credential')
    ) {
      return 'An account already exists with this email using a password. Please sign in with your email and password.';
    }
    if (
      code === 'auth/network-request-failed' ||
      msg.includes('network-request-failed')
    ) {
      return 'Network error while connecting to Google. Please check your connection and try again.';
    }
    return msg.replace('Firebase: ', '');
  };

  const resolvedName = nameOverride || getUserDisplayName(user);
  const resolvedPhotoUrl = getUserPhotoUrl(user);

  const handleGoogleSignIn = async () => {
    setError(null);
    setResetMessage(null);
    setAccountNotice(null);
    setGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const cred = await signInWithPopup(auth, provider);
      if (cred.user) {
        const googleProfile = cred.user.providerData.find(
          (p) => p.providerId === 'google.com'
        );
        const importedPhoto = cred.user.photoURL || googleProfile?.photoURL;
        const importedName =
          cred.user.displayName || googleProfile?.displayName;
        if (
          (importedPhoto && !cred.user.photoURL) ||
          (importedName && !cred.user.displayName)
        ) {
          await updateProfile(cred.user, {
            ...(importedPhoto && !cred.user.photoURL
              ? { photoURL: importedPhoto }
              : {}),
            ...(importedName && !cred.user.displayName
              ? { displayName: importedName }
              : {}),
          }).catch(() => {});
        }
        await cred.user.reload().catch(() => {});
        onProfileUpdated?.();
      }
      setActiveTab('auth');
      if (closeOnAuthSuccess) {
        onClose();
      }
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      const isTopFrame = (() => {
        try {
          return window.self === window.top;
        } catch {
          return false;
        }
      })();
      if (
        isTopFrame &&
        (code === 'auth/popup-blocked' ||
          code === 'auth/operation-not-supported-in-this-environment')
      ) {
        try {
          await signInWithRedirect(auth, provider);
          return;
        } catch (redirectErr) {
          setError(formatAuthError(redirectErr));
        }
      } else {
        setError(formatAuthError(err));
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmed = sanitizePlainText(nameInput, 50);
    if (trimmed.length < 2) {
      setNameError('Name must be at least 2 valid characters.');
      return;
    }
    setNameError(null);
    setProfileNotice(null);
    setNameSaving(true);
    try {
      await updateProfile(user, { displayName: trimmed });
      setNameOverride(trimmed);
      setIsEditingName(false);
      setProfileNotice('Name updated.');
      onProfileUpdated?.();
    } catch (err: unknown) {
      setNameError(formatAuthError(err));
    } finally {
      setNameSaving(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetMessage(null);
    setAccountNotice(null);

    if (lockoutUntil > Date.now()) {
      setError(
        `Too many failed attempts. For your security, please wait ${Math.max(1, Math.ceil((lockoutUntil - Date.now()) / 1000))} seconds before trying again.`
      );
      return;
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode !== 'reset' && !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    if (mode === 'signup') {
      const strengthError = validateStrongPassword(password);
      if (strengthError) {
        setError(strengthError);
        return;
      }
    }

    setLoading(true);
    try {
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, trimmedEmail);
        setResetMessage(
          `Password reset link sent to ${trimmedEmail}. Please check your inbox and spam folder.`
        );
      } else if (mode === 'login') {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
        setFailedAttempts(0);
        setLockoutUntil(0);
        setPassword('');
        setActiveTab('auth');
        if (closeOnAuthSuccess) {
          onClose();
        }
      } else {
        const cred = await createUserWithEmailAndPassword(
          auth,
          trimmedEmail,
          password
        );
        setFailedAttempts(0);
        setLockoutUntil(0);
        if (cred.user) {
          sendEmailVerification(cred.user).catch(() => {});
        }
        setPassword('');
        setActiveTab('auth');
        if (closeOnAuthSuccess) {
          onClose();
        }
      }
    } catch (err: unknown) {
      if (mode === 'login') {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        if (nextAttempts >= 5) {
          setLockoutUntil(Date.now() + 30000);
          setFailedAttempts(0);
          setError(
            'Too many failed login attempts. Account sign-in is paused for 30 seconds for security.'
          );
          setLoading(false);
          return;
        }
      }
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (nextMode: AuthFormMode) => {
    setMode(nextMode);
    setError(null);
    setResetMessage(null);
    setAccountNotice(null);
  };

  const handleSignOut = async () => {
    setShowDeleteConfirm(false);
    setRequiresReauth(false);
    setReauthPassword('');
    setDeleteError(null);
    setIsEditingName(false);
    setNameOverride(null);
    setActiveTab('auth');
    setMode('login');
    if (onSignOut) {
      await onSignOut();
    } else {
      await signOut(auth);
      onClose();
    }
  };

  const handleDeleteAccount = async () => {
    if (!user || isAdminUser(user)) return;
    setDeleteError(null);
    setDeleteLoading(true);

    try {
      if (requiresReauth) {
        if (!user.email) {
          setDeleteError('Please sign out and sign in again to delete your account.');
          setDeleteLoading(false);
          return;
        }
        if (!reauthPassword) {
          setDeleteError('Please enter your password to confirm deletion.');
          setDeleteLoading(false);
          return;
        }
        const credential = EmailAuthProvider.credential(
          user.email,
          reauthPassword
        );
        await reauthenticateWithCredential(user, credential);
      }

      const deletedUid = user.uid;
      await deleteUser(user);

      try {
        window.localStorage.removeItem('kaju_collection_local_orders_v1');
        window.localStorage.removeItem(`kaju_seen_order_updates_${deletedUid}`);
        window.dispatchEvent(new Event('kaju-orders-updated'));
      } catch {
        // Ignore storage cleanup errors
      }

      setShowDeleteConfirm(false);
      setRequiresReauth(false);
      setReauthPassword('');
      setActiveTab('auth');
      setMode('login');
      setAccountNotice('Your account has been permanently deleted.');
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/requires-recent-login') {
        setRequiresReauth(true);
        setDeleteError(
          'For security, please enter your password below to confirm deleting your account.'
        );
      } else {
        setDeleteError(formatAuthError(err));
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className={`w-full ${
          activeTab === 'orders' ? 'max-w-2xl' : 'max-w-md'
        } bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col transition-all`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-5 sm:px-6 pt-5 pb-3 border-b border-gray-200 flex items-start justify-between gap-4 shrink-0">
          <div>
            <h2
              id="auth-modal-title"
              className="text-xl sm:text-2xl font-bold text-gray-900"
            >
              {activeTab === 'orders'
                ? 'My Order History'
                : user
                  ? 'My Account'
                  : mode === 'login'
                    ? 'Sign In'
                    : mode === 'signup'
                      ? 'Create Account'
                      : 'Reset Password'}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              {activeTab === 'orders'
                ? user
                  ? 'View your lifetime order history and delivery status.'
                  : 'View your saved orders or sign in to your account.'
                : user
                  ? `Signed in as ${user.email}`
                  : mode === 'reset'
                    ? 'Enter your email address to receive a password reset link.'
                    : 'Sign in to access My Account and My Order History.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account dialog"
            className="p-2 -mr-2 -mt-1 text-gray-500 hover:text-gray-800 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {user && activeTab === 'orders' ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => setActiveTab('auth')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to My Account</span>
              </button>
              <OrderHistoryList
                user={user}
                compact
                onRequestLogin={() => {
                  setActiveTab('auth');
                  setMode('login');
                }}
                onStartShopping={onClose}
              />
            </div>
          ) : user ? (
            <div className="space-y-4">
              {/* User Identity Header (Gmail DP + Gmail Name + Edit Name) */}
              <div className="bg-[#F8F8FA] border border-gray-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3.5">
                  {resolvedPhotoUrl && !dpFailed ? (
                    <img
                      src={resolvedPhotoUrl}
                      alt={`${resolvedName} profile photo`}
                      referrerPolicy="no-referrer"
                      onError={() => setDpFailed(true)}
                      className="w-14 h-14 rounded-full object-cover border-2 border-[#f2c6ea] shrink-0 bg-white"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-[#fdf2fa] border-2 border-[#f2c6ea] flex items-center justify-center text-[#9f2089] text-lg font-extrabold shrink-0">
                      {getUserInitials(resolvedName)}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    {!isEditingName ? (
                      <div className="flex items-center gap-2">
                        <p className="text-base font-bold text-gray-900 truncate">
                          {resolvedName}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setNameInput(resolvedName);
                            setNameError(null);
                            setProfileNotice(null);
                            setIsEditingName(true);
                          }}
                          aria-label="Edit display name"
                          className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-[#9f2089] bg-[#fdf2fa] hover:bg-[#f9e1f4] border border-[#f2c6ea] rounded-md shrink-0 cursor-pointer transition-colors"
                        >
                          <Pencil className="w-3 h-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSaveName} className="space-y-2">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            maxLength={50}
                            autoFocus
                            aria-label="Display name"
                            placeholder="Enter your name"
                            className="flex-1 min-w-0 px-2.5 py-1.5 text-sm bg-white border border-[#9f2089] rounded-md text-gray-900 focus:outline-none focus:ring-1 focus:ring-[#9f2089]"
                          />
                          <button
                            type="submit"
                            disabled={nameSaving}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md cursor-pointer shrink-0"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{nameSaving ? 'Saving' : 'Save'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={nameSaving}
                            onClick={() => {
                              setIsEditingName(false);
                              setNameError(null);
                            }}
                            className="px-2 py-1.5 text-xs font-semibold text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 rounded-md cursor-pointer shrink-0"
                          >
                            Cancel
                          </button>
                        </div>
                        {nameError && (
                          <p className="text-xs font-medium text-red-600">
                            {nameError}
                          </p>
                        )}
                      </form>
                    )}

                    {user.email && (
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>

                {profileNotice && (
                  <p
                    role="status"
                    className="text-xs font-medium text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2"
                  >
                    {profileNotice}
                  </p>
                )}
              </div>

              {/* My Account Action List */}
              <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-200 overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenOrderHistory) {
                      onClose();
                      onOpenOrderHistory();
                    } else {
                      setActiveTab('orders');
                    }
                  }}
                  className="w-full px-4 py-3.5 min-h-[48px] flex items-center justify-between gap-3 text-left hover:bg-gray-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9f2089]"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Package
                      className="w-5 h-5 text-[#9f2089] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-gray-900">
                        My Order History
                      </span>
                      <span className="block text-xs text-gray-500">
                        View your lifetime order history and delivery status
                      </span>
                    </span>
                  </span>
                  <ChevronRight
                    className="w-4 h-4 text-gray-400 shrink-0"
                    aria-hidden="true"
                  />
                </button>

                {isAdminUser(user) && onOpenAdminPanel && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdminPanel();
                    }}
                    className="w-full px-4 py-3.5 min-h-[48px] flex items-center justify-between gap-3 text-left hover:bg-gray-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9f2089]"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <ShieldCheck
                        className="w-5 h-5 text-[#9f2089] shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-gray-900">
                          Admin Panel
                        </span>
                        <span className="block text-xs text-gray-500">
                          Manage dresses, banners &amp; orders
                        </span>
                      </span>
                    </span>
                    <ChevronRight
                      className="w-4 h-4 text-gray-400 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                )}

                {!isAdminUser(user) && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowDeleteConfirm((prev) => !prev);
                      setDeleteError(null);
                    }}
                    className="w-full px-4 py-3.5 min-h-[48px] flex items-center justify-between gap-3 text-left hover:bg-red-50/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-600"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Trash2
                        className="w-5 h-5 text-red-600 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-red-600">
                          Delete Account
                        </span>
                        <span className="block text-xs text-gray-500">
                          Permanently remove your account
                        </span>
                      </span>
                    </span>
                    <ChevronRight
                      className="w-4 h-4 text-gray-400 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="w-full px-4 py-3.5 min-h-[48px] flex items-center justify-between gap-3 text-left hover:bg-gray-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#9f2089]"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <LogOut
                      className="w-5 h-5 text-gray-700 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      <span className="block text-sm font-semibold text-gray-900">
                        Logout
                      </span>
                      <span className="block text-xs text-gray-500">
                        Sign out of your account
                      </span>
                    </span>
                  </span>
                  <ChevronRight
                    className="w-4 h-4 text-gray-400 shrink-0"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Inline Delete Account Confirmation */}
              {!isAdminUser(user) && showDeleteConfirm && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
                  <div>
                    <p className="text-sm font-bold text-red-800">
                      Confirm Account Deletion
                    </p>
                    <p className="text-xs text-red-700 mt-1">
                      This will permanently delete your account and cannot be
                      undone.
                    </p>
                  </div>

                  {requiresReauth && (
                    <div>
                      <label
                        htmlFor="delete-reauth-password"
                        className="block text-xs font-semibold text-gray-800 mb-1"
                      >
                        Enter Password to Confirm
                      </label>
                      <input
                        id="delete-reauth-password"
                        type="password"
                        value={reauthPassword}
                        onChange={(e) => setReauthPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full px-3 py-2 text-sm bg-white border border-red-300 rounded-md text-gray-900 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                      />
                    </div>
                  )}

                  {deleteError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-red-800 bg-white border border-red-200 rounded-md px-3 py-2"
                    >
                      {deleteError}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={deleteLoading}
                      onClick={() => {
                        setShowDeleteConfirm(false);
                        setRequiresReauth(false);
                        setReauthPassword('');
                        setDeleteError(null);
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={deleteLoading}
                      onClick={handleDeleteAccount}
                      className="px-3.5 py-2 text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-60 rounded-md cursor-pointer"
                    >
                      {deleteLoading ? 'Deleting...' : 'Confirm Delete'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              {accountNotice && (
                <div
                  role="status"
                  className="mb-4 flex items-start gap-2 text-xs font-medium text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{accountNotice}</span>
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold text-gray-700 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-[#9f2089] focus:ring-1 focus:ring-[#9f2089]"
                  />
                </div>

                {mode !== 'reset' && (
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="auth-password"
                        className="block text-xs font-semibold text-gray-700"
                      >
                        Password
                      </label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => switchMode('reset')}
                          className="text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <input
                      id="auth-password"
                      type="password"
                      autoComplete={
                        mode === 'login' ? 'current-password' : 'new-password'
                      }
                      required
                      minLength={mode === 'signup' ? 8 : 6}
                      maxLength={128}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === 'signup'
                          ? 'Min 8 chars (A-Z, a-z, 0-9)'
                          : 'Enter your password'
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-300 rounded-md text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-[#9f2089] focus:ring-1 focus:ring-[#9f2089]"
                    />
                    {mode === 'signup' && (
                      <p className="text-[11px] text-gray-500 mt-1">
                        Use at least 8 characters with uppercase, lowercase, and a number.
                      </p>
                    )}
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2.5"
                  >
                    {error}
                  </p>
                )}

                {resetMessage && (
                  <div
                    role="status"
                    className="flex items-start gap-2 text-xs font-medium text-[#038D63] bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{resetMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || googleLoading || lockoutSeconds > 0}
                  className="w-full py-2.5 px-4 min-h-[44px] text-sm font-semibold text-white bg-[#9f2089] hover:bg-[#821970] disabled:opacity-60 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] focus-visible:ring-offset-2"
                >
                  {lockoutSeconds > 0
                    ? `Wait ${lockoutSeconds}s...`
                    : loading
                      ? 'Please wait...'
                      : mode === 'login'
                        ? 'Sign In'
                        : mode === 'signup'
                          ? 'Create Account'
                          : 'Send Reset Link'}
                </button>
              </form>

              {mode !== 'reset' && (
                <div className="mt-4 space-y-3">
                  <div className="relative flex items-center justify-center">
                    <span className="w-full border-t border-gray-200" />
                    <span className="px-2.5 bg-white text-[11px] font-medium text-gray-400 whitespace-nowrap">
                      {mode === 'signup'
                        ? 'or sign up with Google'
                        : 'or continue with Gmail'}
                    </span>
                    <span className="w-full border-t border-gray-200" />
                  </div>

                  <button
                    type="button"
                    disabled={loading || googleLoading}
                    onClick={handleGoogleSignIn}
                    className="w-full py-2.5 px-4 min-h-[44px] inline-flex items-center justify-center gap-2.5 text-sm font-semibold text-gray-800 bg-white hover:bg-gray-50 border border-gray-300 disabled:opacity-60 rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
                  >
                    <svg
                      className="w-4 h-4 shrink-0"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        fill="#EA4335"
                        d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.1 14.6 2.2 12 2.2 6.6 2.2 2.2 6.6 2.2 12s4.4 9.8 9.8 9.8c5.7 0 9.4-4 9.4-9.6 0-.6-.1-1.1-.2-1.6H12z"
                      />
                      <path
                        fill="#4285F4"
                        d="M21.4 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.4-1.2 2.5-2.4 3.2l3.7 2.9c2.2-2 2.7-5 2.7-8.4z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M6.1 14c-.2-.6-.4-1.3-.4-2s.1-1.4.4-2L2.4 7.1C1.6 8.6 1.2 10.2 1.2 12s.4 3.4 1.2 4.9L6.1 14z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 21.8c2.7 0 5-.9 6.7-2.4l-3.7-2.9c-.9.6-2 .9-3 .9-2.3 0-4.3-1.6-5-3.7l-3.7 2.9c1.7 3.2 5 5.2 8.7 5.2z"
                      />
                    </svg>
                    <span>
                      {googleLoading
                        ? 'Connecting Google...'
                        : mode === 'signup'
                          ? 'Sign up with Google'
                          : 'Continue with Google'}
                    </span>
                  </button>
                </div>
              )}

              <div className="mt-5 pt-4 border-t border-gray-200 text-center">
                {mode === 'reset' ? (
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Back to Sign In</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      switchMode(mode === 'login' ? 'signup' : 'login')
                    }
                    className="text-xs font-semibold text-[#9f2089] hover:underline cursor-pointer"
                  >
                    {mode === 'login'
                      ? 'New to KAJU COLLECTION? Create an account'
                      : 'Already have an account? Sign in'}
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
