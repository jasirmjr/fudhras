import Logo from '../common/Logo';

export default function Footer({ siteName, supportWhatsapp }) {
  return (
    <footer className="pattern-islamic bg-primary-950 text-white/70">
      <div className="container-page flex flex-col items-center justify-between gap-5 py-8 text-sm sm:py-10 lg:flex-row">
        <Logo name={siteName} light />
        <p className="text-center">Islamic cartoon stories for little hearts · Made for madrasas and families</p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {supportWhatsapp && (
            <a href={`https://wa.me/${supportWhatsapp}`} target="_blank" rel="noreferrer" className="hover:text-gold-300">
              WhatsApp support
            </a>
          )}
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
