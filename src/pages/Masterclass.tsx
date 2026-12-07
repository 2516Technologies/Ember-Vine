import { useEffect } from 'react';

// The masterclass now lives behind a login on the 2516 Technologies site.
const MASTERCLASS_URL = 'https://www.2516technologies.com/masterclass/';

export default function Masterclass() {
  useEffect(() => {
    window.location.replace(MASTERCLASS_URL);
  }, []);

  return (
    <div className="max-w-xl mx-auto text-center py-16">
      <p className="text-stone-300">
        The masterclass has moved to{' '}
        <a href={MASTERCLASS_URL} className="text-orange-400 hover:text-orange-300">2516technologies.com/masterclass</a>.
      </p>
    </div>
  );
}
