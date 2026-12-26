import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import CheckoutModal from '../components/checkout/CheckoutModal';
import { publicApi } from '../api/services';

const CheckoutContext = createContext(null);

const INSTITUTE_KEY = 'noor_institute';

/** Lets any "Get lifetime access" button open the same checkout modal. */
export function CheckoutProvider({ children }) {
  const [open, setOpen] = useState(false);
  const [defaultPrice, setDefaultPrice] = useState(null);

  // An institute link (?institute=CODE) is remembered so the discount applies even after navigating.
  const [instituteCode, setInstituteCodeState] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('institute');
    if (fromUrl) sessionStorage.setItem(INSTITUTE_KEY, fromUrl.toUpperCase());
    return sessionStorage.getItem(INSTITUTE_KEY) || '';
  });

  const setInstituteCode = useCallback((code) => {
    if (code) sessionStorage.setItem(INSTITUTE_KEY, code);
    else sessionStorage.removeItem(INSTITUTE_KEY);
    setInstituteCodeState(code);
  }, []);

  const openCheckout = useCallback(() => {
    setOpen(true);
    // Opened from a page that didn't load the price yet (e.g. a shared story page).
    if (defaultPrice == null) {
      publicApi
        .home()
        .then((res) => setDefaultPrice(res.settings.price))
        .catch(() => {});
    }
  }, [defaultPrice]);
  const closeCheckout = useCallback(() => setOpen(false), []);

  const value = useMemo(
    () => ({ openCheckout, closeCheckout, instituteCode, setInstituteCode, defaultPrice, setDefaultPrice }),
    [openCheckout, closeCheckout, instituteCode, setInstituteCode, defaultPrice]
  );

  return (
    <CheckoutContext.Provider value={value}>
      {children}
      <CheckoutModal open={open} onClose={closeCheckout} />
    </CheckoutContext.Provider>
  );
}

export function useCheckout() {
  const ctx = useContext(CheckoutContext);
  if (!ctx) throw new Error('useCheckout must be used inside CheckoutProvider');
  return ctx;
}
