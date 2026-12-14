import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  Send,
  Share2,
  Star,
  X,
} from 'lucide-react';
import { createShareImageFile, SharePayload } from '../utils/share';
import { ResilientImage } from './ResilientImage';

interface ShareSheetModalProps {
  payload: SharePayload | null;
  onClose: () => void;
}

export function ShareSheetModal({ payload, onClose }: ShareSheetModalProps) {
  const [copiedMode, setCopiedMode] = useState<'caption' | 'link' | null>(null);
  const [nativeBusy, setNativeBusy] = useState(false);
  const [nativeFeedback, setNativeFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!payload) return;
    setCopiedMode(null);
    setNativeBusy(false);
    setNativeFeedback(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [payload, onClose]);

  if (!payload) return null;

  const canUseWebShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async (text: string, mode: 'caption' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode(null), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleNativeShare = async () => {
    if (!canUseWebShare || nativeBusy) return;
    setNativeBusy(true);
    setNativeFeedback(null);
    try {
      const imageFile = await createShareImageFile(
        payload.imageUrl,
        payload.title
      );
      if (
        imageFile &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [imageFile] })
      ) {
        await navigator.share({
          files: [imageFile],
          title: payload.title,
          text: payload.richMessage,
          url: payload.url,
        });
        onClose();
        return;
      }

      await navigator.share({
        title: payload.title,
        text: payload.richMessage,
        url: payload.url,
      });
      onClose();
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
      setNativeFeedback(
        'Native share was blocked by this browser. Use WhatsApp or Copy Details below.'
      );
    } finally {
      setNativeBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl border border-gray-200 overflow-hidden max-h-[92dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#fdf2fa] text-[#9f2089] flex items-center justify-center shrink-0">
              <Share2 className="w-4 h-4" />
            </span>
            <div>
              <h2
                id="share-modal-title"
                className="text-base font-bold text-gray-900 leading-tight"
              >
                {payload.kind === 'product'
                  ? 'Share Dress Card'
                  : 'Share KAJU COLLECTION'}
              </h2>
              <p className="text-[11px] text-gray-500">
                Includes photo, price, rating, description &amp; direct link
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="w-8 h-8 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-800 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Rich Share Preview Card */}
          <div className="rounded-xl border border-gray-200 bg-[#FAF8FA] p-3.5 flex gap-3.5 items-start">
            <div className="w-20 h-24 rounded-lg overflow-hidden bg-white border border-gray-200 shrink-0">
              <ResilientImage
                src={payload.imageUrl}
                alt={payload.title}
                fallbackLabel={payload.title}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9f2089]">
                KAJU COLLECTION · {payload.subtitle}
              </p>
              <h3 className="text-sm font-bold text-gray-900 line-clamp-2 leading-snug">
                {payload.title}
              </h3>

              {payload.priceText && (
                <div className="flex flex-wrap items-baseline gap-1.5 tabular-nums">
                  <span className="text-sm font-extrabold text-gray-900">
                    {payload.priceText}
                  </span>
                  {payload.originalPriceText && (
                    <span className="text-xs text-gray-400 line-through">
                      {payload.originalPriceText}
                    </span>
                  )}
                  {typeof payload.discountPercent === 'number' &&
                    payload.discountPercent > 0 && (
                      <span className="text-[11px] font-bold text-[#038D63]">
                        {payload.discountPercent}% OFF
                      </span>
                    )}
                </div>
              )}

              {typeof payload.rating === 'number' &&
                typeof payload.reviewCount === 'number' &&
                payload.reviewCount > 0 && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#038D63] text-white text-[11px] font-bold tabular-nums">
                    <span>{payload.rating.toFixed(1)}</span>
                    <Star className="w-3 h-3 fill-white text-white" />
                    <span className="font-medium opacity-90">
                      ({payload.reviewCount})
                    </span>
                  </div>
                )}

              {payload.description && (
                <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                  {payload.description}
                </p>
              )}
            </div>
          </div>

          {/* Native Share with Photo Button */}
          {canUseWebShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              disabled={nativeBusy}
              className="w-full py-3 px-4 rounded-xl bg-[#9f2089] hover:bg-[#841871] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <ImageIcon className="w-4 h-4" />
              <span>
                {nativeBusy
                  ? 'Preparing photo & details...'
                  : 'Share Photo, Rating & Details'}
              </span>
            </button>
          )}

          {nativeFeedback && (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              {nativeFeedback}
            </p>
          )}

          {/* Direct Social Media Share Buttons */}
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">
              Share Directly On
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <a
                href={payload.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp</span>
              </a>
              <a
                href={payload.facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold transition-colors"
              >
                <span>Facebook</span>
              </a>
              <a
                href={payload.twitterHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-gray-200 bg-gray-100 hover:bg-gray-200 text-gray-900 text-xs font-bold transition-colors"
              >
                <span>X / Twitter</span>
              </a>
              <a
                href={payload.telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold transition-colors"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>Telegram</span>
              </a>
            </div>
          </div>

          {/* Copy Formatted Product Details & Link */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleCopy(payload.richMessage, 'caption')}
              className="py-2.5 px-3.5 rounded-lg border border-[#9f2089] text-[#9f2089] hover:bg-[#fdf2fa] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              {copiedMode === 'caption' ? (
                <>
                  <Check className="w-4 h-4 text-[#038D63]" />
                  <span className="text-[#038D63]">Full Details Copied</span>
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  <span>Copy Full Details + Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleCopy(payload.url, 'link')}
              className="py-2.5 px-3.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              {copiedMode === 'link' ? (
                <>
                  <Check className="w-4 h-4 text-[#038D63]" />
                  <span className="text-[#038D63]">Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Link Only</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
