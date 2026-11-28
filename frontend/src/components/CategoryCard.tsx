import {
  ArrowUpRight,
} from 'lucide-react';

import type { Category } from '../types';

export default function CategoryCard({
  category,
  onClick,
}: {
  category: Category;
  onClick: () => void;
}) {
  return (
    <button
      className="category-card"
      onClick={onClick}
    >
      <div className="category-card-visual">

        {category.image ? (
          <img
            src={category.image}
            alt={category.name}
            className="category-card-image"
          />
        ) : (
          <div className="category-orb">
            {category.icon || '✦'}
          </div>
        )}

        <div className="category-card-glow" />

      </div>

      <div className="category-card-content">

        <span className="eyebrow">
          Explore
        </span>

        <h3>
          {category.name}
        </h3>

        <p>
          {category.description}
        </p>

      </div>

      <span className="category-arrow">
        <ArrowUpRight size={20} />
      </span>

    </button>
  );
}