import { Link } from 'react-router-dom';
import { Clock, Mail } from 'lucide-react';

export default function Pending() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Clock className="w-8 h-8 text-yellow-500" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
          Application Under Review
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Your application is currently being reviewed by our team. This usually takes 1-2 business
          days.
        </p>
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 justify-center mb-8">
          <Mail className="w-4 h-4" />
          <span>We'll email you once your account is approved.</span>
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors"
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
