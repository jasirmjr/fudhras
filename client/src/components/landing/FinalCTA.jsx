import Button from '../common/Button';

export default function FinalCTA({ onBuy }) {
  return (
    <section className="container-page section-y">
      <div className="pattern-islamic rounded-3xl bg-primary-900 px-5 py-12 text-center sm:px-6 sm:py-14 text-white">
        <p className="text-sm text-gold-300">بِسْمِ ٱللَّٰهِ</p>
        <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">Give your child stories worth remembering</h2>
        <p className="mx-auto mt-3 max-w-lg text-white/70">
          Build love for Allah, His Messenger ﷺ and good character, one story at a time.
        </p>
        <Button variant="gold" size="lg" className="mt-8 w-full sm:w-auto" onClick={onBuy}>
          Start watching today
        </Button>
      </div>
    </section>
  );
}
