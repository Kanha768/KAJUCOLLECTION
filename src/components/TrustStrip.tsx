import { BadgePercent, Banknote, RotateCcw, Truck } from 'lucide-react';

const TRUST_ITEMS = [
  {
    icon: Truck,
    label: 'Free Delivery Across India',
  },
  {
    icon: Banknote,
    label: 'Cash on Delivery Available',
  },
  {
    icon: RotateCcw,
    label: '7-Day Easy Returns',
  },
  {
    icon: BadgePercent,
    label: 'Lowest Wholesale Prices',
  },
];

export function TrustStrip() {
  return (
    <section
      aria-label="Store assurances"
      className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 pb-2"
    >
      <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {TRUST_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center gap-2.5 sm:justify-center"
            >
              <span className="w-8 h-8 rounded-full bg-[#fdf2fa] text-[#9f2089] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="text-xs sm:text-[13px] font-semibold text-gray-800 leading-snug">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
