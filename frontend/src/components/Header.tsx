import {
  Heart,
  Search,
  ShoppingBag,
  UserRound,
  X,
  ArrowRight,
} from 'lucide-react';

import { useEffect, useRef, useState } from 'react';

import type { Product } from '../types';

export default function Header({
  cartCount,
  onCart,
  onNavigate,
  products,
  onProductSearch,
}: {
  cartCount: number;
  onCart: () => void;
  onNavigate: (page: string) => void;
  products: Product[];
  onProductSearch: (product: Product) => void;
}) {
  const [accountOpen, setAccountOpen] =
    useState(false);

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [searchText, setSearchText] =
    useState('');

  const accountRef =
    useRef<HTMLDivElement>(null);

  const searchRef =
    useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(
          event.target as Node
        )
      ) {
        setAccountOpen(false);
      }
    };

    document.addEventListener(
      'mousedown',
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        'mousedown',
        handleOutsideClick
      );
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => {
        searchRef.current?.focus();
      }, 100);
    }
  }, [searchOpen]);

  const searchResults =
    searchText.trim().length === 0
      ? []
      : products
          .filter((product) => {
            const query =
              searchText
                .toLowerCase()
                .trim();

            const searchableText = [
              product.name,
              product.category,
              product.subcategory,
              product.brand,
              product.productType,
              product.description,
              product.sku,
              ...(product.compatibleModels || []),
              ...(product.tags || []),
            ]
              .filter(Boolean)
              .join(' ')
              .toLowerCase();

            return searchableText.includes(query);
          })
          .slice(0, 6);

  function navigate(page: string) {
    setAccountOpen(false);
    setSearchOpen(false);
    setSearchText('');
    onNavigate(page);
  }

  function openProduct(product: Product) {
    setSearchOpen(false);
    setSearchText('');
    onProductSearch(product);
  }

  return (
    <>
      <header className="site-header">

        {/* LOGO */}
        <button
          className="logo"
          onClick={() =>
            navigate('home')
          }
        >
          <span className="logo-mark">P</span>
          <span className="logo-wordmark">
            PEARL<span className="logo-x">X</span>
          </span>

        </button>

        {/* NAVIGATION */}
        <nav className="main-navigation">

          <button
            className="nav-link"
            onClick={() =>
              navigate('shop')
            }
          >
            iPhones
          </button>

          <button
            className="nav-link"
            onClick={() =>
              navigate('tempered')
            }
          >
            Tempered Glass
          </button>

          <button
            className="nav-link"
            onClick={() =>
              navigate('covers')
            }
          >
            Back Covers
          </button>

          <button
            className="nav-link"
            onClick={() =>
              navigate('accessories')
            }
          >
            Accessories
          </button>

          <button
            className="nav-link"
            onClick={() =>
              navigate('track')
            }
          >
            Track Order
          </button>

        </nav>

        {/* HEADER ACTIONS */}
        <div className="header-actions">

          {/* SEARCH */}
          <button
            className={`header-action ${
              searchOpen
                ? 'account-active'
                : ''
            }`}
            aria-label="Search"
            onClick={() =>
              setSearchOpen(
                (value) => !value
              )
            }
          >
            {searchOpen ? (
              <X size={20} />
            ) : (
              <Search size={20} />
            )}
          </button>

          {/* WISHLIST */}
          <button
            className="header-action"
            aria-label="Wishlist"
            onClick={() =>
              navigate('wishlist')
            }
          >
            <Heart size={20} />
          </button>

          {/* ACCOUNT */}
          <div
            className="account-wrapper"
            ref={accountRef}
          >
            <button
              className={`header-action ${
                accountOpen
                  ? 'account-active'
                  : ''
              }`}
              aria-label="Account"
              onClick={() =>
                setAccountOpen(
                  (value) => !value
                )
              }
            >
              {accountOpen ? (
                <X size={20} />
              ) : (
                <UserRound size={20} />
              )}
            </button>

            {accountOpen && (
              <div className="account-menu">

                <div className="account-menu-header">

                  <div className="account-avatar">
                    <UserRound
                      size={19}
                    />
                  </div>

                  <div>
                    <strong>
                      My Account
                    </strong>

                    <span>
                      Welcome to iNexa
                    </span>
                  </div>

                </div>

                <div className="account-menu-divider" />

                <button
                  onClick={() =>
                    navigate('account')
                  }
                >
                  <UserRound size={17} />
                  My Account
                </button>

                <button
                  onClick={() =>
                    navigate('track')
                  }
                >
                  <ShoppingBag size={17} />
                  My Orders
                </button>

                <button
                  onClick={() =>
                    navigate('wishlist')
                  }
                >
                  <Heart size={17} />
                  Wishlist
                </button>

                <div className="account-menu-divider" />

                <button
                  className="admin-menu-item"
                  onClick={() =>
                    navigate('admin')
                  }
                >
                  ⚙
                  Admin Dashboard
                </button>

              </div>
            )}
          </div>

          {/* CART */}
          <button
            className="cart-button"
            onClick={onCart}
            aria-label="Shopping cart"
          >
            <ShoppingBag size={21} />

            {cartCount > 0 && (
              <span className="cart-count">
                {cartCount}
              </span>
            )}
          </button>

        </div>

        {/* SEARCH PANEL */}
        {searchOpen && (
          <div className="search-panel">

            <div className="search-input-wrap">

              <Search size={20} />

              <input
                ref={searchRef}
                value={searchText}
                onChange={(e) =>
                  setSearchText(
                    e.target.value
                  )
                }
                onKeyDown={(e) => {
                  if (
                    e.key === 'Escape'
                  ) {
                    setSearchOpen(false);
                    setSearchText('');
                  }
                }}
                placeholder="Search iPhones, cases, tempered glass..."
              />

              {searchText && (
                <button
                  onClick={() =>
                    setSearchText('')
                  }
                >
                  <X size={17} />
                </button>
              )}

            </div>

            {searchText.trim() && (
              <div className="search-results">

                {searchResults.length > 0 ? (
                  <>
                    <div className="search-results-title">
                      Results for “
                      {searchText}
                      ”
                    </div>

                    {searchResults.map(
                      (product) => {
                        const price =
                          product.discountPrice ??
                          product.price;

                        return (
                          <button
                            className="search-result-item"
                            key={product.id}
                            onClick={() =>
                              openProduct(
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
                            />

                            <div className="search-result-info">

                              <strong>
                                {
                                  product.name
                                }
                              </strong>

                              <small>
                                {
                                  product.category
                                }

                                {product.brand
                                  ? ` • ${product.brand}`
                                  : ''}
                              </small>

                              <span>
                                Rs.{' '}
                                {price.toLocaleString()}
                              </span>

                            </div>

                            <ArrowRight
                              size={17}
                            />

                          </button>
                        );
                      }
                    )}
                  </>
                ) : (
                  <div className="search-empty">

                    <Search size={28} />

                    <strong>
                      No products found
                    </strong>

                    <p>
                      Try another product,
                      model or category.
                    </p>

                  </div>
                )}

              </div>
            )}

          </div>
        )}

      </header>
    </>
  );
}