import Button from '../common/Button';
import Icon from '../common/Icon';
import { SectionHeading } from '../common/Decor';
import { formatINR } from '../../utils/format';

const FEATURES = [
  'Every category and every story',
  'All new stories added in future',
  'Portrait & landscape: switch in one tap',
  'Watched-story tracking for your child',
  'Share previews on WhatsApp',
  'Lifetime access with one email',
];

export default function PricingSection({ price, onBuy }) {
  return (
    <section id="pricing" className="container-page section-y scroll-mt-20">
      <SectionHeading eyebrow="One price" title="Lifetime access" text="No monthly fees. No subscriptions. Pay once." />
      <div className="mx-auto max-w-md">
        <div className="arch pattern-islamic relative overflow-hidden bg-primary-900 px-5 pt-14 pb-7 text-center sm:px-8 sm:pt-16 sm:pb-8 text-white shadow-xl">
          <p className="text-sm text-white/60">Complete Islamic story pack</p>
          <p className="mt-2 font-heading text-4xl font-extrabold sm:text-5xl text-gold-300">{formatINR(price)}</p>
          <p className="mt-1 text-sm text-white/60">one-time · lifetime</p>
          <ul className="mt-8 space-y-3 text-left text-sm">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-3">
                <Icon name="checkCircle" className="h-5 w-5 shrink-0 text-gold-300" />
                {f}
              </li>
            ))}
          </ul>
          <Button variant="gold" size="lg" className="mt-8 w-full" onClick={onBuy}>
            Get lifetime access
          </Button>
          <p className="mt-4 text-xs text-white/50">From a madrasa? Enter your institute code at checkout for your special price.</p>
        </div>
      </div>
    </section>
  );
}
