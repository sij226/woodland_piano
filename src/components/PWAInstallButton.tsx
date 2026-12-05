import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex items-center gap-2 rounded-xl border border-[#E5DDD3] bg-white px-3.5 py-2 text-sm font-bold text-[#30336b] hover:bg-[#FAF4EC] transition-colors whitespace-nowrap shrink-0 min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6ab04c]"
      >
        <Download className="w-4 h-4 text-[#22a6b3]" aria-hidden="true" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E5DDD3] bg-white px-3.5 py-2 text-sm font-bold text-[#30336b] hover:bg-[#FAF4EC] transition-colors whitespace-nowrap shrink-0 min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6ab04c]"
        >
          <Share className="w-4 h-4 text-[#22a6b3]" aria-hidden="true" />
          <span>Save to iPad</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#30336b]/45 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-md rounded-3xl bg-[#FAF4EC] border border-[#E5DDD3] p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 id="ios-install-title" className="text-xl font-extrabold text-[#30336b]">
                    Add Woodland Keys to iPad
                  </h3>
                  <p className="text-sm text-[#5F7085] mt-1">
                    Open this piano studio full-screen without Safari bars, even offline.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close guide"
                  className="w-10 h-10 rounded-xl bg-white border border-[#E5DDD3] flex items-center justify-center text-[#30336b] hover:bg-[#F3ECE0]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <ol className="mt-5 space-y-3 text-sm text-[#30336b]">
                <li className="flex items-start gap-3 bg-white rounded-2xl p-3.5 border border-[#E5DDD3]">
                  <span className="w-6 h-6 rounded-lg bg-[#6ab04c] text-[#1A2F11] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Tap the <strong>Share</strong> icon in Safari’s top toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-3 bg-white rounded-2xl p-3.5 border border-[#E5DDD3]">
                  <span className="w-6 h-6 rounded-lg bg-[#6ab04c] text-[#1A2F11] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3 bg-white rounded-2xl p-3.5 border border-[#E5DDD3]">
                  <span className="w-6 h-6 rounded-lg bg-[#6ab04c] text-[#1A2F11] font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    Tap <strong>Add</strong> in the top right to launch like an iPad app.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#30336b] py-3 text-sm font-bold text-white hover:bg-[#252856] transition-colors"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
