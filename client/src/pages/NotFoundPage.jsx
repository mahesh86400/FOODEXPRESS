import { ArrowLeft, UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';

import PublicHeader from '../components/PublicHeader';

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <PublicHeader />
      <main className="grid min-h-[80vh] place-items-center px-5 text-center">
      <div className="max-w-md">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
          <UtensilsCrossed size={30} />
        </div>
        <p className="mt-5 text-6xl font-extrabold tracking-tight text-brand-600 dark:text-brand-400">
          404
        </p>
        <h1 className="mt-3 text-2xl font-extrabold text-slate-950 dark:text-white">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to="/" className="fe-btn-primary">
            <ArrowLeft size={16} />
            Back to FoodExpress
          </Link>
          <Link to="/restaurants" className="fe-btn-secondary">
            Browse restaurants
          </Link>
        </div>
      </div>
      </main>
    </div>
  );
}

export default NotFoundPage;
