import { useEffect } from 'react';
import {
  FileText,
  Mail,
  RotateCcw,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';

export type PolicyKey = 'privacy' | 'terms' | 'returns' | 'shipping';

interface PolicyModalProps {
  activePolicy: PolicyKey | null;
  onSelectPolicy: (policy: PolicyKey) => void;
  onClose: () => void;
}

interface PolicySection {
  heading: string;
  body: string[];
}

interface PolicyDefinition {
  key: PolicyKey;
  label: string;
  shortLabel: string;
  updatedAt: string;
  sections: PolicySection[];
}

const POLICIES: Record<PolicyKey, PolicyDefinition> = {
  privacy: {
    key: 'privacy',
    label: 'Privacy Policy',
    shortLabel: 'Privacy Policy',
    updatedAt: 'Effective December 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: [
          'When you shop with KAJU COLLECTION or create an account, we collect only the details needed to process and deliver your order: your full name, WhatsApp mobile number, delivery address (house/street, city, state, and 6-digit PIN code), email address (when signing in), and your selected dress sizes and order items.',
          'We also store your Shopping Cart, Wishlist, and local order backup in your browser storage so your selections stay saved between visits.',
        ],
      },
      {
        heading: '2. How We Use Your Information',
        body: [
          'Your contact and address information is used strictly to confirm orders, arrange free pan-India shipping, send delivery status updates via WhatsApp or email, verify coupon eligibility, and respond to customer support requests.',
          'We never sell, rent, or trade your personal information or phone number to third-party marketers.',
        ],
      },
      {
        heading: '3. Payment Security',
        body: [
          'KAJU COLLECTION supports Cash on Delivery (COD) and UPI payments. We do not collect or store credit/debit card numbers, CVV codes, or UPI PINs on our servers.',
        ],
      },
      {
        heading: '4. Your Rights & Account Deletion',
        body: [
          'You may review your lifetime order history inside My Account or My Orders at any time, and you can permanently delete your account directly from the My Account section using the Delete Account option.',
          'For privacy questions or data removal requests, contact us at kajucollection0@gmail.com.',
        ],
      },
    ],
  },
  terms: {
    key: 'terms',
    label: 'Terms & Conditions',
    shortLabel: 'Terms & Conditions',
    updatedAt: 'Effective December 2026',
    sections: [
      {
        heading: '1. Acceptance of Terms',
        body: [
          'By browsing or placing an order on KAJU COLLECTION, you agree to these Terms & Conditions. Please review them carefully before completing a purchase.',
        ],
      },
      {
        heading: '2. Pricing, Discounts & Coupons',
        body: [
          'All product prices are listed in Indian Rupees (₹) inclusive of applicable taxes unless stated otherwise. Promotional banners and category-specific coupon codes are valid while active and apply only to eligible dress categories.',
          'KAJU COLLECTION reserves the right to update product prices, stock availability, or promotional offers without prior notice prior to order confirmation.',
        ],
      },
      {
        heading: '3. Orders & Customer Responsibilities',
        body: [
          'Please ensure your full name, 10-digit WhatsApp mobile number, street address, and 6-digit PIN code are accurate at checkout. Incorrect or incomplete delivery details may delay dispatch or result in order cancellation.',
          'For Cash on Delivery orders, customers agree to keep the payable total ready at the time of delivery.',
        ],
      },
      {
        heading: '4. Product Representation & Governing Law',
        body: [
          'We make every effort to display dress colors, fabrics, and measurements accurately; slight color variations may occur due to screen settings or studio lighting.',
          'All disputes arising from orders or use of this store are governed by the laws of India.',
        ],
      },
    ],
  },
  returns: {
    key: 'returns',
    label: 'Return, Refund & Exchange Policy',
    shortLabel: 'Returns & Refunds',
    updatedAt: '7-Day Easy Returns',
    sections: [
      {
        heading: '1. 7-Day Easy Return Window',
        body: [
          'If you are not satisfied with the fit, fabric, or quality of your dress, or if you received a damaged or incorrect item, you may request a return or size exchange within 7 days of delivery.',
        ],
      },
      {
        heading: '2. Return Eligibility Conditions',
        body: [
          'Returned garments must be unused, unwashed, unaltered, and returned in their original packaging with all price and brand tags intact.',
          'For damaged, defective, or wrong-item claims, please share clear photos or a short parcel opening video via email (kajucollection0@gmail.com) within 48 hours of delivery.',
        ],
      },
      {
        heading: '3. How to Request a Return or Exchange',
        body: [
          'Email kajucollection0@gmail.com with your Order ID (e.g., #KAJU...) and reason for return.',
          'Once approved, pickup is arranged from your delivery address within 2–3 business days.',
        ],
      },
      {
        heading: '4. Refund Timelines',
        body: [
          'After the returned dress passes quality inspection, refunds for both UPI and Cash on Delivery orders are processed directly to your preferred UPI ID or bank account within 5–7 business days.',
        ],
      },
    ],
  },
  shipping: {
    key: 'shipping',
    label: 'Shipping & Delivery Policy',
    shortLabel: 'Shipping Policy',
    updatedAt: 'Free Delivery Across India',
    sections: [
      {
        heading: '1. Free Pan-India Delivery',
        body: [
          'KAJU COLLECTION offers Free Delivery across India on all orders with no minimum order value and zero hidden shipping charges.',
        ],
      },
      {
        heading: '2. Dispatch & Estimated Delivery Time',
        body: [
          'Orders are typically packed and dispatched within 24–48 business hours of placement (excluding Sundays and public holidays).',
          'Standard delivery takes 4–6 business days in metro and major cities, and 5–8 business days for remote or tier-3 PIN codes.',
        ],
      },
      {
        heading: '3. Order Tracking & Delivery Attempts',
        body: [
          'You can view your live order status (Pending, Shipped, Delivered) anytime under My Orders. Our courier partner makes up to 3 delivery attempts and contacts you on your registered mobile number before delivery.',
        ],
      },
    ],
  },
};

const POLICY_TABS: { key: PolicyKey; icon: typeof ShieldCheck }[] = [
  { key: 'privacy', icon: ShieldCheck },
  { key: 'terms', icon: FileText },
  { key: 'returns', icon: RotateCcw },
  { key: 'shipping', icon: Truck },
];

export function PolicyModal({
  activePolicy,
  onSelectPolicy,
  onClose,
}: PolicyModalProps) {
  useEffect(() => {
    if (!activePolicy) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePolicy, onClose]);

  if (!activePolicy) return null;

  const current = POLICIES[activePolicy];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
    >
      <div
        className="w-full max-w-2xl bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 pt-5 pb-3 border-b border-gray-200 flex items-start justify-between gap-4 shrink-0">
          <div>
            <h2
              id="policy-modal-title"
              className="text-xl sm:text-2xl font-bold text-gray-900"
            >
              {current.label}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              KAJU COLLECTION · {current.updatedAt}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policy dialog"
            className="p-2 -mr-2 -mt-1 text-gray-500 hover:text-gray-800 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Policy Navigation Tabs */}
        <div className="px-5 sm:px-6 py-2.5 bg-[#F8F8FA] border-b border-gray-200 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
          {POLICY_TABS.map(({ key, icon: Icon }) => {
            const def = POLICIES[key];
            const isActive = key === activePolicy;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectPolicy(key)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-full border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#9f2089] text-white border-[#9f2089]'
                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{def.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          {current.sections.map((section) => (
            <section key={section.heading} className="space-y-2">
              <h3 className="text-sm sm:text-base font-bold text-gray-900">
                {section.heading}
              </h3>
              <div className="space-y-2 text-xs sm:text-sm text-gray-600 leading-relaxed">
                {section.body.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}

          <div className="pt-4 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-gray-500">
            <span className="font-semibold text-gray-700">
              Need help with an order?
            </span>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="mailto:kajucollection0@gmail.com"
                className="inline-flex items-center gap-1.5 font-semibold text-[#9f2089] hover:underline"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>kajucollection0@gmail.com</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
