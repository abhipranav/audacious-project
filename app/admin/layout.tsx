import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Admin - SparkCompare',
  robots: 'noindex, nofollow',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <Link href="/admin" className="text-xl font-bold text-blue-600">
                SparkCompare Admin
              </Link>
              <nav className="hidden md:flex items-center gap-4">
                <Link 
                  href="/admin" 
                  className="text-sm font-medium text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md"
                >
                  Dashboard
                </Link>
                <Link 
                  href="/admin/comparisons" 
                  className="text-sm font-medium text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md"
                >
                  Comparisons
                </Link>
                <Link 
                  href="/admin/products" 
                  className="text-sm font-medium text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md"
                >
                  Products
                </Link>
                <Link 
                  href="/admin/analytics" 
                  className="text-sm font-medium text-gray-700 hover:text-blue-600 px-3 py-2 rounded-md"
                >
                  Analytics
                </Link>
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <Link 
                href="/" 
                target="_blank"
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                View Site →
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-8">
        {children}
      </main>
    </div>
  );
}
