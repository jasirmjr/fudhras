import Button from '../components/common/Button';
import { CrescentMark } from '../components/common/Logo';

export default function NotFoundPage() {
  return (
    <div className="pattern-islamic-light flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <CrescentMark className="h-16 w-16" />
      <h1 className="mt-6 text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-ink/60">The page you're looking for doesn't exist.</p>
      <Button to="/" className="mt-6">Go home</Button>
    </div>
  );
}
