import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Filter,
  Search,
  X,
} from 'lucide-react';

import ProductCard from '../components/ProductCard';

import type {
  Category,
  Product,
  ProductType,
} from '../types';

type ShopProps = {
  category: Category;
  types: ProductType[];
  products: Product[];
  onType: (type: string) => void;
  onModel: (model: string) => void;
  onOpen: (product: Product) => void;
  onAdd: (product: Product) => void;
  onBack: () => void;
};

export default function Shop({
  category,
  types,
  products,
  onType,
  onModel,
  onOpen,
  onAdd,
  onBack,
}: ShopProps) {
  const [modelSearch, setModelSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [selectedModel, setSelectedModel] = useState('');

  // Build model list from products
  const models = useMemo(() => {
    const allModels = products.flatMap(
      (product) => product.compatibleModels || []
    );

    const uniqueModels = Array.from(
      new Set(
        allModels
          .map((model) => model.trim())
          .filter(Boolean)
      )
    ).sort((a, b) =>
      a.localeCompare(b, undefined, {
        numeric: true,
        sensitivity: 'base',
      })
    );

    return ['All models', ...uniqueModels];
  }, [products]);

  // Search compatible models
  const filteredModels = useMemo(() => {
    const query = modelSearch
      .trim()
      .toLowerCase();

    if (!query) {
      return models;
    }

    return models.filter((model) =>
      model.toLowerCase().includes(query)
    );
  }, [models, modelSearch]);

  // Search products
  const visibleProducts = useMemo(() => {
    const query = productSearch
      .trim()
      .toLowerCase();

    if (!query) {
      return products;
    }

    return products.filter((product) => {
      const searchableText = [
        product.name,
        product.brand,
        product.category,
        product.subcategory,
        product.productType,
        product.description,
        product.sku,
        ...(product.compatibleModels || []),
        ...(product.colors || []),
        ...(product.tags || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [products, productSearch]);

  function handleModelClick(model: string) {
    const nextModel =
      model === 'All models' ? '' : model;

    setSelectedModel(nextModel);
    onModel(nextModel);
  }

  function clearFilters() {
    setModelSearch('');
    setProductSearch('');
    setSelectedModel('');
    onModel('');
  }

  return (
    <main className="shop-page">

      {/* BACK */}
      <button
        type="button"
        className="back-link"
        onClick={onBack}
      >
        <ArrowLeft size={16} />
        Back
      </button>

      {/* HERO */}
      <div className="shop-hero">
        <div>
          <span className="eyebrow">
            {category.icon} {category.name}
          </span>

          <h1>
            Choose your style.
            <br />
            <em>
              We'll handle the fit.
            </em>
          </h1>

          <p>
            {category.description}
          </p>
        </div>

        {category.name === 'Tempered Glass' && (
          <div className="protection-animation">
            <div className="mini-phone"></div>
            <div className="floating-glass"></div>
            <div className="impact-ring"></div>
            <span>
              Protection demo
            </span>
          </div>
        )}

        {category.name === 'Back Covers' && (
          <div className="case-animation">
            <div className="mini-phone back"></div>
            <div className="floating-case"></div>
          </div>
        )}
      </div>

      {/* CHOOSE PROTECTION / STYLE */}
      {types.length > 0 && (
        <section className="type-picker">

          <div className="section-head">
            <div>
              <span className="eyebrow">
                Step 1
              </span>

              <h2>
                {category.name === 'Tempered Glass'
                  ? 'Choose your protection'
                  : 'Choose your style'}
              </h2>
            </div>
          </div>

          {/* NO SEARCH BAR HERE */}
          <div className="type-grid">
            {types.map((type) => (
              <button
                type="button"
                key={type.id}
                className="type-card"
                onClick={() =>
                  onType(type.name)
                }
              >
                <span className="type-icon">
                  {type.icon || '✦'}
                </span>

                <strong>
                  {type.name}
                </strong>

                <small>
                  {type.description}
                </small>
              </button>
            ))}
          </div>

        </section>
      )}

      {/* CATALOG */}
      <section className="catalog">

        {/* SIDEBAR */}
        <aside>

          <div className="filter-title">
            <Filter size={16} />
            Filters
          </div>

          {/* MODEL FILTER */}
          <div className="filter-group">

            <label>
              Compatible model
            </label>

            <div className="shop-filter-search">
              <Search size={17} />

              <input
                type="text"
                value={modelSearch}
                onChange={(event) =>
                  setModelSearch(
                    event.target.value
                  )
                }
                placeholder="Search iPhone model..."
              />

              {modelSearch && (
                <button
                  type="button"
                  onClick={() =>
                    setModelSearch('')
                  }
                  aria-label="Clear model search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <div className="model-list">

              {filteredModels.map((model) => (
                <button
                  type="button"
                  key={model}
                  className={
                    (
                      model === 'All models' &&
                      selectedModel === ''
                    ) ||
                    model === selectedModel
                      ? 'model-active'
                      : ''
                  }
                  onClick={() =>
                    handleModelClick(model)
                  }
                >
                  {model}
                </button>
              ))}

            </div>

            {filteredModels.length === 0 && (
              <div className="filter-no-results">
                No matching models.
              </div>
            )}

          </div>

          {/* AVAILABILITY */}
          <div className="filter-group">

            <label>
              Availability
            </label>

            <button
              type="button"
              onClick={() => {
                // Keep current interface behavior.
              }}
            >
              In stock
            </button>

            <button
              type="button"
              onClick={clearFilters}
            >
              All products
            </button>

          </div>

        </aside>

        {/* PRODUCTS */}
        <div className="catalog-main">

          <div className="catalog-head">

            <div>
              <span className="eyebrow">
                Collection
              </span>

              <h2>
                {category.name}
              </h2>
            </div>

            <span>
              {visibleProducts.length} products
            </span>

          </div>

          {/* PRODUCT SEARCH */}
          <div className="catalog-search">

            <div className="shop-filter-search">

              <Search size={19} />

              <input
                type="text"
                value={productSearch}
                onChange={(event) =>
                  setProductSearch(
                    event.target.value
                  )
                }
                placeholder={
                  `Search ${category.name.toLowerCase()}...`
                }
              />

              {productSearch && (
                <button
                  type="button"
                  onClick={() =>
                    setProductSearch('')
                  }
                  aria-label="Clear product search"
                >
                  <X size={17} />
                </button>
              )}

            </div>

          </div>

          {/* PRODUCT GRID */}
          {visibleProducts.length > 0 ? (

            <div className="product-grid">

              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpen={() =>
                    onOpen(product)
                  }
                  onAdd={() =>
                    onAdd(product)
                  }
                />
              ))}

            </div>

          ) : (

            <div className="shop-search-empty catalog-empty">

              <Search size={34} />

              <strong>
                No products found
              </strong>

              <p>
                Try another product,
                model or search term.
              </p>

              <button
                type="button"
                className="ghost"
                onClick={clearFilters}
              >
                Clear filters
              </button>

            </div>

          )}

        </div>

      </section>
    </main>
  );
}