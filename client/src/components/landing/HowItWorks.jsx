import Icon from '../common/Icon';
import { SectionHeading } from '../common/Decor';

const STEPS = [
  { icon: 'shield', title: 'Pay once', text: 'Secure one-time payment with UPI, card or netbanking. Madrasa students get their institute price.' },
  { icon: 'logout', title: 'Log in with your email', text: 'Use the same email and password on any phone, tablet or TV browser.' },
  { icon: 'play', title: 'Watch & learn', text: 'Every story in portrait or landscape. Finished stories are marked as watched.' },
];

export default function HowItWorks() {
  return (
    <section id="how" className="section-y scroll-mt-20 bg-sand/60">
      <div className="container-page">
        <SectionHeading eyebrow="Simple" title="How it works" />
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title} className="card relative p-5 sm:p-6">
              <span className="absolute top-5 right-5 font-heading text-4xl font-extrabold text-primary-900/5">0{i + 1}</span>
              <div className="arch flex h-14 w-12 items-end justify-center bg-primary-900 pb-3 text-gold-300">
                <Icon name={step.icon} className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
              <p className="mt-1.5 text-sm text-ink/60">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
