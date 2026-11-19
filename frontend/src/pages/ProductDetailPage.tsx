import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ProductDescription from '../components/product-detail/ProductDescription.js';
import ProductGallery from '../components/product-detail/ProductGallery.js';
import ProductInfo from '../components/product-detail/ProductInfo.js';
import ProductSpecifications from '../components/product-detail/ProductSpecifications.js';
import ProductPurchaseActions from '../components/product-detail/ProductPurchaseActions.js';
import ProductRelated from '../components/product-detail/ProductRelated.js';
import ProductReviews from '../components/product-detail/ProductReviews.js';
import { useProductReviews } from '../components/product-detail/useProductReviews.js';
import type {
  ProductDetailData,
  ProductFeedback,
  PurchaseAction,
} from '../components/product-detail/productDetailTypes.js';
import { formatDetailPrice, isRecord, productDescriptionText } from '../components/product-detail/productDetailUtils.js';
import { paths } from '../config/storefront.js';
import { ProductService } from '../services/ProductService.js';
import { useAuthSession } from '../services/authSession.js';
import { useAddToCart } from '../services/useAddToCart.js';
import './product-detail.css';

type LoadState =
  | { status: 'loading'; slug: string }
  | { status: 'empty'; slug: string }
  | { status: 'error'; slug: string; message: string }
  | { status: 'success'; slug: string; product: ProductDetailData };

function isProductId(value: unknown): value is string | number {
  return (typeof value === 'string' && value.trim() !== '')
    || (typeof value === 'number' && Number.isSafeInteger(value) && value > 0);
}

function normalizeProduct(value: unknown): ProductDetailData | null {
  if (!isRecord(value) || !isProductId(value.id)
    || typeof value.name !== 'string' || !value.name.trim()
    || typeof value.price !== 'number' || !Number.isFinite(value.price) || value.price < 0) {
    return null;
  }

  const imageList: unknown[] = Array.isArray(value.images) ? value.images : [];
  const image = [value.image, value.thumbnail, imageList[0]].find(
    (candidate): candidate is string => typeof candidate === 'string' && candidate.trim() !== '',
  ) ?? '';
  const stockValue = value.stock ?? value.stockQuantity;

  return {
    id: value.id,
    slug: typeof value.slug === 'string' && value.slug.trim() ? value.slug : String(value.id),
    name: value.name.trim(),
    image: image.trim(),
    ...(typeof value.thumbnail === 'string' ? { thumbnail: value.thumbnail } : {}),
    ...(imageList.every((item) => typeof item === 'string') ? { images: imageList } : {}),
    price: value.price,
    ...(typeof value.originalPrice === 'number'
      && Number.isFinite(value.originalPrice)
      && value.originalPrice > value.price ? { originalPrice: value.originalPrice } : {}),
    ...(typeof stockValue === 'number' && Number.isSafeInteger(stockValue) && stockValue >= 0
      ? { stock: stockValue } : {}),
    ...(typeof value.shortDescription === 'string' ? { shortDescription: value.shortDescription } : {}),
    ...(typeof value.description === 'string' ? { description: value.description } : {}),
    ...(isRecord(value.specifications) ? { specifications: value.specifications } : {}),
  };
}

function setMetaContent(attribute: 'name' | 'property', key: string, content: string): () => void {
  const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  const previousContent = existing?.getAttribute('content') ?? null;
  const element = existing ?? document.createElement('meta');

  if (!existing) {
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.setAttribute('content', content);

  return () => {
    if (!existing) {
      element.remove();
    } else if (previousContent === null) {
      element.removeAttribute('content');
    } else {
      element.setAttribute('content', previousContent);
    }
  };
}

function setCanonicalUrl(href: string): () => void {
  const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  const previousHref = existing?.getAttribute('href') ?? null;
  const element = existing ?? document.createElement('link');

  if (!existing) {
    element.rel = 'canonical';
    document.head.append(element);
  }
  element.href = href;

  return () => {
    if (!existing) {
      element.remove();
    } else if (previousHref === null) {
      element.removeAttribute('href');
    } else {
      element.setAttribute('href', previousHref);
    }
  };
}

function useProductSeo(product: ProductDetailData | null): void {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = product ? `${product.name} | TECHSTORE` : 'Sản phẩm | TECHSTORE';

    if (!product) return () => { document.title = previousTitle; };

    const description = productDescriptionText(product.shortDescription ?? '')
      || productDescriptionText(product.description ?? '')
      || product.name;
    const canonicalUrl = new URL(
      `${paths.products}/${encodeURIComponent(product.slug)}`,
      window.location.origin,
    ).href;
    const cleanup = [
      setMetaContent('name', 'description', description.slice(0, 160)),
      setMetaContent('property', 'og:title', product.name),
      setMetaContent('property', 'og:description', description.slice(0, 160)),
      setCanonicalUrl(canonicalUrl),
    ];

    return () => {
      document.title = previousTitle;
      cleanup.reverse().forEach((restore) => restore());
    };
  }, [product]);
}

function ProductDetailSkeleton() {
  return (
    <div className="store-container product-detail-page detail-skeleton" aria-busy="true">
      <p className="detail-visually-hidden" role="status">Đang tải thông tin sản phẩm…</p>
      <div className="detail-skeleton-breadcrumb" aria-hidden="true" />
      <div className="detail-layout" aria-hidden="true">
        <div className="detail-image-panel detail-skeleton-image" />
        <div className="detail-summary detail-skeleton-summary">
          <div className="detail-skeleton-line detail-skeleton-title" />
          <div className="detail-skeleton-line detail-skeleton-copy" />
          <div className="detail-skeleton-line detail-skeleton-price" />
          <div className="detail-skeleton-line detail-skeleton-stock" />
          <div className="detail-skeleton-line detail-skeleton-button" />
          <div className="detail-skeleton-line detail-skeleton-button" />
        </div>
      </div>
    </div>
  );
}

function ProductDetailContent({ product, categoryId }: { product: ProductDetailData; categoryId: string }) {
  const reviews = useProductReviews(product.slug);
  const navigate = useNavigate();
  const session: unknown = useAuthSession();
  const addToCart = useAddToCart();
  const [pendingAction, setPendingAction] = useState<PurchaseAction | null>(null);
  const [feedback, setFeedback] = useState<ProductFeedback | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1500);
    return () => window.clearTimeout(timer);
  }, [added]);

  function changeQuantity(value: number) {
    const maximum = Math.max(1, Math.min(product.stock ?? 99, 99));
    setQuantity(Number.isFinite(value) ? Math.max(1, Math.min(maximum, Math.trunc(value))) : 1);
  }
  const shortDescription = useMemo(
    () => productDescriptionText(product.shortDescription ?? ''),
    [product.shortDescription],
  );
  const outOfStock = product.stock === 0;

  async function purchase(action: PurchaseAction): Promise<void> {
    if (!isRecord(session) || typeof session.token !== 'string' || !session.token.trim()) {
      navigate(paths.login, {
        state: { returnTo: `${paths.products}/${encodeURIComponent(product.slug)}` },
      });
      return;
    }

    if (outOfStock || pendingAction) return;

    setPendingAction(action);
    setFeedback(null);
    setAdded(false);

    try {
      const result: unknown = await addToCart(product.id, quantity);
      if (!isRecord(result) || result.ok !== true) {
        if (isRecord(result) && result.requireLogin === true) return;
        const message = isRecord(result) && typeof result.message === 'string' && result.message.trim()
          ? result.message
          : 'Không thể thêm sản phẩm vào giỏ hàng.';
        setFeedback({ type: 'error', message });
        return;
      }

      if (action === 'buy') {
        navigate(paths.checkout);
        return;
      }
      setFeedback({ type: 'success', message: 'Đã thêm sản phẩm vào giỏ hàng.' });
      setAdded(true);
    } catch (error: unknown) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Không thể thêm sản phẩm vào giỏ hàng.',
      });
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <div className="store-container product-detail-page">
      <nav className="breadcrumb" aria-label="Đường dẫn">
        <Link to={paths.home}>Trang chủ</Link>
        <span aria-hidden="true">/</span>
        <Link to={paths.products}>Sản phẩm</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="detail-layout">
        <ProductGallery product={product} />
        <ProductInfo
          product={product}
          shortDescription={shortDescription}
          pendingAction={pendingAction}
          feedback={feedback}
          quantity={quantity}
          added={added}
          onQuantityChange={changeQuantity}
          reviews={reviews.reviews}
          onAddToCart={() => { void purchase('add'); }}
          onBuyNow={() => { void purchase('buy'); }}
          onViewCart={() => navigate(paths.cart)}
        />
        <div className="pd-details-content">
          <ProductSpecifications specifications={product.specifications} />
          <ProductDescription description={product.description} />
        </div>
      </div>

      <ProductReviews model={reviews} productName={product.name} />
      <ProductRelated categoryId={categoryId} productId={product.id} />
      <aside className="pd-mobile-purchase" aria-label="Mua sản phẩm">
        <div className="pd-mobile-price"><span>Giá bán</span><strong>{formatDetailPrice(product.price)}</strong></div>
        <ProductPurchaseActions outOfStock={outOfStock} pendingAction={pendingAction} added={added}
          onAddToCart={() => { void purchase('add'); }} onBuyNow={() => { void purchase('buy'); }} />
        {feedback && <p className={`pd-mobile-feedback pd-mobile-feedback-${feedback.type}`}>
          {feedback.message}
        </p>}
      </aside>
    </div>
  );
}

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [attempt, setAttempt] = useState(0);
  const [relatedCategoryId, setRelatedCategoryId] = useState('');
  const [state, setState] = useState<LoadState>({ status: 'loading', slug: slug ?? '' });

  useEffect(() => {
    if (!slug) {
      setState({ status: 'empty', slug: '' });
      return;
    }

    const controller = new AbortController();
    setRelatedCategoryId('');
    setState({ status: 'loading', slug });
    ProductService.getProductBySlug(slug, { signal: controller.signal }).then((data: unknown) => {
      if (controller.signal.aborted) return;
      const product = normalizeProduct(data);
      if (product && isRecord(data) && (typeof data.categoryId === 'string' || typeof data.categoryId === 'number')) {
        setRelatedCategoryId(String(data.categoryId));
      }
      setState(product ? { status: 'success', slug, product } : { status: 'empty', slug });
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return;
      setState({
        status: 'error',
        slug,
        message: error instanceof Error ? error.message : 'Không thể tải thông tin sản phẩm.',
      });
    });

    return () => controller.abort();
  }, [slug, attempt]);

  const currentState: LoadState = state.slug === (slug ?? '')
    ? state
    : slug ? { status: 'loading', slug } : { status: 'empty', slug: '' };
  const product = currentState.status === 'success' ? currentState.product : null;
  useProductSeo(product);

  if (currentState.status === 'loading') return <ProductDetailSkeleton />;

  if (currentState.status === 'empty') {
    return (
      <div className="store-container product-detail-page detail-state" role="status">
        <h1 id="product-detail-empty-title">Không tìm thấy sản phẩm</h1>
        <p>Sản phẩm không tồn tại hoặc hiện không được bán.</p>
        <Link className="detail-state-link" to={paths.products}>Xem sản phẩm</Link>
      </div>
    );
  }

  if (currentState.status === 'error') {
    return (
      <div className="store-container product-detail-page detail-state" role="alert">
        <h1>Chưa thể tải sản phẩm</h1>
        <p>{currentState.message}</p>
        <div className="detail-state-actions">
          <button type="button" onClick={() => setAttempt((value) => value + 1)}>Thử lại</button>
          <Link className="detail-state-link" to={paths.products}>Quay lại sản phẩm</Link>
        </div>
      </div>
    );
  }

  return <ProductDetailContent key={currentState.slug} product={currentState.product} categoryId={relatedCategoryId} />;
}
