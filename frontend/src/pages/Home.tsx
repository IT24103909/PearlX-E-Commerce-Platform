import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Search,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';

import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';

import type {
  Category,
  Product,
  WebsiteSettings,
} from '../types';

type HomeProps = {
  categories: Category[];
  products: Product[];
  settings: WebsiteSettings;
  onCategory: (category: Category) => void;
  onOpen: (product: Product) => void;
  onAdd: (product: Product) => void;
};

export default function Home({
  categories,
  products,
  settings,
  onCategory,
  onOpen,
  onAdd,
}: HomeProps) {
  // -----------------------------
  // Smart Fit state
  // -----------------------------
  const [fitOpen, setFitOpen] = useState(false);
  const [deviceSearch, setDeviceSearch] = useState('');
  const [selectedDevice, setSelectedDevice] = useState('');

  // -----------------------------
  // Find important categories
  // -----------------------------
  const iphoneCategory = useMemo(() => {
    return (
      categories.find(
        (category) =>
          category.name.trim().toLowerCase() === 'iphones'
      ) || categories[0]
    );
  }, [categories]);

  const protectionCategory = useMemo(() => {
    return (
      categories.find(
        (category) =>
          category.name.trim().toLowerCase() ===
          'tempered glass'
      ) || categories[0]
    );
  }, [categories]);

  // -----------------------------
  // Build iPhone model list
  // from compatibleModels
  // -----------------------------
  const deviceModels = useMemo(() => {
    const allModels = products.flatMap((product) => {
      return product.compatibleModels || [];
    });

    return Array.from(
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
  }, [products]);

  // -----------------------------
  // Filter device suggestions
  // -----------------------------
  const deviceSuggestions = useMemo(() => {
    const query = deviceSearch.trim().toLowerCase();

    if (!query) {
      return deviceModels.slice(0, 10);
    }

    return deviceModels
      .filter((model) =>
        model.toLowerCase().includes(query)
      )
      .slice(0, 10);
  }, [deviceModels, deviceSearch]);

  // -----------------------------
  // Find compatible products
  // -----------------------------
  const compatibleProducts = useMemo(() => {
    if (!selectedDevice) {
      return [];
    }

    const selected = selectedDevice.trim().toLowerCase();

    return products.filter((product) => {
      const models = product.compatibleModels || [];

      return models.some(
        (model) =>
          model.trim().toLowerCase() === selected
      );
    });
  }, [products, selectedDevice]);

  // -----------------------------
  // Group products by category
  // -----------------------------
  const compatibleGroups = useMemo(() => {
    const groups: Record<string, Product[]> = {};

    compatibleProducts.forEach((product) => {
      const category =
        product.category?.trim() || 'Accessories';

      if (!groups[category]) {
        groups[category] = [];
      }

      groups[category].push(product);
    });

    return groups;
  }, [compatibleProducts]);

  // -----------------------------
  // Open Smart Fit
  // -----------------------------
  function openFitFinder() {
    setDeviceSearch('');
    setSelectedDevice('');
    setFitOpen(true);
  }

  // -----------------------------
  // Close Smart Fit
  // -----------------------------
  function closeFitFinder() {
    setFitOpen(false);
    setDeviceSearch('');
    setSelectedDevice('');
  }

  // -----------------------------
  // Select device
  // -----------------------------
  function chooseDevice(model: string) {
    setSelectedDevice(model);
    setDeviceSearch(model);
  }

  // -----------------------------
  // Select category
  // -----------------------------
  function goToCategory(category?: Category) {
    if (category) {
      onCategory(category);
    }
  }

  // -----------------------------
  // Add product
  // -----------------------------
  function handleAddProduct(product: Product) {
    if (product.stock <= 0) {
      return;
    }

    onAdd(product);
  }

  // -----------------------------
  // Buy Now
  // -----------------------------
  function handleBuyNow(product: Product) {
    if (product.stock <= 0) {
      return;
    }

    onAdd(product);
    closeFitFinder();
  }

  return (
    <main>
      {/* ===================================================== */}
      {/* HERO */}
      {/* ===================================================== */}

      <section className="hero">
        <div className="hero-copy">
          <span className="pill">
            <Sparkles size={14} />
            {settings.heroBadge}
          </span>

          <h1>
            {settings.heroTitle}
            <br />
            <em>{settings.heroSubtitle}</em>
          </h1>

          <p>{settings.heroDescription}</p>

          <div className="hero-buttons">
            <button
              type="button"
              className="primary"
              onClick={() =>
                goToCategory(iphoneCategory)
              }
            >
              {settings.heroButton1Text}
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="ghost"
              onClick={() =>
                goToCategory(protectionCategory)
              }
            >
              {settings.heroButton2Text}
            </button>
          </div>

          <div className="hero-trust">
            <span>
              <ShieldCheck size={16} />
              Genuine products
            </span>

            <span>
              <Zap size={16} />
              Islandwide delivery
            </span>
          </div>
        </div>

        {/* ================================================= */}
        {/* HERO VISUAL */}
        {/* ================================================= */}


<div className="hero-phone">
  <div className="glow" />

  {settings.heroImage ? (
    settings.heroMediaType === 'video' ? (
      <video
        src={settings.heroImage}
        className="hero-phone-image"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="PEARLX promotional video"
      />
    ) : (
      <img
        src={settings.heroImage}
        alt="PEARLX premium mobile technology"
        className="hero-phone-image"
      />
    )
  ) : (
    <div className="phone-frame">
      <div className="phone-screen">
        <span>PEARLX</span>
        <strong>
          Ready for
          <br />
          what's next.
        </strong>
        <small>
          Premium protection
          ecosystem
        </small>
      </div>

      <div className="camera">
        <i />
        <i />
        <i />
      </div>
    </div>
  )}

  <div className="floating-chip chip-1">
    9H
  </div>

  <div className="floating-chip chip-2">
    MagSafe
  </div>
</div>

      </section>

      {/* ===================================================== */}
      {/* SHOP BY CATEGORY */}
      {/* ===================================================== */}

      <section className="section">
        <div className="section-head">
          <div>
            <span className="eyebrow">
              Shop by category
            </span>

            <h2>
              Built around your phone.
            </h2>
          </div>

          <button
            type="button"
            className="text-link"
            onClick={() => {
              if (categories.length > 0) {
                onCategory(categories[0]);
              }
            }}
          >
            See all
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              onClick={() =>
                onCategory(category)
              }
            />
          ))}
        </div>
      </section>

      {/* ===================================================== */}
      {/* POPULAR PRODUCTS */}
      {/* ===================================================== */}

      <section className="section">
        <div className="section-head">
          <div>
            <span className="eyebrow">
              Curated picks
            </span>

            <h2>
              Popular right now.
            </h2>
          </div>
        </div>

        <div className="product-grid">
          {products
            .slice(0, 4)
            .map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={() =>
                  onOpen(product)
                }
                onAdd={() =>
                  handleAddProduct(product)
                }
              />
            ))}
        </div>
      </section>

      {/* ===================================================== */}
      {/* SMART FIT */}
      {/* ===================================================== */}

      <section className="finder">
        <div>
          <span className="eyebrow">
            Smart fit
          </span>

          <h2>
            Find accessories for your iPhone.
          </h2>

          <p>
            Enter your iPhone model and
            instantly discover compatible
            accessories.
          </p>
        </div>

        <button
          type="button"
          className="primary finder-button"
          onClick={openFitFinder}
        >
          Find my protection
          <ArrowRight size={17} />
        </button>
      </section>

      {/* ===================================================== */}
      {/* SMART FIT MODAL */}
      {/* ===================================================== */}

      {fitOpen && (
        <div
          className="fit-overlay"
          onClick={closeFitFinder}
        >
          <div
            className="fit-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            {/* MODAL HEADER */}

            <div className="fit-modal-head">
              <div>
                <span className="eyebrow">
                  iNexa Smart Fit
                </span>

                <h2>
                  Find accessories for
                  your iPhone.
                </h2>

                <p>
                  Choose your device and
                  we'll show you compatible
                  accessories.
                </p>
              </div>

              <button
                type="button"
                className="fit-close"
                onClick={closeFitFinder}
                aria-label="Close Smart Fit"
              >
                <X size={20} />
              </button>
            </div>

            {/* DEVICE SEARCH */}

            <div className="fit-search">
              <Search size={20} />

              <input
                type="text"
                value={deviceSearch}
                onChange={(event) => {
                  setDeviceSearch(
                    event.target.value
                  );

                  if (selectedDevice) {
                    setSelectedDevice('');
                  }
                }}
                placeholder="Type your iPhone model..."
                autoFocus
              />

              {deviceSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setDeviceSearch('');
                    setSelectedDevice('');
                  }}
                  aria-label="Clear search"
                >
                  <X size={17} />
                </button>
              )}
            </div>

            {/* ================================================= */}
            {/* DEVICE SELECT */}
            {/* ================================================= */}

            {!selectedDevice && (
              <div className="device-options">
                {deviceSuggestions.length > 0 ? (
                  deviceSuggestions.map(
                    (model) => (
                      <button
                        type="button"
                        key={model}
                        className="device-option"
                        onClick={() =>
                          chooseDevice(model)
                        }
                      >
                        <div className="device-option-icon">
                          <span>i</span>
                        </div>

                        <div>
                          <strong>
                            {model}
                          </strong>

                          <small>
                            View compatible
                            accessories
                          </small>
                        </div>

                        <ArrowRight
                          size={17}
                        />
                      </button>
                    )
                  )
                ) : (
                  <div className="fit-empty">
                    <Search size={28} />

                    <strong>
                      No matching iPhone
                    </strong>

                    <p>
                      Try a model such as
                      iPhone 16 Pro.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* ================================================= */}
            {/* SELECTED DEVICE */}
            {/* ================================================= */}

            {selectedDevice && (
              <div className="selected-device">
                <div className="selected-device-top">
                  <div>
                    <span className="eyebrow">
                      Your device
                    </span>

                    <h3>
                      {selectedDevice}
                    </h3>
                  </div>

                  <button
                    type="button"
                    className="change-device"
                    onClick={() => {
                      setSelectedDevice('');
                      setDeviceSearch('');
                    }}
                  >
                    Change
                  </button>
                </div>

                {/* COMPATIBILITY MESSAGE */}

                <div className="compatibility-banner">
                  <Check size={18} />

                  <span>
                    {compatibleProducts.length > 0 ? (
                      <>
                        Compatible accessories
                        found for{' '}
                        <strong>
                          {selectedDevice}
                        </strong>
                      </>
                    ) : (
                      <>
                        No compatible accessories
                        found for{' '}
                        <strong>
                          {selectedDevice}
                        </strong>
                      </>
                    )}
                  </span>
                </div>

                {/* ================================================= */}
                {/* COMPATIBLE PRODUCTS */}
                {/* ================================================= */}

                {compatibleProducts.length >
                0 ? (
                  <div className="fit-results">
                    {Object.entries(
                      compatibleGroups
                    ).map(
                      ([
                        category,
                        categoryProducts,
                      ]) => (
                        <section
                          className="fit-category"
                          key={category}
                        >
                          <div className="fit-category-head">
                            <div>
                              <span className="eyebrow">
                                Compatible
                              </span>

                              <h3>
                                {category}
                              </h3>
                            </div>

                            <span className="fit-count">
                              {
                                categoryProducts.length
                              }{' '}
                              items
                            </span>
                          </div>

                          <div className="fit-product-grid">
                            {categoryProducts
                              .slice(0, 4)
                              .map(
                                (
                                  product
                                ) => {
                                  const price =
                                    product.discountPrice ??
                                    product.price;

                                  return (
                                    <article
                                      className="fit-product"
                                      key={
                                        product.id
                                      }
                                    >
                                      {/* IMAGE */}

                                      <button
                                        type="button"
                                        className="fit-product-image"
                                        onClick={() =>
                                          onOpen(
                                            product
                                          )
                                        }
                                      >
                                        <img
                                          src={
                                            product
                                              .images?.[0]
                                          }
                                          alt={
                                            product.name
                                          }
                                          loading="lazy"
                                        />
                                      </button>

                                      {/* INFO */}

                                      <div className="fit-product-info">
                                        <strong>
                                          {
                                            product.name
                                          }
                                        </strong>

                                        <small>
                                          {product.productType ||
                                            product.brand ||
                                            product.category}
                                        </small>

                                        <span>
                                          Rs.{' '}
                                          {price.toLocaleString()}
                                        </span>

                                        {product.stock >
                                          0 &&
                                          product.stock <=
                                            3 && (
                                            <small className="low-stock">
                                              Only{' '}
                                              {
                                                product.stock
                                              }{' '}
                                              left
                                            </small>
                                          )}
                                      </div>

                                      {/* ACTIONS */}

                                      <div className="fit-product-actions">
                                        <button
                                          type="button"
                                          className="fit-add"
                                          onClick={() =>
                                            handleAddProduct(
                                              product
                                            )
                                          }
                                          disabled={
                                            product.stock <=
                                            0
                                          }
                                        >
                                          {product.stock >
                                          0
                                            ? 'Add to Cart'
                                            : 'Out of Stock'}
                                        </button>

                                        <button
                                          type="button"
                                          className="fit-buy"
                                          onClick={() =>
                                            handleBuyNow(
                                              product
                                            )
                                          }
                                          disabled={
                                            product.stock <=
                                            0
                                          }
                                        >
                                          Buy Now
                                        </button>
                                      </div>
                                    </article>
                                  );
                                }
                              )}
                          </div>
                        </section>
                      )
                    )}
                  </div>
                ) : (
                  <div className="fit-empty large">
                    <div className="fit-empty-icon">
                      ?
                    </div>

                    <h3>
                      No compatible accessories
                    </h3>

                    <p>
                      We don't have products
                      configured for{' '}
                      {selectedDevice} yet.
                    </p>

                    {protectionCategory && (
                      <button
                        type="button"
                        className="ghost"
                        onClick={() => {
                          closeFitFinder();
                          onCategory(
                            protectionCategory
                          );
                        }}
                      >
                        Browse protection
                        <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}