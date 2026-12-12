import { useEffect } from 'react';

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | SS COMPUTER` : 'SS COMPUTER | IT, CCTV and Networking in Bharuch';
  }, [title]);
}
