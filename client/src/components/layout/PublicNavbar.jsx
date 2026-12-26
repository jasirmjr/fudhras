import { useState } from 'react';
import Logo from '../common/Logo';
import Button from '../common/Button';
import Icon from '../common/Icon';
import { homePathFor, useAuth } from '../../context/AuthContext';
import { useCheckout } from '../../context/CheckoutContext';

const LINKS = [
  { href: '/#stories', label: 'Stories' },
  { href: '/#how', label: 'How it works' },
  { href: '/#reviews', label: 'Reviews' },
  { href: '/#pricing', label: 'Pricing' },
];

export default function PublicNavbar({ siteName }) {
  const { user } = useAuth();
  const { openCheckout } = useCheckout();
  const [menuOpen, setMenuOpen] = useState(false);

  const actions = user ? (
    <Button to={homePathFor(user)} size="md">
      My dashboard
    </Button>
  ) : (
    <>
      <Button to="/login" variant="ghost">
        Log in
      </Button>
      <Button variant="gold" onClick={openCheckout}>
        Get access
      </Button>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-primary-900/5 bg-cream/85 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Logo name={siteName} />
        <nav className="hidden items-center gap-6 text-sm font-medium text-ink/70 lg:flex xl:gap-7">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-primary-900">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <div className="hidden items-center gap-2 md:flex">{actions}</div>
          <button className="-mr-2 rounded-lg p-2 lg:hidden" onClick={() => setMenuOpen((v) => !v)} aria-label="Menu">
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="container-page space-y-1 pb-4 lg:hidden">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm hover:bg-primary-900/5">
              {l.label}
            </a>
          ))}
          <div className="grid grid-cols-2 gap-2 pt-2 md:hidden [&>*:only-child]:col-span-2">{actions}</div>
        </div>
      )}
    </header>
  );
}
