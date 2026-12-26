import Button from '../common/Button';
import Icon from '../common/Icon';
import { CrescentMark } from '../common/Logo';
import { Lantern } from '../common/Decor';
import { fileUrl } from '../../api/client';
import { formatINR } from '../../utils/format';

export default function Hero({ settings, featuredPreview, onBuy }) {
  return (
    <section className="pattern-islamic relative overflow-hidden bg-primary-900 text-white">
      <div className="pointer-events-none absolute top-0 left-6 hidden gap-10 xl:flex">
        <Lantern />
        <Lantern className="h-20 w-8" />
      </div>
      <div className="pointer-events-none absolute top-0 right-6 hidden xl:flex">
        <Lantern className="h-24 w-9" />
      </div>

      <div className="container-page relative grid items-center gap-10 py-12 sm:py-16 md:grid-cols-2 md:gap-12 lg:py-24">
        <div className="text-center md:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-white/5 px-3 py-1 text-xs text-gold-200">
            <Icon name="star" className="h-3.5 w-3.5 fill-gold-300 text-gold-300" /> For madrasas & Muslim families
          </p>
          <h1 className="mt-5 text-[2rem] leading-tight font-extrabold text-white sm:text-5xl lg:text-6xl">
            Islamic stories that <span className="text-gold-300">light up</span> little hearts
          </h1>
          <p className="mx-auto mt-5 max-w-md text-white/75 md:mx-0">
            {settings.tagline}. Animated stories of the Prophets, Sahaba, good manners and daily duas, all in one
            place, for one lifetime price.
          </p>
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center md:justify-start">
            <Button variant="gold" size="lg" onClick={onBuy}>
              Get lifetime access · {formatINR(settings.price)}
            </Button>
            <Button href="#stories" size="lg" className="border border-white/20 bg-transparent text-white hover:bg-white/10">
              <Icon name="play" className="h-4 w-4" /> Watch previews
            </Button>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/65 md:justify-start">
            <span className="flex items-center gap-1.5"><Icon name="check" className="h-4 w-4 text-gold-300" /> Pay once, watch forever</span>
            <span className="flex items-center gap-1.5"><Icon name="check" className="h-4 w-4 text-gold-300" /> Phone & big screen</span>
          </div>
        </div>

        {/* Mihrab-shaped preview window */}
        <div className="relative mx-auto w-full max-w-[17rem] sm:max-w-xs lg:max-w-sm">
          <div className="arch absolute -inset-3 border border-gold-400/40" />
          <div className="arch relative aspect-[4/5] overflow-hidden border-4 border-gold-400/80 bg-primary-950 shadow-2xl">
            {featuredPreview ? (
              <video src={fileUrl(featuredPreview)} autoPlay muted loop playsInline className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <CrescentMark className="h-20 w-20" />
                <p className="px-8 font-heading text-lg font-bold text-gold-200">Stories of faith, told with love</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
