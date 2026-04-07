'use client';
import Link from 'next/link';

interface Category {
  id: number;
  name: string;
  image: string;
}

const CategoryGrid = ({ categories }: { categories: Category[] }) => {
  return (
    <section className="category-section mb-2">
      <div className="section-header">
        <h2>Shop by Category</h2>
        <p>Explore our wide range of fresh products</p>
      </div>
      <div className="grid grid-4 category-grid">
        {categories.map((cat) => (
          <Link href={`/category/${cat.id}`} key={cat.id}>
            <div className="category-card">
              <div className="cat-image">
                <img src={cat.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=100'} alt={cat.name} />
              </div>
              <h4>{cat.name}</h4>
            </div>
          </Link>
        ))}
      </div>

      <style jsx>{`
        .category-section { padding: 3rem 0; }
        .section-header { margin-bottom: 2rem; }
        .section-header h2 { font-size: 2rem; color: var(--text-main); }
        .section-header p { color: var(--text-muted); }
        .category-card {
          background: white;
          padding: 1.5rem;
          border-radius: var(--border-radius);
          text-align: center;
          box-shadow: var(--shadow);
          transition: var(--transition);
        }
        .category-card:hover { transform: scale(1.05); border: 1px solid var(--primary); }
        .cat-image { height: 80px; margin-bottom: 1rem; display: flex; align-items: center; justify-content: center; }
        .cat-image img { height: 100%; object-fit: contain; }
        .category-card h4 { color: var(--text-main); font-weight: 600; }
      `}</style>
    </section>
  );
};

export default CategoryGrid;
