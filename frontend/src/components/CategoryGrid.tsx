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
        .category-section { padding: 2rem 0; }
        .section-header { margin-bottom: 2rem; border-left: 4px solid var(--primary); padding-left: 1.2rem; }
        .section-header h2 { font-size: 1.8rem; color: var(--text-main); }
        .section-header p { color: var(--text-muted); font-size: 0.95rem; }
        
        .category-card {
          background: white;
          padding: 1.2rem;
          border-radius: var(--border-radius);
          text-align: center;
          box-shadow: var(--shadow);
          transition: var(--transition);
          border: 1px solid transparent;
        }
        .category-card:hover { transform: translateY(-3px); border-color: var(--primary); }
        .cat-image { height: 70px; margin-bottom: 0.8rem; display: flex; align-items: center; justify-content: center; }
        .cat-image img { height: 100%; object-fit: contain; }
        .category-card h4 { color: var(--text-main); font-weight: 700; font-size: 1rem; }

        @media (max-width: 768px) {
          .category-section { padding: 1.5rem 0; }
          .section-header h2 { font-size: 1.5rem; }
          .category-card { padding: 1rem; }
          .cat-image { height: 60px; }
        }
      `}</style>
    </section>
  );
};

export default CategoryGrid;
