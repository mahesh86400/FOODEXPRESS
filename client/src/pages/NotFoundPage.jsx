import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <p className="text-6xl font-bold text-brand-600">404</p>
        <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
        <Link to="/" className="mt-6 inline-block font-semibold text-brand-700">
          Return to FoodExpress
        </Link>
      </div>
    </main>
  );
}

export default NotFoundPage;

