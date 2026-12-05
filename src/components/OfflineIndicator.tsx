import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 right-3 z-50 flex items-center gap-2 rounded-xl bg-[#30336b] text-[#FAF4EC] px-3.5 py-2 text-xs font-bold shadow-lg border border-[#22a6b3]/40"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#ffbe76]" aria-hidden="true" />
      <span>Offline Mode — Piano &amp; progress saved locally</span>
    </div>
  );
};
