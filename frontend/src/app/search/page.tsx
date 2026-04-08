'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';

const SearchResults = () => {
  const searchParams = useSearchParams();
  const query = searchParams.get('q');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    if (query) {
      setLoading(true);
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/products?search=${encodeURIComponent(query)}`)
        .then(res => res.json())
        .then(data => {
          setProducts(data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [query]);

  return (
    <div className="search-page">
      <Header />
      <main className="container py-4">
        <div className="search-info mb-3">
          <h2>Search Results for "{query}"</h2>
          <p>{products.length} products found</p>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="loader"></div>
            <p>Finding the best products for you...</p>
          </div>
        ) : (
          <>
            {products.length === 0 ? (
              <div className="no-results py-5 text-center">
                <img src="/empty-search.png" alt="No results" style={{ width: '200px', opacity: 0.5 }} />
                <h3>Oops! No products found.</h3>
                <p>Try searching for something else like "Rice" or "Milk"</p>
              </div>
            ) : (
              <div className="grid grid-4 py-2">
                {products.map((product: any) => (
                  <ProductCard 
                    key={product.id} 
                    product={product} 
                    addToCart={addToCart} 
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>
      <Footer />

      <style jsx>{`
        .search-page { min-height: 100vh; background: #fdfdfd; }
        .search-info { border-left: 4px solid var(--primary); padding-left: 1.5rem; margin-top: 2rem; }
        .search-info h2 { color: var(--text-main); font-weight: 800; margin-bottom: 0.2rem; font-size: 1.8rem; }
        .search-info p { color: var(--text-muted); font-size: 0.95rem; }
        
        .loader { width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid var(--primary); border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto 1rem; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

        @media (max-width: 768px) {
          .search-info { padding-left: 1rem; margin-top: 1rem; }
          .search-info h2 { font-size: 1.4rem; }
          .py-4 { padding-top: 1.5rem; padding-bottom: 1.5rem; }
        }
      `}</style>
    </div>
  );
};

const SearchPage = () => {
  return (
    <Suspense fallback={<div>Loading search...</div>}>
      <SearchResults />
    </Suspense>
  );
}

export default SearchPage;
