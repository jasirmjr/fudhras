import { useEffect } from 'react';
import { publicApi } from '../api/services';
import { useFetch } from '../hooks/useFetch';
import { useCheckout } from '../context/CheckoutContext';
import PublicNavbar from '../components/layout/PublicNavbar';
import Footer from '../components/layout/Footer';
import Hero from '../components/landing/Hero';
import StatsStrip from '../components/landing/StatsStrip';
import CategoryShowcase from '../components/landing/CategoryShowcase';
import HowItWorks from '../components/landing/HowItWorks';
import PricingSection from '../components/landing/PricingSection';
import ReviewsSection from '../components/landing/ReviewsSection';
import FinalCTA from '../components/landing/FinalCTA';
import { PageLoader } from '../components/common/Spinner';
import Alert from '../components/common/Alert';

export default function LandingPage() {
  const { data, error, loading } = useFetch(() => publicApi.home(), []);
  const { openCheckout, setDefaultPrice, instituteCode } = useCheckout();

  useEffect(() => {
    if (data) setDefaultPrice(data.settings.price);
  }, [data, setDefaultPrice]);

  // Arriving through an institute link opens checkout with the code applied.
  useEffect(() => {
    if (data && new URLSearchParams(window.location.search).get('institute') && instituteCode) openCheckout();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  if (loading) return <PageLoader />;
  if (error) {
    return (
      <div className="container-page py-20">
        <Alert>Could not load the site: {error}</Alert>
      </div>
    );
  }

  const { settings, categories, reviews, stats } = data;
  const featuredPreview = categories.find((c) => c.previewVideo)?.previewVideo;

  return (
    <>
      <PublicNavbar siteName={settings.siteName} />
      <main>
        <Hero settings={settings} featuredPreview={featuredPreview} onBuy={openCheckout} />
        <StatsStrip stats={stats} />
        <CategoryShowcase categories={categories} onBuy={openCheckout} />
        <HowItWorks />
        <PricingSection price={settings.price} onBuy={openCheckout} />
        <ReviewsSection reviews={reviews} />
        <FinalCTA onBuy={openCheckout} />
      </main>
      <Footer siteName={settings.siteName} supportWhatsapp={settings.supportWhatsapp} />
    </>
  );
}
