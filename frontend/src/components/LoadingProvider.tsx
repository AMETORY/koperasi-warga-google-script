import { createContext, useContext } from 'react';
import { useIsMutating } from '@tanstack/react-query';

interface LoadingContextType {
  isMutating: boolean;
}

const LoadingContext = createContext<LoadingContextType>({ isMutating: false });

export function useLoading() {
  return useContext(LoadingContext);
}

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const isMutatingGlobal = useIsMutating();

  return (
    <LoadingContext.Provider value={{ isMutating: isMutatingGlobal > 0 }}>
      {children}
      {isMutatingGlobal > 0 && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/20 pointer-events-none">
          <div className="bg-white px-6 py-4 rounded-lg shadow-lg flex items-center gap-3">
            <svg className="animate-spin h-5 w-5 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.657a8 8 0 01-8-8V0c11.25 0 20 8.75 20 20h-4zm-8.657 1.343a8 8 0 018 0V24c0-11.25-8.75-20-20-20v4zm12.687-3.757a8 8 0 010-12.686V0c5.373 0 9.657 4.284 9.657 9.657h-4z"></path>
            </svg>
            <span className="text-sm font-medium">Memproses...</span>
          </div>
        </div>
      )}
    </LoadingContext.Provider>
  );
}