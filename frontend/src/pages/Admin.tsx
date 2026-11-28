import { useEffect, useMemo, useState } from 'react';
import {
  Boxes,
  Check,
  Image as ImageIcon,
  LayoutDashboard,
  Package,
  Plus,
  Save,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

import { api } from '../services/api';

import type {
  Category,
  Product,
  ProductType,
  WebsiteSettings,
} from '../types';

type Auth = {
  user: string;
  password: string;
};

const EMPTY_PRODUCT: Partial<Product> = {
  name: '',
  category: '',
  subcategory: '',
  brand: '',
  description: '',
  price: undefined,
  discountPrice: undefined,
  stock: undefined,
  images: [],
  productType: '',
  compatibleModels: [],
  colors: [],
  specifications: {},
  tags: [],
  sku: '',
  warranty: '',
  featured: false,
  bestSeller: false,
  newArrival: false,
  status: 'PUBLISHED',
  rating: 0,
  reviewCount: 0,
};

export default function Admin() {
  const [auth, setAuth] = useState<Auth | null>(null);

  const [user, setUser] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loginLoading, setLoginLoading] = useState(false);

  const [tab, setTab] = useState('Dashboard');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [types, setTypes] = useState<ProductType[]>([]);

  const [websiteSettings, setWebsiteSettings] =
    useState<WebsiteSettings | null>(null);

  const [showCategoryModal, setShowCategoryModal] =
    useState(false);

  const [editingCategoryId, setEditingCategoryId] =
    useState<string | null>(null);

  const [categoryForm, setCategoryForm] = useState<Partial<Category>>({
    name: '',
    slug: '',
    description: '',
    image: '',
    icon: '',
    active: true,
    displayOrder: 1,
  });

  const [uploadingCategoryImage, setUploadingCategoryImage] =
    useState(false);

  const [savingCategory, setSavingCategory] =
    useState(false);

  const [showProductModal, setShowProductModal] =
    useState(false);

  const [editingProductId, setEditingProductId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<Partial<Product>>(EMPTY_PRODUCT);

  const [uploadingProductImage, setUploadingProductImage] =
    useState(false);

  const [savingProduct, setSavingProduct] =
    useState(false);

  const [savingWebsite, setSavingWebsite] =
    useState(false);

  const [uploadingHero, setUploadingHero] =
    useState(false);


  const [modelInput, setModelInput] =
    useState('');

  const [colorInput, setColorInput] =
    useState('');

  async function load(a: Auth) {
    const [
      productData,
      categoryData,
      typeData,
      settingsData,
    ] = await Promise.all([
      api.admin.products(a),
      api.admin.categories(a),
      api.admin.types(a),
      api.websiteSettings(),
    ]);

    setProducts(productData);
    setCategories(categoryData);
    setTypes(typeData);
    setWebsiteSettings(settingsData);
  }

  async function login() {
    const nextAuth: Auth = {
      user,
      password,
    };

    try {
      setLoginLoading(true);

      await load(nextAuth);

      setAuth(nextAuth);
    } catch (error) {
      console.error(error);

      alert(
        'Admin login failed. Please check your username and password.'
      );
    } finally {
      setLoginLoading(false);
    }
  }

  useEffect(() => {
    if (!auth) return;

    load(auth).catch((error) => {
      console.error(error);
    });
  }, [tab, auth]);

  const availableTypes = useMemo(() => {
    if (!form.category) {
      return [];
    }

    return types
      .filter(
        (type) =>
          type.category.trim().toLowerCase() ===
          form.category?.trim().toLowerCase()
      )
      .sort(
        (a, b) =>
          (a.displayOrder ?? 0) -
          (b.displayOrder ?? 0)
      );
  }, [types, form.category]);

  const isIPhone = useMemo(() => {
    return (
      form.category?.trim().toLowerCase() ===
      'iphones'
    );
  }, [form.category]);

  const isTempered = useMemo(() => {
    return (
      form.category?.trim().toLowerCase() ===
      'tempered glass'
    );
  }, [form.category]);

  const isBackCover = useMemo(() => {
    return (
      form.category?.trim().toLowerCase() ===
      'back covers'
    );
  }, [form.category]);

  const isAccessory = useMemo(() => {
    const category =
      form.category?.trim().toLowerCase() || '';

    return (
      category.length > 0 &&
      !isIPhone &&
      !isTempered &&
      !isBackCover
    );
  }, [
    form.category,
    isIPhone,
    isTempered,
    isBackCover,
  ]);

  function skuToken(value: string) {
    return value
      .trim()
      .toUpperCase()
      .replace(/&/g, 'AND')
      .replace(/\+/g, 'PLUS')
      .replace(/[^A-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 18);
  }

  function getSkuCategoryCode(category: string) {
    const normalized = category.trim().toLowerCase();

    if (normalized === 'iphones') return 'IPH';
    if (normalized === 'tempered glass') return 'TG';
    if (normalized === 'back covers') return 'BC';

    const token = skuToken(category);
    return token || 'PRD';
  }

  function generateSkuBase(product: Partial<Product>) {
    const categoryCode = getSkuCategoryCode(
      product.category || ''
    );

    const model = product.specifications?.model || '';
    const storage = product.specifications?.storage || '';
    const condition = product.specifications?.condition || '';
    const color = product.colors?.[0] || '';
    const brand = product.brand || '';
    const productType = product.productType || '';
    const name = product.name || '';

    const parts: string[] = [categoryCode];

    if (model) {
      parts.push(skuToken(model));
    } else if (name) {
      parts.push(skuToken(name));
    }

    if (productType && !model) {
      parts.push(skuToken(productType));
    }

    if (brand && !model) {
      parts.push(skuToken(brand));
    }

    if (storage) {
      parts.push(skuToken(storage));
    }

    if (color) {
      parts.push(skuToken(color).slice(0, 8));
    }

    if (condition && condition !== 'Brand New') {
      parts.push(skuToken(condition).slice(0, 6));
    }

    const cleaned = parts.filter(Boolean);
    return cleaned.length > 0 ? cleaned.join('-') : 'PRD';
  }

  function generateUniqueSku(product: Partial<Product>) {
    const base = generateSkuBase(product);
    const existingSkus = new Set(
      products
        .filter((productItem) => productItem.id !== editingProductId)
        .map((productItem) => productItem.sku?.trim().toUpperCase())
        .filter(Boolean)
    );

    if (!existingSkus.has(`${base}-001`)) {
      return `${base}-001`;
    }

    let sequence = 2;

    while (existingSkus.has(`${base}-${String(sequence).padStart(3, '0')}`)) {
      sequence += 1;
    }

    return `${base}-${String(sequence).padStart(3, '0')}`;
  }

  function updateForm(
    changes: Partial<Product>
  ) {
    setForm((current) => ({
      ...current,
      ...changes,
    }));
  }

  function updateSpecification(
    key: string,
    value: string
  ) {
    setForm((current) => ({
      ...current,
      specifications: {
        ...(current.specifications || {}),
        [key]: value,
      },
    }));
  }

  function getSpecification(
    key: string
  ) {
    return (
      form.specifications?.[key] || ''
    );
  }

  function openAddProduct() {
    setEditingProductId(null);

    setForm({
      ...EMPTY_PRODUCT,
      images: [],
      specifications: {},
      compatibleModels: [],
      colors: [],
    });

    setModelInput('');
    setColorInput('');
    setShowProductModal(true);
  }

  function openEditProduct(
    product: Product
  ) {
    setEditingProductId(product.id);

    setForm({
      ...product,
      images: product.images || [],
      specifications:
        product.specifications || {},
      compatibleModels:
        product.compatibleModels || [],
      colors: product.colors || [],
    });

    setModelInput('');
    setColorInput('');
    setShowProductModal(true);
  }

  function closeProductModal() {
    setShowProductModal(false);
    setEditingProductId(null);

    setForm({
      ...EMPTY_PRODUCT,
      images: [],
      specifications: {},
      compatibleModels: [],
      colors: [],
    });

    setModelInput('');
    setColorInput('');
  }

  useEffect(() => {
    if (!showProductModal || editingProductId) return;

    const generatedSku = generateUniqueSku(form);

    setForm((current) => {
      if (current.sku === generatedSku) {
        return current;
      }

      return {
        ...current,
        sku: generatedSku,
      };
    });
  }, [
    showProductModal,
    editingProductId,
    form.category,
    form.name,
    form.brand,
    form.productType,
    form.colors,
    form.specifications?.model,
    form.specifications?.storage,
    form.specifications?.condition,
    products,
  ]);

  function addModel() {
    const model =
      modelInput.trim();

    if (!model) return;

    const currentModels =
      form.compatibleModels || [];

    const exists =
      currentModels.some(
        (item) =>
          item.toLowerCase() ===
          model.toLowerCase()
      );

    if (exists) {
      setModelInput('');
      return;
    }

    updateForm({
      compatibleModels: [
        ...currentModels,
        model,
      ],
    });

    setModelInput('');
  }

  function removeModel(
    model: string
  ) {
    updateForm({
      compatibleModels: (
        form.compatibleModels || []
      ).filter(
        (item) => item !== model
      ),
    });
  }

  function addColor() {
    const color =
      colorInput.trim();

    if (!color) return;

    const currentColors =
      form.colors || [];

    const exists =
      currentColors.some(
        (item) =>
          item.toLowerCase() ===
          color.toLowerCase()
      );

    if (exists) {
      setColorInput('');
      return;
    }

    updateForm({
      colors: [
        ...currentColors,
        color,
      ],
    });

    setColorInput('');
  }

  function removeColor(
    color: string
  ) {
    updateForm({
      colors: (
        form.colors || []
      ).filter(
        (item) => item !== color
      ),
    });
  }

  async function uploadProductImage(
    file: File
  ) {
    if (!auth) return;

    if (
      file.size >
      10 * 1024 * 1024
    ) {
      alert(
        'Image must be smaller than 10MB.'
      );
      return;
    }

    try {
      setUploadingProductImage(
        true
      );

      const result =
        await api.uploadImage(
          file,
          auth
        );

      const imageUrl =
        `http://localhost:8080${result.url}`;

      updateForm({
        images: [
          ...(form.images || []),
          imageUrl,
        ],
      });

      alert(
        'Product image uploaded successfully.'
      );
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : 'Image upload failed.'
      );
    } finally {
      setUploadingProductImage(
        false
      );
    }
  }

  function removeProductImage(
    index: number
  ) {
    updateForm({
      images: (
        form.images || []
      ).filter(
        (_, imageIndex) =>
          imageIndex !== index
      ),
    });
  }

  async function saveProduct() {
    if (!auth) return;

    if (!form.name?.trim()) {
      alert(
        'Please enter a product name.'
      );
      return;
    }

    if (!form.category?.trim()) {
      alert(
        'Please select a category.'
      );
      return;
    }

    if (
      form.price === undefined ||
      form.price === null ||
      form.price <= 0
    ) {
      alert(
        'Please enter a valid price.'
      );
      return;
    }

    if (
      form.stock === undefined ||
      form.stock === null ||
      form.stock < 0
    ) {
      alert(
        'Please enter valid stock.'
      );
      return;
    }

    if (
      !form.images ||
      form.images.length === 0
    ) {
      alert(
        'Please add at least one product image.'
      );
      return;
    }

    try {
      setSavingProduct(true);

      const cleanedForm:
        Partial<Product> = {
        ...form,
        name:
          form.name.trim(),
        category:
          form.category.trim(),
        brand:
          form.brand?.trim() || '',
        productType:
          form.productType?.trim() || '',
        description:
          form.description?.trim() || '',
        images:
          form.images || [],
        compatibleModels:
          form.compatibleModels || [],
        colors:
          form.colors || [],
        specifications:
          form.specifications || {},
        status:
          form.status ||
          'PUBLISHED',
      };

      if (editingProductId) {
        await api.admin.update(
          editingProductId,
          cleanedForm,
          auth
        );

        alert(
          'Product updated successfully.'
        );
      } else {
        await api.admin.create(
          cleanedForm,
          auth
        );

        alert(
          'Product published successfully.'
        );
      }

      closeProductModal();

      await load(auth);
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : editingProductId
            ? 'Failed to update product.'
            : 'Failed to create product.'
      );
    } finally {
      setSavingProduct(false);
    }
  }

  async function removeProduct(
    id: string
  ) {
    if (!auth) return;

    const confirmed =
      window.confirm(
        'Delete this product permanently?'
      );

    if (!confirmed) return;

    try {
      await api.admin.remove(
        id,
        auth
      );

      await load(auth);

      alert(
        'Product deleted successfully.'
      );
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : 'Failed to delete product.'
      );
    }
  }

  async function uploadHeroImage(file: File) {
    if (!auth || !websiteSettings) return;

    const isVideo = file.type.startsWith('video/');
    const mediaType: 'image' | 'video' = isVideo ? 'video' : 'image';
    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const allowedVideoTypes = ['video/mp4', 'video/webm'];

    if (
      isVideo
        ? !allowedVideoTypes.includes(file.type)
        : !allowedImageTypes.includes(file.type)
    ) {
      alert('Please select a JPG, PNG, WEBP, MP4 or WEBM file.');
      return;
    }

    const maxSize = isVideo
      ? 100 * 1024 * 1024
      : 10 * 1024 * 1024;

    if (file.size > maxSize) {
      alert(
        isVideo
          ? 'Video must be smaller than 100MB.'
          : 'Image must be smaller than 10MB.'
      );
      return;
    }

    try {
      setUploadingHero(true);

      const result = await api.uploadMedia(file, auth);
      const mediaUrl = `http://localhost:8080${result.url}`;

      setWebsiteSettings({
        ...websiteSettings,
        heroImage: mediaUrl,
        heroMediaType: mediaType,
      });

      alert(
        `${isVideo ? 'Hero video' : 'Hero image'} uploaded successfully. Click Save changes to publish it.`
      );
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : 'Hero media upload failed.'
      );
    } finally {
      setUploadingHero(false);
    }
  }

  function makeSlug(value: string) {
    return value
      .trim()
      .toLowerCase()
      .replace(/&/g, 'and')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function openAddCategory() {
    setEditingCategoryId(null);
    setCategoryForm({
      name: '',
      slug: '',
      description: '',
      image: '',
      icon: '',
      active: true,
      displayOrder: categories.length + 1,
    });
    setShowCategoryModal(true);
  }

  function openEditCategory(category: Category) {
    setEditingCategoryId(category.id);
    setCategoryForm({
      ...category,
      image: category.image || '',
      icon: category.icon || '',
    });
    setShowCategoryModal(true);
  }

  function closeCategoryModal() {
    setShowCategoryModal(false);
    setEditingCategoryId(null);
    setCategoryForm({
      name: '',
      slug: '',
      description: '',
      image: '',
      icon: '',
      active: true,
      displayOrder: 1,
    });
  }

  async function uploadCategoryImage(file: File) {
    if (!auth) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('Image must be smaller than 10MB.');
      return;
    }

    try {
      setUploadingCategoryImage(true);
      const result = await api.uploadImage(file, auth);
      setCategoryForm((current) => ({
        ...current,
        image: `http://localhost:8080${result.url}`,
      }));
      alert('Category image uploaded successfully.');
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : 'Category image upload failed.'
      );
    } finally {
      setUploadingCategoryImage(false);
    }
  }

  async function saveCategory() {
    if (!auth) return;

    const name = categoryForm.name?.trim() || '';
    if (!name) {
      alert('Please enter a category name.');
      return;
    }

    const slug = categoryForm.slug?.trim() || makeSlug(name);
    if (!slug) {
      alert('Please enter a valid category slug.');
      return;
    }

    try {
      setSavingCategory(true);

      const payload: Partial<Category> = {
        ...categoryForm,
        name,
        slug,
        description: categoryForm.description?.trim() || '',
        image: categoryForm.image?.trim() || '',
        icon: categoryForm.icon?.trim() || '',
        active: categoryForm.active ?? true,
        displayOrder: Number(categoryForm.displayOrder) || 1,
      };

      if (editingCategoryId) {
        await api.admin.updateCategory(editingCategoryId, payload, auth);
        alert('Category updated successfully.');
      } else {
        await api.admin.createCategory(payload, auth);
        alert('Category added successfully.');
      }

      closeCategoryModal();
      await load(auth);
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : editingCategoryId
            ? 'Failed to update category.'
            : 'Failed to create category.'
      );
    } finally {
      setSavingCategory(false);
    }
  }

  async function removeCategory(id: string) {
    if (!auth) return;

    const confirmed = window.confirm(
      'Delete this category permanently? Products using this category will not be automatically reassigned.'
    );

    if (!confirmed) return;

    try {
      await api.admin.removeCategory(id, auth);
      await load(auth);
      alert('Category deleted successfully.');
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : 'Failed to delete category.'
      );
    }
  }

  async function saveWebsiteSettings() {
    if (
      !auth ||
      !websiteSettings
    ) {
      return;
    }

    try {uploadHeroImage
      setSavingWebsite(true);

      const updated =
        await api.admin.updateWebsiteSettings(
          websiteSettings,
          auth
        );

      setWebsiteSettings(
        updated
      );

      alert(
        'Homepage settings saved successfully.'
      );
    } catch (error) {
      console.error(error);

      alert(
        error instanceof Error
          ? error.message
          : 'Failed to save homepage settings.'
      );
    } finally {
      setSavingWebsite(false);
    }
  }

  if (!auth) {
    return (
      <main className="admin-login">
        <div className="login-card">

          <span className="logo">
            <span className="logo-mark">
              P
            </span>
            EARLX
          </span>

          <span className="eyebrow">
            Admin console
          </span>

          <h1>
            Welcome back.
          </h1>

          <p>
            Manage products,
            inventory, categories
            and website content.
          </p>

          <input
            value={user}
            onChange={(event) =>
              setUser(
                event.target.value
              )
            }
            placeholder="Username"
          />

          <input
            value={password}
            onChange={(event) =>
              setPassword(
                event.target.value
              )
            }
            type="password"
            placeholder="Password"
          />

          <button
            type="button"
            className="primary wide"
            onClick={login}
            disabled={
              loginLoading
            }
          >
            {loginLoading
              ? 'Signing in...'
              : 'Sign in'}
          </button>

          <small>
            Demo: admin / admin123
          </small>

        </div>
      </main>
    );
  }

  return (
    <div className="admin-shell">

      {/* ============================== */}
      {/* SIDEBAR */}
      {/* ============================== */}

      <aside className="admin-side">

        <div className="logo">
          <span className="logo-mark">
            P
          </span>
          EARLX
        </div>

        <span className="eyebrow">
          Control room
        </span>

        {[
          'Dashboard',
          'Products',
          'Categories',
          'Product Types',
          'Orders',
          'Settings',
        ].map((item) => (
          <button
            type="button"
            key={item}
            className={
              tab === item
                ? 'active'
                : ''
            }
            onClick={() =>
              setTab(item)
            }
          >

            {item ===
              'Dashboard' && (
              <LayoutDashboard
                size={17}
              />
            )}

            {item ===
              'Products' && (
              <Package
                size={17}
              />
            )}

            {item ===
              'Categories' && (
              <Tag
                size={17}
              />
            )}

            {item ===
              'Product Types' && (
              <Boxes
                size={17}
              />
            )}

            {item ===
              'Orders' && (
              <ShoppingBag
                size={17}
              />
            )}

            {item ===
              'Settings' && (
              <Settings
                size={17}
              />
            )}

            {item}

          </button>
        ))}

        <button
          type="button"
          className="logout"
          onClick={() =>
            setAuth(null)
          }
        >
          Sign out
        </button>

      </aside>

      {/* ============================== */}
      {/* CONTENT */}
      {/* ============================== */}

      <section className="admin-content">

        {/* ============================ */}
        {/* DASHBOARD */}
        {/* ============================ */}

        {tab ===
          'Dashboard' && (
          <>
            <div className="admin-head">

              <div>
                <span className="eyebrow">
                  Overview
                </span>

                <h1>
                  Store dashboard
                </h1>
              </div>

            </div>

            <div className="stats">

              <div>
                <span>
                  Total products
                </span>

                <strong>
                  {products.length}
                </strong>
              </div>

              <div>
                <span>
                  Published
                </span>

                <strong>
                  {
                    products.filter(
                      (product) =>
                        product.status ===
                        'PUBLISHED'
                    ).length
                  }
                </strong>
              </div>

              <div>
                <span>
                  Low stock
                </span>

                <strong>
                  {
                    products.filter(
                      (product) =>
                        product.stock <=
                        3
                    ).length
                  }
                </strong>
              </div>

              <div>
                <span>
                  Out of stock
                </span>

                <strong>
                  {
                    products.filter(
                      (product) =>
                        product.stock ===
                        0
                    ).length
                  }
                </strong>
              </div>

            </div>

            <div className="admin-panel">

              <h2>
                Dynamic shopping system
              </h2>

              <p>
                Categories and product
                types are loaded from
                MongoDB. Products can be
                assigned to compatible
                iPhone models for Smart Fit.
              </p>

              <div className="mini-list">

                {categories.map(
                  (category) => (
                    <span
                      key={category.id}
                    >
                      {category.icon ||
                        '•'}{' '}
                      {
                        category.name
                      }
                    </span>
                  )
                )}

              </div>

            </div>
          </>
        )}

        {/* ============================ */}
        {/* PRODUCTS */}
        {/* ============================ */}

        {tab ===
          'Products' && (
          <>
            <div className="admin-head">

              <div>
                <span className="eyebrow">
                  Catalog
                </span>

                <h1>
                  Products
                </h1>
              </div>

              <button
                type="button"
                className="primary"
                onClick={
                  openAddProduct
                }
              >
                <Plus
                  size={18}
                />
                Add product
              </button>

            </div>

            <div className="admin-panel table-wrap">

              <table>

                <thead>
                  <tr>
                    <th>
                      Product
                    </th>

                    <th>
                      Category
                    </th>

                    <th>
                      Price
                    </th>

                    <th>
                      Stock
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {products.map(
                    (product) => (
                      <tr
                        key={
                          product.id
                        }
                      >

                        <td>
                          <div className="table-product">

                            <img
                              src={
                                product
                                  .images?.[0]
                              }
                              alt={
                                product.name
                              }
                            />

                            <span>

                              <strong>
                                {
                                  product.name
                                }
                              </strong>

                              <small>
                                {
                                  product.brand
                                }
                              </small>

                            </span>

                          </div>
                        </td>

                        <td>
                          {
                            product.category
                          }
                        </td>

                        <td>
                          Rs.{' '}
                          {(
                            product.discountPrice ??
                            product.price
                          ).toLocaleString()}
                        </td>

                        <td>
                          {
                            product.stock
                          }
                        </td>

                        <td>
                          <span className="status">
                            {
                              product.status
                            }
                          </span>
                        </td>

                        <td>

                          <div className="product-actions">

                            <button
                              type="button"
                              className="icon-btn edit"
                              onClick={() =>
                                openEditProduct(
                                  product
                                )
                              }
                              title="Edit product"
                              aria-label="Edit product"
                            >
                              ✏️
                            </button>

                            <button
                              type="button"
                              className="icon-btn danger"
                              onClick={() =>
                                removeProduct(
                                  product.id
                                )
                              }
                              title="Delete product"
                              aria-label="Delete product"
                            >
                              <Trash2
                                size={16}
                              />
                            </button>

                          </div>

                        </td>

                      </tr>
                    )
                  )}

                </tbody>

              </table>

            </div>
          </>
        )}

        {/* ============================ */}
        {/* CATEGORIES */}
        {/* ============================ */}

        {tab ===
          'Categories' && (
          <>
            <div className="admin-head">
              <div>
                <span className="eyebrow">Management</span>
                <h1>Categories</h1>
                <p className="muted">Add, edit, delete and manage category images directly from the admin panel.</p>
              </div>

              <button
                type="button"
                className="primary"
                onClick={openAddCategory}
              >
                <Plus size={18} />
                Add category
              </button>
            </div>

            <div className="category-admin-grid">
              {categories.map((category) => (
                <article className="category-admin-card" key={category.id}>
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="category-admin-image"
                    />
                  ) : (
                    <div className="category-admin-image-placeholder">
                      {category.icon || '✦'}
                    </div>
                  )}

                  <div className="category-admin-body">
                    <div className="category-admin-top">
                      <div className="category-admin-title">
                        <div className="category-admin-icon">
                          {category.icon || '✦'}
                        </div>
                        <div>
                          <h3>{category.name}</h3>
                          <div className="category-admin-slug">/{category.slug}</div>
                        </div>
                      </div>
                    </div>

                    <p className="category-admin-description">
                      {category.description || 'No description added.'}
                    </p>

                    <div className="category-admin-meta">
                      <span className={category.active ? 'category-meta-pill active' : 'category-meta-pill inactive'}>
                        {category.active ? 'Active' : 'Hidden'}
                      </span>
                      <span className="category-meta-pill">Order {category.displayOrder}</span>
                    </div>

                    <div className="category-admin-actions">
                      <button
                        type="button"
                        className="category-edit-btn"
                        onClick={() => openEditCategory(category)}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        type="button"
                        className="category-delete-btn"
                        onClick={() => removeCategory(category.id)}
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {categories.length === 0 && (
              <div className="category-empty">
                No categories available. Add your first category.
              </div>
            )}
          </>
        )}

        {/* ============================ */}
        {/* PRODUCT TYPES */}
        {/* ============================ */}

        {tab ===
          'Product Types' && (
          <SimpleAdmin
            title="Product Types"
            items={types.map(
              (type) =>
                `${type.category} · ${type.name}`
            )}
          />
        )}

        {/* ============================ */}
        {/* ORDERS */}
        {/* ============================ */}

        {tab ===
          'Orders' && (
          <SimpleAdmin
            title="Orders"
            items={[
              'Orders API is available. A full order management table can be connected here.',
            ]}
          />
        )}

        {/* ============================ */}
        {/* SETTINGS */}
        {/* ============================ */}

        {tab ===
          'Settings' && (
          <div>

            <div className="admin-head">

              <div>

                <span className="eyebrow">
                  Website
                </span>

                <h1>
                  Homepage
                </h1>

              </div>

              <button
                type="button"
                className="primary"
                onClick={
                  saveWebsiteSettings
                }
                disabled={
                  savingWebsite ||
                  !websiteSettings
                }
              >
                <Save
                  size={17}
                />

                {savingWebsite
                  ? 'Saving...'
                  : 'Save changes'}
              </button>

            </div>

            {websiteSettings ? (
              <div className="admin-panel website-settings-panel">

                <div className="settings-section">

                  <div className="settings-title">

                    <ImageIcon
                      size={18}
                    />

                    <div>

                      <h2>
                        Hero section
                      </h2>

                      <p>
                        Control the main
                        homepage hero without
                        changing React code.
                      </p>

                    </div>

                  </div>

                  {/* HERO IMAGE */}

                  <div className="image-manager">

                    <label>
                      Hero Image URL

                      <input
                        value={
                          websiteSettings.heroImage
                        }
                        onChange={(event) =>
                          setWebsiteSettings({
                            ...websiteSettings,
                            heroImage:
                              event.target
                                .value,
                          })
                        }
                        placeholder="https://example.com/phone.png"
                      />
                    </label>

                    <div className="image-or">
                      <span>
                        OR
                      </span>
                    </div>

                    <div className="upload-box">

                      <label className="upload-button">

                        <Upload
                          size={18}
                        />

                        {uploadingHero
                          ? 'Uploading...'
                          : 'Choose Image or Video'}

                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
                          hidden
                          disabled={
                            uploadingHero
                          }
                          onChange={(
                            event
                          ) => {
                            const file =
                              event.target
                                .files?.[0];

                            if (!file)
                              return;

                            uploadHeroImage(
                              file
                            );

                            event.target.value =
                              '';
                          }}
                        />

                      </label>

                      <p>
                        Images: JPG, PNG, WEBP | Videos: MP4, WEBM
                      </p>

                      <small>
                        Maximum file size: Images 10MB | Videos 100MB
                      </small>

                    </div>

                    {websiteSettings.heroImage && (
                      <div className="hero-preview">
                        {websiteSettings.heroMediaType === 'video' ? (
                          <video
                            src={websiteSettings.heroImage}
                            controls
                            muted
                            loop
                            playsInline
                          />
                        ) : (
                          <img
                            src={websiteSettings.heroImage}
                            alt="Hero preview"
                          />
                        )}
                      </div>
                    )}

                  </div>

                  {/* BADGE */}

                  <label>
                    Hero Badge

                    <input
                      value={
                        websiteSettings.heroBadge
                      }
                      onChange={(event) =>
                        setWebsiteSettings({
                          ...websiteSettings,
                          heroBadge:
                            event.target
                              .value,
                        })
                      }
                    />
                  </label>

                  {/* TITLE */}

                  <label>
                    Hero Title

                    <input
                      value={
                        websiteSettings.heroTitle
                      }
                      onChange={(event) =>
                        setWebsiteSettings({
                          ...websiteSettings,
                          heroTitle:
                            event.target
                              .value,
                        })
                      }
                    />
                  </label>

                  {/* SUBTITLE */}

                  <label>
                    Hero Subtitle

                    <input
                      value={
                        websiteSettings.heroSubtitle
                      }
                      onChange={(event) =>
                        setWebsiteSettings({
                          ...websiteSettings,
                          heroSubtitle:
                            event.target
                              .value,
                        })
                      }
                    />
                  </label>

                  {/* DESCRIPTION */}

                  <label>
                    Hero Description

                    <textarea
                      value={
                        websiteSettings.heroDescription
                      }
                      onChange={(event) =>
                        setWebsiteSettings({
                          ...websiteSettings,
                          heroDescription:
                            event.target
                              .value,
                        })
                      }
                      rows={4}
                    />
                  </label>

                  {/* HERO BUTTONS */}

                  <div className="settings-grid">

                    <label>
                      Button 1

                      <input
                        value={
                          websiteSettings.heroButton1Text
                        }
                        onChange={(event) =>
                          setWebsiteSettings({
                            ...websiteSettings,
                            heroButton1Text:
                              event.target
                                .value,
                          })
                        }
                      />
                    </label>

                    <label>
                      Button 2

                      <input
                        value={
                          websiteSettings.heroButton2Text
                        }
                        onChange={(event) =>
                          setWebsiteSettings({
                            ...websiteSettings,
                            heroButton2Text:
                              event.target
                                .value,
                          })
                        }
                      />
                    </label>

                  </div>

                </div>

              </div>
            ) : (
              <div className="admin-panel">
                <p>
                  Website settings are
                  loading...
                </p>
              </div>
            )}

          </div>
        )}

      </section>

      {/* ================================= */}
      {/* ADD / EDIT CATEGORY MODAL */}
      {/* ================================= */}

      {showCategoryModal && (
        <div
          className="category-modal-overlay"
          onClick={closeCategoryModal}
        >
          <div
            className="category-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="category-modal-head">
              <div>
                <span className="eyebrow">Management</span>
                <h2>{editingCategoryId ? 'Edit category' : 'Add category'}</h2>
                <p>Manage the category details shown across the store.</p>
              </div>
              <button
                type="button"
                className="category-modal-close"
                onClick={closeCategoryModal}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="category-form">
              <div className="category-form-grid">
                <label>
                  Category name
                  <input
                    value={categoryForm.name || ''}
                    onChange={(event) =>
                      setCategoryForm((current) => ({
                        ...current,
                        name: event.target.value,
                        slug: editingCategoryId ? current.slug : makeSlug(event.target.value),
                      }))
                    }
                    placeholder="Accessories"
                  />
                </label>

                <label>
                  Slug
                  <input
                    value={categoryForm.slug || ''}
                    onChange={(event) =>
                      setCategoryForm((current) => ({
                        ...current,
                        slug: makeSlug(event.target.value),
                      }))
                    }
                    placeholder="accessories"
                  />
                </label>

                <label className="full">
                  Description
                  <textarea
                    value={categoryForm.description || ''}
                    onChange={(event) =>
                      setCategoryForm((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Essential accessories for your iPhone."
                  />
                </label>

                <label>
                  Icon / emoji
                  <input
                    value={categoryForm.icon || ''}
                    onChange={(event) =>
                      setCategoryForm((current) => ({
                        ...current,
                        icon: event.target.value,
                      }))
                    }
                    placeholder="✨"
                  />
                </label>

                <label>
                  Display order
                  <input
                    type="number"
                    min="1"
                    value={categoryForm.displayOrder ?? 1}
                    onChange={(event) =>
                      setCategoryForm((current) => ({
                        ...current,
                        displayOrder: Number(event.target.value) || 1,
                      }))
                    }
                  />
                </label>

                <label>
                  Image URL
                  <input
                    value={categoryForm.image || ''}
                    onChange={(event) =>
                      setCategoryForm((current) => ({
                        ...current,
                        image: event.target.value,
                      }))
                    }
                    placeholder="https://example.com/category.jpg"
                  />
                </label>

                <div>
                  <span className="eyebrow">Upload image</span>
                  <div className="category-upload-box">
                    <label className="category-upload-label">
                      <Upload size={16} />
                      {uploadingCategoryImage ? 'Uploading...' : 'Choose Image'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        hidden
                        disabled={uploadingCategoryImage}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) uploadCategoryImage(file);
                          event.target.value = '';
                        }}
                      />
                    </label>
                    <small>JPG, PNG or WEBP · Maximum 10MB</small>
                  </div>
                </div>

                <label>
                  Status
                  <select
                    value={categoryForm.active ? 'ACTIVE' : 'HIDDEN'}
                    onChange={(event) =>
                      setCategoryForm((current) => ({
                        ...current,
                        active: event.target.value === 'ACTIVE',
                      }))
                    }
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="HIDDEN">Hidden</option>
                  </select>
                </label>

                {categoryForm.image && (
                  <div className="category-image-preview" style={{ gridColumn: '1 / -1' }}>
                    <img src={categoryForm.image} alt="Category preview" />
                  </div>
                )}
              </div>

              <div className="category-form-footer">
                <button
                  type="button"
                  className="category-cancel-btn"
                  onClick={closeCategoryModal}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="category-save-btn"
                  onClick={saveCategory}
                  disabled={savingCategory || uploadingCategoryImage}
                >
                  {savingCategory
                    ? 'Saving...'
                    : editingCategoryId
                      ? 'Save changes'
                      : 'Add category'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================= */}
      {/* ADD / EDIT PRODUCT MODAL */}
      {/* ================================= */}

      {showProductModal && (
        <div
          className="modal-overlay"
          onClick={
            closeProductModal
          }
        >
          <div
            className="modal product-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            {/* MODAL HEADER */}

            <div className="modal-head">

              <div>

                <span className="eyebrow">
                  Catalog
                </span>

                <h2>
                  {editingProductId
                    ? 'Edit product'
                    : 'Add product'}
                </h2>

              </div>

              <button
                type="button"
                onClick={
                  closeProductModal
                }
                aria-label="Close"
              >
                <X />
              </button>

            </div>

            {/* BASIC INFORMATION */}

            <div className="form-section">

              <div className="form-section-title">

                <h3>
                  Basic information
                </h3>

              </div>

              <label>
                Product name

                <input
                  type="text"
                  value={
                    form.name || ''
                  }
                  onChange={(event) =>
                    updateForm({
                      name:
                        event.target
                          .value,
                    })
                  }
                  placeholder="e.g. iPhone 13"
                />
              </label>

              <label>
                Category

                <select
                  value={
                    form.category || ''
                  }
                  onChange={(event) => {

                    const category =
                      event.target
                        .value;

                    updateForm({
                      category,
                      productType:
                        '',
                      compatibleModels:
                        [],
                      colors: [],
                    });

                    setModelInput('');
                    setColorInput('');
                  }}
                >
                  <option value="">
                    Select category
                  </option>

                  {categories.map(
                    (category) => (
                      <option
                        key={
                          category.id
                        }
                        value={
                          category.name
                        }
                      >
                        {
                          category.name
                        }
                      </option>
                    )
                  )}
                </select>
              </label>

              <label>
                Product type

                <select
                  value={
                    form.productType ||
                    ''
                  }
                  onChange={(event) =>
                    updateForm({
                      productType:
                        event.target
                          .value,
                    })
                  }
                  disabled={
                    availableTypes.length ===
                    0
                  }
                >
                  <option value="">
                    {availableTypes.length >
                    0
                      ? 'Select product type'
                      : 'No product types available'}
                  </option>

                  {availableTypes.map(
                    (type) => (
                      <option
                        key={type.id}
                        value={
                          type.name
                        }
                      >
                        {type.name}
                      </option>
                    )
                  )}
                </select>
              </label>

              <label>
                Brand

                <input
                  type="text"
                  value={
                    form.brand || ''
                  }
                  onChange={(event) =>
                    updateForm({
                      brand:
                        event.target
                          .value,
                    })
                  }
                  placeholder="Apple, ESR, Spigen, Anker..."
                />
              </label>

              <label>
                Description

                <textarea
                  rows={4}
                  value={
                    form.description ||
                    ''
                  }
                  onChange={(event) =>
                    updateForm({
                      description:
                        event.target
                          .value,
                    })
                  }
                  placeholder="Describe this product..."
                />
              </label>

            </div>

            {/* IPHONE */}

            {isIPhone && (
              <div className="form-section category-specific">

                <div className="form-section-title">

                  <div>

                    <span className="eyebrow">
                      iPhone
                    </span>

                    <h3>
                      Device details
                    </h3>

                  </div>

                </div>

                <label>
                  Model

                  <input
                    type="text"
                    value={
                      getSpecification(
                        'model'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'model',
                        event.target
                          .value
                      )
                    }
                    placeholder="iPhone 13"
                  />
                </label>

                <label>
                  Storage

                  <select
                    value={
                      getSpecification(
                        'storage'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'storage',
                        event.target
                          .value
                      )
                    }
                  >
                    <option value="">
                      Select storage
                    </option>

                    <option>
                      64GB
                    </option>

                    <option>
                      128GB
                    </option>

                    <option>
                      256GB
                    </option>

                    <option>
                      512GB
                    </option>

                    <option>
                      1TB
                    </option>
                  </select>
                </label>

                <label>
                  Condition

                  <select
                    value={
                      getSpecification(
                        'condition'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'condition',
                        event.target
                          .value
                      )
                    }
                  >
                    <option value="">
                      Select condition
                    </option>

                    <option value="Brand New">
                      Brand New
                    </option>

                    <option value="Used">
                      Used
                    </option>

                    <option value="Refurbished">
                      Refurbished
                    </option>
                  </select>
                </label>

                <label>
                  Warranty

                  <input
                    type="text"
                    value={
                      form.warranty ||
                      getSpecification(
                        'warranty'
                      )
                    }
                    onChange={(event) => {

                      updateForm({
                        warranty:
                          event.target
                            .value,
                      });

                      updateSpecification(
                        'warranty',
                        event.target
                          .value
                      );
                    }}
                    placeholder="1 Year"
                  />
                </label>

              </div>
            )}

            {/* TEMPERED GLASS */}

            {isTempered && (
              <div className="form-section category-specific">

                <div className="form-section-title">

                  <div>

                    <span className="eyebrow">
                      Tempered Glass
                    </span>

                    <h3>
                      Protection details
                    </h3>

                  </div>

                </div>

                <label>
                  Protection level

                  <input
                    type="text"
                    value={
                      getSpecification(
                        'protection'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'protection',
                        event.target
                          .value
                      )
                    }
                    placeholder="9H"
                  />
                </label>

                <label>
                  Thickness

                  <input
                    type="text"
                    value={
                      getSpecification(
                        'thickness'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'thickness',
                        event.target
                          .value
                      )
                    }
                    placeholder="0.33mm"
                  />
                </label>

                <label>
                  Finish

                  <input
                    type="text"
                    value={
                      getSpecification(
                        'finish'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'finish',
                        event.target
                          .value
                      )
                    }
                    placeholder="Clear, Matte, Privacy..."
                  />
                </label>

              </div>
            )}

            {/* BACK COVERS */}

            {isBackCover && (
              <div className="form-section category-specific">

                <div className="form-section-title">

                  <div>

                    <span className="eyebrow">
                      Back Cover
                    </span>

                    <h3>
                      Case details
                    </h3>

                  </div>

                </div>

                <label>
                  Material

                  <input
                    type="text"
                    value={
                      getSpecification(
                        'material'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'material',
                        event.target
                          .value
                      )
                    }
                    placeholder="Silicone, Leather, TPU..."
                  />
                </label>

                <label>
                  MagSafe

                  <select
                    value={
                      getSpecification(
                        'magSafe'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'magSafe',
                        event.target
                          .value
                      )
                    }
                  >
                    <option value="">
                      Select
                    </option>

                    <option value="Yes">
                      Yes
                    </option>

                    <option value="No">
                      No
                    </option>
                  </select>
                </label>

                <label>
                  Protection

                  <input
                    type="text"
                    value={
                      getSpecification(
                        'protection'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'protection',
                        event.target
                          .value
                      )
                    }
                    placeholder="Shockproof, Standard..."
                  />
                </label>

              </div>
            )}

            {/* ACCESSORIES */}

            {isAccessory && (
              <div className="form-section category-specific">

                <div className="form-section-title">

                  <div>

                    <span className="eyebrow">
                      Accessories
                    </span>

                    <h3>
                      Accessory details
                    </h3>

                  </div>

                </div>

                <label>
                  Connection / Port

                  <input
                    type="text"
                    value={
                      getSpecification(
                        'connection'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'connection',
                        event.target
                          .value
                      )
                    }
                    placeholder="USB-C, Lightning, Wireless..."
                  />
                </label>

                <label>
                  Wattage

                  <input
                    type="text"
                    value={
                      getSpecification(
                        'wattage'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'wattage',
                        event.target
                          .value
                      )
                    }
                    placeholder="30W"
                  />
                </label>

                <label>
                  Compatibility

                  <input
                    type="text"
                    value={
                      getSpecification(
                        'compatibility'
                      )
                    }
                    onChange={(event) =>
                      updateSpecification(
                        'compatibility',
                        event.target
                          .value
                      )
                    }
                    placeholder="iPhone 15 and later"
                  />
                </label>

              </div>
            )}

            {/* COMPATIBLE MODELS */}

            <div className="form-section">

              <div className="form-section-title">

                <div>

                  <span className="eyebrow">
                    Smart Fit
                  </span>

                  <h3>
                    Compatible iPhone models
                  </h3>

                  <p>
                    These models will make
                    this product appear in
                    Smart Fit.
                  </p>

                </div>

              </div>

              <div className="inline-input">

                <input
                  type="text"
                  value={
                    modelInput
                  }
                  onChange={(event) =>
                    setModelInput(
                      event.target
                        .value
                    )
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key ===
                      'Enter'
                    ) {
                      event.preventDefault();
                      addModel();
                    }
                  }}
                  placeholder="e.g. iPhone 16 Pro"
                />

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={
                    addModel
                  }
                >
                  Add
                </button>

              </div>

              <div className="chip-list">

                {(
                  form.compatibleModels ||
                  []
                ).map((model) => (
                  <span
                    className="input-chip"
                    key={model}
                  >
                    {model}

                    <button
                      type="button"
                      onClick={() =>
                        removeModel(
                          model
                        )
                      }
                      aria-label={`Remove ${model}`}
                    >
                      <X size={13} />
                    </button>

                  </span>
                ))}

              </div>

            </div>

            {/* COLORS */}

            <div className="form-section">

              <div className="form-section-title">
                <h3>
                  Colors
                </h3>
              </div>

              <div className="inline-input">

                <input
                  type="text"
                  value={
                    colorInput
                  }
                  onChange={(event) =>
                    setColorInput(
                      event.target
                        .value
                    )
                  }
                  onKeyDown={(event) => {
                    if (
                      event.key ===
                      'Enter'
                    ) {
                      event.preventDefault();
                      addColor();
                    }
                  }}
                  placeholder="Black, Blue, Titanium..."
                />

                <button
                  type="button"
                  className="secondary-btn"
                  onClick={
                    addColor
                  }
                >
                  Add
                </button>

              </div>

              <div className="chip-list">

                {(form.colors || []).map(
                  (color) => (
                    <span
                      className="input-chip"
                      key={color}
                    >
                      {color}

                      <button
                        type="button"
                        onClick={() =>
                          removeColor(
                            color
                          )
                        }
                        aria-label={`Remove ${color}`}
                      >
                        <X size={13} />
                      </button>

                    </span>
                  )
                )}

              </div>

            </div>

            {/* PRICING */}

            <div className="form-section">

              <div className="form-section-title">
                <h3>
                  Pricing & inventory
                </h3>
              </div>

              <div className="settings-grid">

                {/* PRICE */}

                <label>
                  Price

                  <input
                    type="text"
                    inputMode="numeric"
                    value={
                      form.price ===
                        undefined ||
                      form.price ===
                        null
                        ? ''
                        : String(
                            form.price
                          )
                    }
                    onChange={(event) => {

                      const value =
                        event.target.value.replace(
                          /\D/g,
                          ''
                        );

                      updateForm({
                        price:
                          value === ''
                            ? undefined
                            : Number(
                                value
                              ),
                      });
                    }}
                    placeholder="100000"
                  />

                </label>

                {/* DISCOUNT */}

                <label>
                  Discount price

                  <input
                    type="text"
                    inputMode="numeric"
                    value={
                      form.discountPrice ===
                        undefined ||
                      form.discountPrice ===
                        null
                        ? ''
                        : String(
                            form.discountPrice
                          )
                    }
                    onChange={(event) => {

                      const value =
                        event.target.value.replace(
                          /\D/g,
                          ''
                        );

                      updateForm({
                        discountPrice:
                          value === ''
                            ? undefined
                            : Number(
                                value
                              ),
                      });
                    }}
                    placeholder="95000"
                  />

                </label>

              </div>

              <div className="settings-grid">

                {/* STOCK */}

                <label>
                  Stock

                  <input
                    type="text"
                    inputMode="numeric"
                    value={
                      form.stock ===
                        undefined ||
                      form.stock ===
                        null
                        ? ''
                        : String(
                            form.stock
                          )
                    }
                    onChange={(event) => {

                      const value =
                        event.target.value.replace(
                          /\D/g,
                          ''
                        );

                      updateForm({
                        stock:
                          value === ''
                            ? undefined
                            : Number(
                                value
                              ),
                      });
                    }}
                    placeholder="10"
                  />

                </label>

                {/* SKU */}

                <label>
                  SKU

                  <input
                    type="text"
                    value={
                      form.sku || ''
                    }
                    readOnly
                    aria-readonly="true"
                    placeholder="Auto-generated"
                  />
                  <small className="muted">
                    Automatically generated from product details.
                  </small>
                </label>

              </div>

            </div>

            {/* IMAGES */}

            <div className="form-section">

              <div className="form-section-title">

                <div>

                  <h3>
                    Product images
                  </h3>

                  <p>
                    Add an image URL or
                    upload an image from
                    your computer.
                  </p>

                </div>

              </div>

              <label>
                Image URL

                <input
                  type="text"
                  defaultValue=""
                  placeholder="Paste image URL and press Enter"
                  onKeyDown={(event) => {

                    if (
                      event.key !==
                      'Enter'
                    ) {
                      return;
                    }

                    event.preventDefault();

                    const target =
                      event.target as HTMLInputElement;

                    const url =
                      target.value.trim();

                    if (!url) return;

                    updateForm({
                      images: [
                        ...(form.images ||
                          []),
                        url,
                      ],
                    });

                    target.value =
                      '';
                  }}
                />
              </label>

              <div className="upload-box">

                <label className="upload-button">

                  <Upload
                    size={18}
                  />

                  {uploadingProductImage
                    ? 'Uploading...'
                    : 'Choose Image'}

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    hidden
                    disabled={
                      uploadingProductImage
                    }
                    onChange={(
                      event
                    ) => {

                      const file =
                        event.target
                          .files?.[0];

                      if (!file)
                        return;

                      uploadProductImage(
                        file
                      );

                      event.target.value =
                        '';
                    }}
                  />

                </label>

                <p>
                  JPG, PNG or WEBP
                </p>

                <small>
                  Maximum file size:
                  10MB
                </small>

              </div>

              {(form.images || [])
                .length > 0 && (
                <div className="product-image-list">

                  {(
                    form.images || []
                  ).map(
                    (
                      image,
                      index
                    ) => (
                      <div
                        className="product-image-item"
                        key={`${image}-${index}`}
                      >

                        <img
                          src={image}
                          alt={`Product ${index + 1}`}
                        />

                        <span>
                          {index === 0
                            ? 'Main image'
                            : `Image ${index + 1}`}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            removeProductImage(
                              index
                            )
                          }
                          aria-label="Remove image"
                        >
                          <X
                            size={15}
                          />
                        </button>

                      </div>
                    )
                  )}

                </div>
              )}

            </div>

            {/* VISIBILITY */}

            <div className="form-section">

              <div className="form-section-title">

                <h3>
                  Visibility
                </h3>

              </div>

              <label>
                Status

                <select
                  value={
                    form.status ||
                    'PUBLISHED'
                  }
                  onChange={(event) =>
                    updateForm({
                      status:
                        event.target
                          .value,
                    })
                  }
                >
                  <option value="PUBLISHED">
                    Published
                  </option>

                  <option value="DRAFT">
                    Draft
                  </option>

                  <option value="HIDDEN">
                    Hidden
                  </option>
                </select>
              </label>

              <div className="toggle-grid">

                <label className="toggle-row">

                  <input
                    type="checkbox"
                    checked={
                      form.featured ||
                      false
                    }
                    onChange={(event) =>
                      updateForm({
                        featured:
                          event.target
                            .checked,
                      })
                    }
                  />

                  <span>
                    Featured product
                  </span>

                </label>

                <label className="toggle-row">

                  <input
                    type="checkbox"
                    checked={
                      form.bestSeller ||
                      false
                    }
                    onChange={(event) =>
                      updateForm({
                        bestSeller:
                          event.target
                            .checked,
                      })
                    }
                  />

                  <span>
                    Best seller
                  </span>

                </label>

                <label className="toggle-row">

                  <input
                    type="checkbox"
                    checked={
                      form.newArrival ||
                      false
                    }
                    onChange={(event) =>
                      updateForm({
                        newArrival:
                          event.target
                            .checked,
                      })
                    }
                  />

                  <span>
                    New arrival
                  </span>

                </label>

              </div>

            </div>

            {/* ACTIONS */}

            <div className="modal-actions">

              <button
                type="button"
                className="ghost"
                onClick={
                  closeProductModal
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="primary"
                onClick={
                  saveProduct
                }
                disabled={
                  savingProduct
                }
              >
                {savingProduct ? (
                  <>
                    <Check
                      size={17}
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save
                      size={17}
                    />

                    {editingProductId
                      ? 'Save changes'
                      : 'Publish product'}
                  </>
                )}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

function SimpleAdmin({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  return (
    <>
      <div className="admin-head">

        <div>

          <span className="eyebrow">
            Management
          </span>

          <h1>
            {title}
          </h1>

        </div>

      </div>

      <div className="admin-panel">

        <div className="mini-list">

          {items.length > 0 ? (
            items.map(
              (
                item,
                index
              ) => (
                <div
                  key={index}
                >
                  {item}
                </div>
              )
            )
          ) : (
            <div>
              No items available.
            </div>
          )}

        </div>

        <p className="muted">
          This section is connected to
          the backend data model and can
          be expanded with full CRUD
          management.
        </p>

      </div>
    </>
  );
}
