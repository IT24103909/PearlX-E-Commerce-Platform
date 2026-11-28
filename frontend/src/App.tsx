import { useEffect, useMemo, useRef, useState } from 'react';

import Header from './components/Header';
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductPage from './pages/Product';
import CartDrawer from './pages/CartDrawer';
import Checkout from './pages/Checkout';
import Track from './pages/Track';
import Admin from './pages/Admin';

import { api } from './services/api';

import type {
  CartItem,
  Category,
  Order,
  Product,
  ProductType,
  WebsiteSettings,
} from './types';

import './styles.css';

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function categoryPathSlug(category: Category) {
  const knownSlugs: Record<string, string> = {
    'iphones': 'iphone',
    'tempered glass': 'tempered-glass',
    'back covers': 'back-covers',
    'camera lens protectors': 'camera-lens-protectors',
    'chargers': 'chargers',
    'accessories': 'accessories',
  };

  return knownSlugs[category.name.trim().toLowerCase()] ||
    slugify(category.slug || category.name);
}

function adminTabFromPath(pathname: string) {
  const segment = pathname.split('/').filter(Boolean)[1] || 'dashboard';
  const tabs: Record<string, string> = {
    dashboard: 'Dashboard',
    products: 'Products',
    categories: 'Categories',
    'product-types': 'Product Types',
    orders: 'Orders',
    settings: 'Settings',
    login: 'Dashboard',
  };

  return tabs[segment] || 'Dashboard';
}

function initialPageFromPath(pathname: string) {
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return 'admin';
  if (pathname.startsWith('/product/')) return 'product';
  if (pathname === '/checkout') return 'checkout';
  if (pathname === '/track-order' || pathname === '/track') return 'track';
  if (pathname === '/order-success' || pathname === '/success') return 'success';
  return pathname === '/' ? 'home' : 'home';
}

export default function App() {
  const [page, setPage] = useState(() => initialPageFromPath(window.location.pathname));
  const [adminTab, setAdminTab] = useState(() => adminTabFromPath(window.location.pathname));
  const routeRequestRef = useRef(0);

  const [categories, setCategories] =
    useState<Category[]>([]);

  const [products, setProducts] =
    useState<Product[]>([]);

  const [allProducts, setAllProducts] =
    useState<Product[]>([]);

  const [activeCategory, setActiveCategory] =
    useState<Category | null>(null);

  const [types, setTypes] =
    useState<ProductType[]>([]);

  const [activeProduct, setActiveProduct] =
    useState<Product | null>(null);

  const [selectedType, setSelectedType] =
    useState('');

  const [selectedModel, setSelectedModel] =
    useState('');

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const savedCart = window.localStorage.getItem('inexa-cart');
      const parsedCart = savedCart ? JSON.parse(savedCart) : [];
      return Array.isArray(parsedCart) ? parsedCart : [];
    } catch {
      return [];
    }
  });

  const [cartReturnPath, setCartReturnPath] = useState(() =>
    window.location.pathname === '/cart' ? '/' : window.location.pathname
  );

  const [cartOpen, setCartOpen] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [toast, setToast] =
    useState('');

  /*
   * Homepage settings loaded from MongoDB
   */
  const [settings, setSettings] =
    useState<WebsiteSettings>({
      id: '',
      heroImage: '',
      heroBadge: 'Next-generation shopping',
      heroTitle: 'Protect your iPhone.',
      heroSubtitle: 'Upgrade your experience.',
      heroDescription:
        'Premium iPhones, tempered glass and accessories — curated for people who care about every detail.',
      heroButton1Text: 'Shop iPhones',
      heroButton2Text: 'Explore Protection',
    });

  // Keep the shopping basket when a customer refreshes or opens a route directly.
  useEffect(() => {
    try {
      window.localStorage.setItem('inexa-cart', JSON.stringify(cart));
    } catch (error) {
      console.warn('Unable to save the cart in this browser:', error);
    }
  }, [cart]);

  /*
   * Initial application data
   */
  useEffect(() => {
    async function loadInitialData() {
      let categoryData: Category[] = [];
      let productData: Product[] = [];

      try {
        const [loadedCategories, loadedProducts, settingsData] =
          await Promise.all([
            api.categories(),
            api.products(),
            api.websiteSettings(),
          ]);

        categoryData = loadedCategories;
        productData = loadedProducts;
        setCategories(categoryData);
        setProducts(productData);
        setAllProducts(productData);
        setSettings(settingsData);
      } catch (error) {
        console.error(
          'Failed to load initial application data:',
          error
        );
      } finally {
        await handleLocation(window.location.pathname, categoryData, productData);
        setLoading(false);
      }
    }

    loadInitialData();
  }, []);

  // Browser Back / Forward must restore the page represented by the URL.
  useEffect(() => {
    const handlePopState = () => {
      void handleLocation(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [categories, allProducts]);

  /*
   * Find a category without depending on exact letter case
   */
  function findCategory(name: string) {
    return categories.find(
      (category) =>
        category.name.trim().toLowerCase() ===
        name.trim().toLowerCase()
    );
  }

  function pushPath(path: string, replace = false) {
    if (window.location.pathname === path) return;

    if (replace) {
      window.history.replaceState({}, '', path);
    } else {
      window.history.pushState({}, '', path);
    }
  }

  function productPath(product: Product) {
    const identifier = product.slug?.trim() || product.id || slugify(product.name);
    return `/product/${encodeURIComponent(identifier)}`;
  }

  async function showCategory(
    category: Category,
    updateHistory: boolean,
    requestId = ++routeRequestRef.current
  ) {
    if (updateHistory) {
      pushPath(`/${categoryPathSlug(category)}`);
    }

    setActiveCategory(category);
    setActiveProduct(null);
    setSelectedType('');
    setSelectedModel('');
    setCartOpen(false);

    const [categoryTypes, categoryProducts] = await Promise.all([
      api.types(category.name).catch(() => []),
      api.products(`?category=${encodeURIComponent(category.name)}`).catch(() => []),
    ]);

    if (requestId !== routeRequestRef.current) return;

    setTypes(categoryTypes);
    setProducts(categoryProducts);
    setPage('shop');
  }

  async function handleLocation(
    pathname: string,
    categoryList: Category[] = categories,
    productList: Product[] = allProducts
  ) {
    const requestId = ++routeRequestRef.current;
    const path = (decodeURIComponent(pathname || '/')
      .replace(/\/+$/, '') || '/').toLowerCase();

    // Admin routes share the same protected Admin component, with a URL per section.
    if (path === '/admin' || path.startsWith('/admin/')) {
      setPage('admin');
      setAdminTab(adminTabFromPath(path));
      setActiveCategory(null);
      setActiveProduct(null);
      setCartOpen(false);
      return;
    }

    if (path === '/') {
      setPage('home');
      setProducts(productList);
      setActiveCategory(null);
      setActiveProduct(null);
      setCartOpen(false);
      return;
    }

    const routeAliases: Record<string, string> = {
      '/shop': 'iphone',
      '/tempered': 'tempered-glass',
      '/covers': 'back-covers',
      '/track': 'track-order',
      '/success': 'order-success',
    };
    const canonicalPath = routeAliases[path]
      ? `/${routeAliases[path]}`
      : path;

    const categorySlug = canonicalPath.slice(1);
    const matchedCategory = categoryList.find((category) => {
      const canonicalSlug = categoryPathSlug(category);
      const databaseSlug = slugify(category.slug || category.name);
      return canonicalSlug === categorySlug || databaseSlug === categorySlug;
    });

    if (matchedCategory) {
      await showCategory(matchedCategory, false, requestId);
      return;
    }

    if (canonicalPath.startsWith('/product/')) {
      const identifier = canonicalPath.slice('/product/'.length).toLowerCase();
      const matchedProduct = productList.find((product) =>
        product.id?.toLowerCase() === identifier ||
        product.slug?.toLowerCase() === identifier ||
        slugify(product.name) === identifier
      );

      if (matchedProduct) {
        const parentCategory = categoryList.find(
          (category) => category.name.trim().toLowerCase() === matchedProduct.category.trim().toLowerCase()
        ) || null;

        setActiveProduct(matchedProduct);
        setActiveCategory(parentCategory);
        setCartOpen(false);
        setPage('product');
        return;
      }
    }

    if (canonicalPath === '/accessories') {
      setProducts(productList);
      setActiveCategory(null);
      setActiveProduct(null);
      setSelectedType('');
      setSelectedModel('');
      setCartOpen(false);
      setPage('shop');
      return;
    }

    if (canonicalPath === '/track-order') {
      setPage('track');
      setActiveCategory(null);
      setActiveProduct(null);
      setCartOpen(false);
      return;
    }

    if (canonicalPath === '/checkout') {
      setPage('checkout');
      setCartOpen(false);
      return;
    }

    if (canonicalPath === '/order-success') {
      setPage('success');
      setCartOpen(false);
      return;
    }

    if (canonicalPath === '/cart') {
      setPage('home');
      setCartOpen(true);
      return;
    }

    // Unknown URLs return to the home page instead of leaving a blank screen.
    pushPath('/', true);
    setProducts(productList);
    setPage('home');
    setActiveCategory(null);
    setActiveProduct(null);
    setCartOpen(false);
  }

  async function openCategory(category: Category) {
    await showCategory(category, true);
  }

  function openProduct(product: Product) {
    routeRequestRef.current += 1;
    const parentCategory = categories.find(
      (category) => category.name.trim().toLowerCase() === product.category.trim().toLowerCase()
    ) || activeCategory;

    setActiveCategory(parentCategory || null);
    setActiveProduct(product);
    setCartOpen(false);
    pushPath(productPath(product));
    setPage('product');
  }

  function navigatePath(path: string, replace = false) {
    pushPath(path, replace);
    void handleLocation(path);
  }

  function changeAdminTab(tab: string) {
    const slugByTab: Record<string, string> = {
      Dashboard: 'dashboard',
      Products: 'products',
      Categories: 'categories',
      'Product Types': 'product-types',
      Orders: 'orders',
      Settings: 'settings',
      Login: 'login',
    };

    setAdminTab(tab === 'Login' ? 'Dashboard' : tab);
    const slug = slugByTab[tab] || 'dashboard';
    const path = slug === 'dashboard' ? '/admin' : `/admin/${slug}`;
    pushPath(path);
  }

  /*
   * Header navigation
   */
  async function handleNavigation(target: string) {
    if (target === 'home') {
      navigatePath('/');
      return;
    }

    if (target === 'track') {
      navigatePath('/track-order');
      return;
    }

    if (target === 'admin') {
      navigatePath('/admin');
      return;
    }

    if (target === 'wishlist') {
      setToast('Wishlist is coming soon.');
      setTimeout(() => setToast(''), 2200);
      return;
    }

    if (target === 'account') {
      setToast('Account page is coming soon.');
      setTimeout(() => setToast(''), 2200);
      return;
    }

    const categoryByTarget: Record<string, string> = {
      shop: 'iPhones',
      tempered: 'Tempered Glass',
      covers: 'Back Covers',
      accessories: 'Accessories',
      chargers: 'Chargers',
      camera: 'Camera Lens Protectors',
      cameraLens: 'Camera Lens Protectors',
    };

    const categoryName = categoryByTarget[target];
    if (categoryName) {
      const category = findCategory(categoryName);

      if (category) {
        await openCategory(category);
      } else if (target === 'accessories') {
        const loadedProducts = await api.products().catch(() => []);
        setAllProducts(loadedProducts);
        setProducts(loadedProducts);
        setActiveCategory(null);
        setSelectedType('');
        setSelectedModel('');
        pushPath('/accessories');
        void handleLocation('/accessories', categories, loadedProducts);
      } else {
        setToast(`${categoryName} category is not available yet.`);
        setTimeout(() => setToast(''), 2200);
      }
      return;
    }

    setToast('This page is not available yet.');
    setTimeout(() => setToast(''), 2200);
  }

  /*
   * Filter products by Product Type
   */
  async function filterType(
    type: string
  ) {
    if (!activeCategory) return;

    setSelectedType(type);

    let query =
      `?category=${encodeURIComponent(
        activeCategory.name
      )}`;

    if (type) {
      query +=
        `&type=${encodeURIComponent(type)}`;
    }

    if (selectedModel) {
      query +=
        `&model=${encodeURIComponent(
          selectedModel
        )}`;
    }

    const filteredProducts =
      await api
        .products(query)
        .catch(() => []);

    setProducts(filteredProducts);
  }

  /*
   * Filter products by compatible iPhone model
   */
  async function filterModel(
    model: string
  ) {
    setSelectedModel(model);

    if (!activeCategory) return;

    let query =
      `?category=${encodeURIComponent(
        activeCategory.name
      )}`;

    if (selectedType) {
      query +=
        `&type=${encodeURIComponent(
          selectedType
        )}`;
    }

    if (model) {
      query +=
        `&model=${encodeURIComponent(model)}`;
    }

    const filteredProducts =
      await api
        .products(query)
        .catch(() => []);

    setProducts(filteredProducts);
  }

  /*
   * Add product to cart
   */
  function addToCart(product: Product) {
    if (product.stock <= 0) {
      setToast(
        `${product.name} is out of stock`
      );

      setTimeout(
        () => setToast(''),
        2200
      );

      return;
    }

    if (window.location.pathname !== '/cart') {
      setCartReturnPath(window.location.pathname || '/');
      pushPath('/cart');
    }

    setCart((currentCart) => {
      const existingItem =
        currentCart.find(
          (item) =>
            item.product.id === product.id
        );

      if (existingItem) {
        return currentCart.map((item) =>
          item.product.id === product.id
            ? {
                ...item,
                quantity: Math.min(
                  item.quantity + 1,
                  product.stock
                ),
              }
            : item
        );
      }

      return [
        ...currentCart,
        {
          product,
          quantity: 1,
        },
      ];
    });

    setCartOpen(true);

    setToast(
      `${product.name} added to cart`
    );

    setTimeout(
      () => setToast(''),
      2200
    );
  }

  /*
   * Change cart quantity
   */
  function changeQty(
    id: string,
    delta: number
  ) {
    setCart((currentCart) =>
      currentCart
        .map((item) => {
          if (item.product.id !== id) {
            return item;
          }

          const newQuantity =
            Math.max(
              0,
              Math.min(
                item.quantity + delta,
                item.product.stock
              )
            );

          return {
            ...item,
            quantity: newQuantity,
          };
        })
        .filter(
          (item) =>
            item.quantity > 0
        )
    );
  }

  /*
   * Cart total
   */
  const cartTotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum +
          (item.product.discountPrice ??
            item.product.price) *
            item.quantity,
        0
      ),
    [cart]
  );

  /*
   * Place order
   */
  async function placeOrder(
    order: Order
  ) {
    try {
      const response =
        await api.placeOrder(order);

      setCart([]);
      setCartOpen(false);
      setActiveProduct(null);

      navigatePath('/order-success');

      (
        window as Window & {
          __lastOrder?: Order;
        }
      ).__lastOrder = response;
    } catch (error) {
      console.error(
        'Failed to place order:',
        error
      );

      setToast(
        'Failed to place order. Please try again.'
      );

      setTimeout(
        () => setToast(''),
        2500
      );
    }
  }

  /*
   * Admin page
   */
  if (page === 'admin') {
    return (
      <Admin
        initialTab={adminTab}
        onTabChange={changeAdminTab}
      />
    );
  }

  /*
   * Loading page
   */
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader-orb">
          i
        </div>

        <span>
          Preparing iNexa…
        </span>
      </div>
    );
  }

  /*
   * MAIN APPLICATION
   */
  return (
    <div className="app">

      <Header
        cartCount={cart.reduce(
          (s: number, i: CartItem) =>
            s + i.quantity,
          0
        )}
        onCart={() => {
          if (window.location.pathname !== '/cart') {
            setCartReturnPath(window.location.pathname || '/');
          }
          pushPath('/cart');
          setCartOpen(true);
        }}
        onNavigate={handleNavigation}
        products={allProducts}
        onProductSearch={(product) => {
          openProduct(product);
        }}
      />

      <div className="page-wrap">

        {/* HOME */}
        {page === 'home' && (
          <Home
            categories={categories}
            products={allProducts}
            settings={settings}
            onCategory={openCategory}
            onOpen={openProduct}
            onAdd={addToCart}
          />
        )}

        {/* SHOP */}
        {page === 'shop' &&
          activeCategory && (
            <Shop
              category={activeCategory}
              types={types}
              products={products}
              onType={filterType}
              onModel={filterModel}
              onOpen={openProduct}
              onAdd={addToCart}
              onBack={() => navigatePath('/')}
            />
          )}

        {/* SHOP FALLBACK */}
        {page === 'shop' &&
          !activeCategory && (
            <main className="section">
              <div className="section-head">
                <div>
                  <span className="eyebrow">
                    Shop
                  </span>

                  <h2>
                    All accessories.
                  </h2>
                </div>
              </div>

              <div className="product-grid">
                {products.map(
                  (product) => (
                    <div
                      key={
                        product.id
                      }
                    >
                      <button
                        className="product-card-link"
                        onClick={() => openProduct(product)}
                      >
                        <ProductPagePreview
                          product={
                            product
                          }
                        />
                      </button>
                    </div>
                  )
                )}
              </div>
            </main>
          )}

        {/* PRODUCT */}
        {page === 'product' &&
          activeProduct && (
            <ProductPage
              product={activeProduct}
              onBack={() => navigatePath(activeCategory ? `/${categoryPathSlug(activeCategory)}` : '/')}
              onAdd={addToCart}
            />
          )}

        {/* CHECKOUT */}
        {page === 'checkout' && (
          <Checkout
            items={cart}
            total={cartTotal}
            onBack={() => navigatePath('/cart')}
            onPlace={placeOrder}
          />
        )}

        {/* TRACK ORDER */}
        {page === 'track' && (
          <Track
            onBack={() => navigatePath('/')}
          />
        )}

        {/* SUCCESS */}
        {page === 'success' && (
          <main className="success-page">

            <div className="success-ring">
              <span>✓</span>
            </div>

            <span className="eyebrow">
              Thank you
            </span>

            <h1>
              Order placed
              <br />
              <em>
                successfully.
              </em>
            </h1>

            <p>
              Your order has been received.
              We'll update you when it ships.
            </p>

            <button
              className="primary"
              onClick={() => navigatePath('/track-order')}
            >
              Track my order
            </button>

            <button
              className="ghost"
              onClick={() => navigatePath('/')}
            >
              Continue shopping
            </button>

          </main>
        )}

      </div>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="site-footer-inner">
          <span className="site-footer-copyright">
            © {new Date().getFullYear()} PEARLX
          </span>

          <span className="site-footer-tagline">
            THE PEARL OF MOBILE TECHNOLOGY
          </span>
        </div>
      </footer>

      {/* CART DRAWER */}
      {cartOpen && (
        <CartDrawer
          items={cart}
          onClose={() => {
            setCartOpen(false);
            if (window.location.pathname === '/cart') {
              navigatePath(cartReturnPath || '/', true);
            }
          }}
          onChange={
            changeQty
          }
          onCheckout={() => {
            setCartOpen(false);
            navigatePath('/checkout');
          }}
        />
      )}

      {/* TOAST */}
      {toast && (
        <div className="toast">
          <span>✓</span>
          {toast}
        </div>
      )}

    </div>
  );
}

/*
 * Small preview component used only when
 * "Accessories" does not have its own category.
 *
 * This avoids changing the existing ProductCard
 * component while keeping the fallback functional.
 */
function ProductPagePreview({
  product,
}: {
  product: Product;
}) {
  const price =
    product.discountPrice ??
    product.price;

  return (
    <div className="product-card">
      <div className="product-image">
        <img
          src={product.images?.[0]}
          alt={product.name}
        />
      </div>

      <div className="product-info">
        <span className="eyebrow">
          {product.brand ||
            product.category}
        </span>

        <h3>
          {product.name}
        </h3>

        <strong>
          Rs. {price.toLocaleString()}
        </strong>
      </div>
    </div>
  );
}