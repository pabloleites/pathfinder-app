import { useSyncExternalStore } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { strings } from '../strings';

function subscribe(onChange: () => void) {
  addEventListener('online', onChange);
  addEventListener('offline', onChange);
  return () => {
    removeEventListener('online', onChange);
    removeEventListener('offline', onChange);
  };
}

export function StatusBar() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  return (
    <div role="status">
      {!online && <p className="notice">{strings.offline}</p>}
      {needRefresh && (
        <p className="notice">
          {strings.updateReady}{' '}
          <button onClick={() => void updateServiceWorker(true)}>{strings.update}</button>
        </p>
      )}
    </div>
  );
}
