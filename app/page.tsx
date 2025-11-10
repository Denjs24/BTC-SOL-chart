'use client';

import { useState } from 'react';
import Preloader from './components/Preloader';
import CryptoChart from './components/CryptoChart';

export default function Home() {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <>
      <Preloader isLoading={isLoading} />
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
        <main className="flex min-h-screen w-full items-center justify-center py-12">
          <CryptoChart onLoadingChange={setIsLoading} />
        </main>
      </div>
    </>
  );
}
