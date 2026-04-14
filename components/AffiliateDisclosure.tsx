export function AffiliateDisclosure() {
  return (
    <div className="bg-amber-50 border-b border-amber-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <p className="text-xs text-amber-800 text-center">
          <span className="font-semibold">Affiliate Disclosure:</span> As an Amazon Associate, 
          we earn from qualifying purchases. Our recommendations are independent and based on 
          hands-on testing.{' '}
          <a href="/disclosure" className="underline hover:text-amber-900">
            Learn more
          </a>
        </p>
      </div>
    </div>
  );
}
