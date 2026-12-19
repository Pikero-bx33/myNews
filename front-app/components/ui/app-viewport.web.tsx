import type { ReactNode } from 'react';

import './app-viewport.css';

export function AppViewport({ children }: { children: ReactNode }) {
  return (
    <div className="mynews-viewport">
      <div className="mynews-device">
        <div className="mynews-device-camera" aria-hidden="true" />
        <div className="mynews-device-screen">{children}</div>
        <div className="mynews-device-home" aria-hidden="true" />
      </div>
    </div>
  );
}
