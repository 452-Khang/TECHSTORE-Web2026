import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import ProductDescription from '../components/product-detail/ProductDescription.jsx';
import ProductGallery from '../components/product-detail/ProductGallery.jsx';
import ProductInfo from '../components/product-detail/ProductInfo.jsx';
import ProductSpecifications from '../components/product-detail/ProductSpecifications.jsx';
import ProductPurchaseActions from '../components/product-detail/ProductPurchaseActions.jsx';
import ProductRelated from '../components/product-detail/ProductRelated.jsx';
import ProductReviews from '../components/product-detail/ProductReviews.jsx';
import { useProductReviews } from '../components/product-detail/useProductReviews.js';
import { formatDetailPrice, isRecord, productDescriptionText } from '../components/product-detail/productDetailUtils.js';
import { paths } from '../config/storefront.js';
import { ProductService } from '../services/ProductService.js';
import { useAuthSession } from '../services/authSession.js';
import { useAddToCart } from '../services/useAddToCart.js';


function isProductId(value) {
  return (typeof value === 'string' && value.trim() !== '')
    || (typeof value === 'number' && Number.isSafeInteger(value) && value > 0);
}

function normalizeProduct(value) {
  if (!isRecord(value) || !isProductId(value.id)
    || typeof value.name !== 'string' || !value.name.trim()
    || typeof value.price !== 'number' || !Number.isFinite(value.price) || value.price < 0) {
    return null;
  }

  const imageList = Array.isArray(value.images) ? value.images : [];
  const image = [value.image, value.thumbnail, imageList[0]].find(
    (candidate) => typeof candidate === 'string' && candidate.trim() !== '',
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
    ...(Number.isSafeInteger(value.sold) && value.sold >= 0 ? { sold: value.sold } : {}),
    ...(Number.isSafeInteger(value.reviewCount) && value.reviewCount >= 0 ? { reviewCount: value.reviewCount } : {}),
    ...(Number.isFinite(value.rating) && value.rating >= 1 && value.rating <= 5 ? { rating: value.rating } : {}),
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

function setMetaContent(attribute, key, content) {
  const existing = document.head.querySelector(`meta[${attribute}="${key}"]`);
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

function setCanonicalUrl(href) {
  const existing = document.head.querySelector('link[rel="canonical"]');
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

function useProductSeo(product) {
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
    <div className={`
store-container product-detail-page detail-skeleton
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:[--pd-brand:#2563eb] component:[--pd-brand-hover:#2159d4]
  component:[--pd-yellow:#f6d94f] component:[--pd-red:#dc2626] component:[--pd-green:#16a34a] component:[--pd-ink:#1f1f1f] component:[--pd-muted:#5f5f5f]
  component:[--pd-surface:#f7f6f3] component:[--pd-border:#e6e4df] component:[--pd-card:#ffffff] component:[--pd-zebra:#faf9f7] component:[--pd-track:#eceae5]
  component:[--pd-star:#a36900] component:[--pd-star-empty:#d4d1ca] component:[--pd-error:#b91c1c] component:[--pd-red-soft:#fff5f4] component:[--pd-green-text:#166534]
  component:[--pd-amber:#9a5b00] component:[--pd-shadow:0_1px_2px_rgba(0,_0,_0,_0.06)] component:grid component:[animation-name:pd-arrive]
  component:[animation-duration:220ms] component:[animation-timing-function:ease-out] component:[animation-delay:0s] component:[animation-iteration-count:1]
  component:[animation-direction:normal] component:[animation-fill-mode:none] component:[animation-play-state:running] component:pt-[24px] component:pb-[64px]
  component:text-[color:var(--pd-ink)] component:[gap:32px] component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)]
  component:[&_:focus-visible]:[outline:2px_solid_var(--pd-brand)] component:[&_:focus-visible]:[outline-offset:4px] component:[&_a:hover]:text-[color:var(--pd-brand-hover)]
  component:[&.detail-state]:[justify-items:start] component:[&.detail-state]:min-h-[50vh] component:[&.detail-state]:[align-content:center]
  component:[&.detail-state]:[gap:16px] component:[&.detail-skeleton]:min-h-[65vh] component:max-860:pt-[18px] component:max-860:pb-[190px] component:max-860:[gap:24px]
  component:max-479:[gap:20px] component:[&_#pd-review-form]:[scroll-margin-top:100px] component:[&.pd-review-modal-root]:[display:contents]
  component:[&.pd-review-modal-root]:[animation-name:none] component:[&.pd-review-modal-root]:[animation-duration:0s]
  component:[&.pd-review-modal-root]:[animation-timing-function:ease] component:[&.pd-review-modal-root]:[animation-delay:0s]
  component:[&.pd-review-modal-root]:[animation-iteration-count:1] component:[&.pd-review-modal-root]:[animation-direction:normal]
  component:[&.pd-review-modal-root]:[animation-fill-mode:none] component:[&.pd-review-modal-root]:[animation-play-state:running]
  component:motion-reduce:[animation-name:none]! component:motion-reduce:[animation-duration:0s]! component:motion-reduce:[animation-timing-function:ease]!
  component:motion-reduce:[animation-delay:0s]! component:motion-reduce:[animation-iteration-count:1]! component:motion-reduce:[animation-direction:normal]!
  component:motion-reduce:[animation-fill-mode:none]! component:motion-reduce:[animation-play-state:running]! component:motion-reduce:[transition:none]!
  component:motion-reduce:[&_*]:[animation-name:none]! component:motion-reduce:[&_*]:[animation-duration:0s]! component:motion-reduce:[&_*]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*]:[animation-delay:0s]! component:motion-reduce:[&_*]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*]:[animation-direction:normal]! component:motion-reduce:[&_*]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*]:[animation-play-state:running]! component:motion-reduce:[&_*]:[transition:none]! component:motion-reduce:[&_*::before]:[animation-name:none]!
  component:motion-reduce:[&_*::before]:[animation-duration:0s]! component:motion-reduce:[&_*::before]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*::before]:[animation-delay:0s]! component:motion-reduce:[&_*::before]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*::before]:[animation-direction:normal]! component:motion-reduce:[&_*::before]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*::before]:[animation-play-state:running]! component:motion-reduce:[&_*::before]:[transition:none]!
`} aria-busy="true">
      <p className={`
detail-visually-hidden
  component:[.product-detail-page_&]:absolute component:[.product-detail-page_&]:h-[1px] component:[.product-detail-page_&]:w-[1px]
  component:[.product-detail-page_&]:[overflow:hidden] component:[.product-detail-page_&]:whitespace-nowrap component:[.product-detail-page_&]:[clip-path:inset(50%)]
  component:[.product-detail-page_&]:[clip:rect(0,_0,_0,_0)] component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:absolute
  component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:h-[1px] component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:w-[1px]
  component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:[overflow:hidden]
  component:[.product-detail-page_.pd-review-modal_.pd-review-fields_&]:[clip-path:inset(50%)]
`} role="status">Đang tải thông tin sản phẩm…</p>
      <div className={`
detail-skeleton-breadcrumb
  component:[.product-detail-page_&]:[animation-name:pd-pulse] component:[.product-detail-page_&]:[animation-duration:1.6s]
  component:[.product-detail-page_&]:[animation-timing-function:ease-in-out] component:[.product-detail-page_&]:[animation-delay:0s]
  component:[.product-detail-page_&]:[animation-iteration-count:infinite] component:[.product-detail-page_&]:[animation-direction:normal]
  component:[.product-detail-page_&]:[animation-fill-mode:none] component:[.product-detail-page_&]:[animation-play-state:running] component:[.product-detail-page_&]:h-[14px]
  component:[.product-detail-page_&]:w-[210px] component:[.product-detail-page_&]:[border-radius:99px] component:[.product-detail-page_&]:[background:var(--pd-track)]
`} aria-hidden="true" />
      <div className={`
detail-layout
  component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:grid-cols-[minmax(0,_1.08fr)_minmax(0,_1fr)]
  component:[.product-detail-page_&]:[align-items:start] component:[.product-detail-page_&]:[gap:32px] component:max-1023:[.product-detail-page_&]:[gap:24px]
  component:max-860:[.product-detail-page_&]:grid-cols-[minmax(0,_1fr)] component:max-860:[.product-detail-page_&]:[gap:24px]
`} aria-hidden="true">
        <div className={`
detail-image-panel detail-skeleton-image
  component:[.product-detail-page_&]:relative component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:[aspect-ratio:1]
  component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:place-items-center component:[.product-detail-page_&]:[overflow:hidden]
  component:[.product-detail-page_&]:[box-shadow:none] component:[.product-detail-page_&]:[animation-name:pd-pulse]
  component:[.product-detail-page_&]:[animation-duration:1.6s] component:[.product-detail-page_&]:[animation-timing-function:ease-in-out]
  component:[.product-detail-page_&]:[animation-delay:0s] component:[.product-detail-page_&]:[animation-iteration-count:infinite]
  component:[.product-detail-page_&]:[animation-direction:normal] component:[.product-detail-page_&]:[animation-fill-mode:none]
  component:[.product-detail-page_&]:[animation-play-state:running] component:[.product-detail-page_&]:[padding:clamp(24px,_4vw,_56px)]
  component:[.product-detail-page_&]:[border-radius:12px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)]
  component:[.product-detail-page_&]:[background:var(--pd-track)]
`} />
        <div className={`
detail-summary detail-skeleton-summary
  component:[.product-detail-page_&]:static component:[.product-detail-page_&]:[grid-column:2]
  component:[.product-detail-page_&]:[grid-row:1] component:[.product-detail-page_&]:max-h-none component:[.product-detail-page_&]:min-w-0
  component:[.product-detail-page_&]:[overflow:visible] component:[.product-detail-page_&]:[box-shadow:none]
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:flex-col component:[.product-detail-page_&]:[padding:clamp(20px,_2.4vw,_30px)]
  component:[.product-detail-page_&]:[border-radius:12px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-border)]
  component:[.product-detail-page_&]:[gap:16px] component:[.product-detail-page_&]:[background:var(--pd-card)]
  component:[.product-detail-page_&_h1]:text-[length:clamp(26px,_2.6vw,_36px)] component:[.product-detail-page_&_h1]:[line-height:1.25]
  component:[.product-detail-page_&_h1]:[font-weight:750] component:[.product-detail-page_&_h1]:[--tw-tracking:-.9px] component:[.product-detail-page_&_h1]:tracking-[-.9px]
  component:[.product-detail-page_&_h1]:[overflow-wrap:anywhere] component:[.product-detail-page_&_h1]:[margin:0px] component:max-860:[.product-detail-page_&]:static
  component:max-860:[.product-detail-page_&]:[grid-column:auto] component:max-860:[.product-detail-page_&]:[grid-row:auto]
  component:max-860:[.product-detail-page_&]:max-h-none component:max-860:[.product-detail-page_&]:[overflow:visible]
  component:max-479:[.product-detail-page_&]:[padding:20px_16px_20px_16px] component:max-479:[.product-detail-page_&]:[border-radius:12px]
  component:max-479:[.product-detail-page_&_h1]:text-[length:28px]
`}>
          <div className={`
detail-skeleton-line detail-skeleton-title
  component:[.product-detail-page_&]:[animation-name:pd-pulse] component:[.product-detail-page_&]:[animation-duration:1.6s]
  component:[.product-detail-page_&]:[animation-timing-function:ease-in-out] component:[.product-detail-page_&]:[animation-delay:0s]
  component:[.product-detail-page_&]:[animation-iteration-count:infinite] component:[.product-detail-page_&]:[animation-direction:normal]
  component:[.product-detail-page_&]:[animation-fill-mode:none] component:[.product-detail-page_&]:[animation-play-state:running] component:[.product-detail-page_&]:h-[42px]
  component:[.product-detail-page_&]:mb-[10px] component:[.product-detail-page_&]:w-[84%] component:[.product-detail-page_&]:[border-radius:99px]
  component:[.product-detail-page_&]:[background:var(--pd-track)]
`} />
          <div className={`
detail-skeleton-line detail-skeleton-copy
  component:[.product-detail-page_&]:[animation-name:pd-pulse] component:[.product-detail-page_&]:[animation-duration:1.6s]
  component:[.product-detail-page_&]:[animation-timing-function:ease-in-out] component:[.product-detail-page_&]:[animation-delay:0s]
  component:[.product-detail-page_&]:[animation-iteration-count:infinite] component:[.product-detail-page_&]:[animation-direction:normal]
  component:[.product-detail-page_&]:[animation-fill-mode:none] component:[.product-detail-page_&]:[animation-play-state:running] component:[.product-detail-page_&]:h-[46px]
  component:[.product-detail-page_&]:w-[72%] component:[.product-detail-page_&]:[border-radius:99px] component:[.product-detail-page_&]:[background:var(--pd-track)]
`} />
          <div className={`
detail-skeleton-line detail-skeleton-price
  component:[.product-detail-page_&]:[animation-name:pd-pulse] component:[.product-detail-page_&]:[animation-duration:1.6s]
  component:[.product-detail-page_&]:[animation-timing-function:ease-in-out] component:[.product-detail-page_&]:[animation-delay:0s]
  component:[.product-detail-page_&]:[animation-iteration-count:infinite] component:[.product-detail-page_&]:[animation-direction:normal]
  component:[.product-detail-page_&]:[animation-fill-mode:none] component:[.product-detail-page_&]:[animation-play-state:running] component:[.product-detail-page_&]:h-[36px]
  component:[.product-detail-page_&]:mt-[12px] component:[.product-detail-page_&]:w-[52%] component:[.product-detail-page_&]:[border-radius:99px]
  component:[.product-detail-page_&]:[background:var(--pd-track)]
`} />
          <div className={`
detail-skeleton-line detail-skeleton-stock
  component:[.product-detail-page_&]:[animation-name:pd-pulse] component:[.product-detail-page_&]:[animation-duration:1.6s]
  component:[.product-detail-page_&]:[animation-timing-function:ease-in-out] component:[.product-detail-page_&]:[animation-delay:0s]
  component:[.product-detail-page_&]:[animation-iteration-count:infinite] component:[.product-detail-page_&]:[animation-direction:normal]
  component:[.product-detail-page_&]:[animation-fill-mode:none] component:[.product-detail-page_&]:[animation-play-state:running] component:[.product-detail-page_&]:h-[30px]
  component:[.product-detail-page_&]:w-[120px] component:[.product-detail-page_&]:[border-radius:99px] component:[.product-detail-page_&]:[background:var(--pd-track)]
`} />
          <div className={`
detail-skeleton-line detail-skeleton-button
  component:[.product-detail-page_&]:[animation-name:pd-pulse] component:[.product-detail-page_&]:[animation-duration:1.6s]
  component:[.product-detail-page_&]:[animation-timing-function:ease-in-out] component:[.product-detail-page_&]:[animation-delay:0s]
  component:[.product-detail-page_&]:[animation-iteration-count:infinite] component:[.product-detail-page_&]:[animation-direction:normal]
  component:[.product-detail-page_&]:[animation-fill-mode:none] component:[.product-detail-page_&]:[animation-play-state:running] component:[.product-detail-page_&]:h-[54px]
  component:[.product-detail-page_&]:w-full component:[.product-detail-page_&]:[border-radius:12px] component:[.product-detail-page_&]:[background:var(--pd-track)]
`} />
          <div className={`
detail-skeleton-line detail-skeleton-button
  component:[.product-detail-page_&]:[animation-name:pd-pulse] component:[.product-detail-page_&]:[animation-duration:1.6s]
  component:[.product-detail-page_&]:[animation-timing-function:ease-in-out] component:[.product-detail-page_&]:[animation-delay:0s]
  component:[.product-detail-page_&]:[animation-iteration-count:infinite] component:[.product-detail-page_&]:[animation-direction:normal]
  component:[.product-detail-page_&]:[animation-fill-mode:none] component:[.product-detail-page_&]:[animation-play-state:running] component:[.product-detail-page_&]:h-[54px]
  component:[.product-detail-page_&]:w-full component:[.product-detail-page_&]:[border-radius:12px] component:[.product-detail-page_&]:[background:var(--pd-track)]
`} />
        </div>
      </div>
    </div>
  );
}

function ProductDetailContent({ product, categoryId }) {
  const reviews = useProductReviews(product.id);
  const location = useLocation();
  const reviewRequestKey = new URLSearchParams(location.search).get('review') === '1' ? location.key : null;
  const navigate = useNavigate();
  const session = useAuthSession();
  const addToCart = useAddToCart();
  const [pendingAction, setPendingAction] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 1500);
    return () => window.clearTimeout(timer);
  }, [added]);

  function changeQuantity(value) {
    const maximum = Math.max(1, Math.min(product.stock ?? 99, 99));
    setQuantity(Number.isFinite(value) ? Math.max(1, Math.min(maximum, Math.trunc(value))) : 1);
  }
  const shortDescription = useMemo(
    () => productDescriptionText(product.shortDescription ?? ''),
    [product.shortDescription],
  );
  const outOfStock = product.stock === 0;

  async function purchase(action) {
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
      const result = await addToCart(product.id, quantity);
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
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Không thể thêm sản phẩm vào giỏ hàng.',
      });
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <div className={`
store-container product-detail-page
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:[--pd-brand:#2563eb] component:[--pd-brand-hover:#2159d4]
  component:[--pd-yellow:#f6d94f] component:[--pd-red:#dc2626] component:[--pd-green:#16a34a] component:[--pd-ink:#1f1f1f] component:[--pd-muted:#5f5f5f]
  component:[--pd-surface:#f7f6f3] component:[--pd-border:#e6e4df] component:[--pd-card:#ffffff] component:[--pd-zebra:#faf9f7] component:[--pd-track:#eceae5]
  component:[--pd-star:#a36900] component:[--pd-star-empty:#d4d1ca] component:[--pd-error:#b91c1c] component:[--pd-red-soft:#fff5f4] component:[--pd-green-text:#166534]
  component:[--pd-amber:#9a5b00] component:[--pd-shadow:0_1px_2px_rgba(0,_0,_0,_0.06)] component:grid component:[animation-name:pd-arrive]
  component:[animation-duration:220ms] component:[animation-timing-function:ease-out] component:[animation-delay:0s] component:[animation-iteration-count:1]
  component:[animation-direction:normal] component:[animation-fill-mode:none] component:[animation-play-state:running] component:pt-[24px] component:pb-[64px]
  component:text-[color:var(--pd-ink)] component:[gap:32px] component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)]
  component:[&_:focus-visible]:[outline:2px_solid_var(--pd-brand)] component:[&_:focus-visible]:[outline-offset:4px] component:[&_a:hover]:text-[color:var(--pd-brand-hover)]
  component:[&.detail-state]:[justify-items:start] component:[&.detail-state]:min-h-[50vh] component:[&.detail-state]:[align-content:center]
  component:[&.detail-state]:[gap:16px] component:[&.detail-skeleton]:min-h-[65vh] component:max-860:pt-[18px] component:max-860:pb-[190px] component:max-860:[gap:24px]
  component:max-479:[gap:20px] component:[&_#pd-review-form]:[scroll-margin-top:100px] component:[&.pd-review-modal-root]:[display:contents]
  component:[&.pd-review-modal-root]:[animation-name:none] component:[&.pd-review-modal-root]:[animation-duration:0s]
  component:[&.pd-review-modal-root]:[animation-timing-function:ease] component:[&.pd-review-modal-root]:[animation-delay:0s]
  component:[&.pd-review-modal-root]:[animation-iteration-count:1] component:[&.pd-review-modal-root]:[animation-direction:normal]
  component:[&.pd-review-modal-root]:[animation-fill-mode:none] component:[&.pd-review-modal-root]:[animation-play-state:running]
  component:motion-reduce:[animation-name:none]! component:motion-reduce:[animation-duration:0s]! component:motion-reduce:[animation-timing-function:ease]!
  component:motion-reduce:[animation-delay:0s]! component:motion-reduce:[animation-iteration-count:1]! component:motion-reduce:[animation-direction:normal]!
  component:motion-reduce:[animation-fill-mode:none]! component:motion-reduce:[animation-play-state:running]! component:motion-reduce:[transition:none]!
  component:motion-reduce:[&_*]:[animation-name:none]! component:motion-reduce:[&_*]:[animation-duration:0s]! component:motion-reduce:[&_*]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*]:[animation-delay:0s]! component:motion-reduce:[&_*]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*]:[animation-direction:normal]! component:motion-reduce:[&_*]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*]:[animation-play-state:running]! component:motion-reduce:[&_*]:[transition:none]! component:motion-reduce:[&_*::before]:[animation-name:none]!
  component:motion-reduce:[&_*::before]:[animation-duration:0s]! component:motion-reduce:[&_*::before]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*::before]:[animation-delay:0s]! component:motion-reduce:[&_*::before]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*::before]:[animation-direction:normal]! component:motion-reduce:[&_*::before]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*::before]:[animation-play-state:running]! component:motion-reduce:[&_*::before]:[transition:none]!
`}>
      <nav className={`
breadcrumb
  component:flex component:flex-wrap component:text-[length:12px] component:text-[color:var(--color-muted)] component:[line-height:22px] component:[gap:12px]
  component:[&_a:hover]:text-[color:var(--color-brand)] component:[.product-detail-page_&]:min-w-0 component:[.product-detail-page_&]:[line-height:22px]
  component:[.product-detail-page_&]:[overflow-wrap:anywhere] component:[.product-detail-page_&]:text-[color:var(--pd-muted)]
  override:[.cart-view_&]:text-[color:var(--cart-muted)] override:[.cart-view_&_a]:text-[color:var(--cart-brand)]
  override:[.cart-view_&_a:hover]:text-[color:var(--cart-brand-hover)] override:[.co-page_&]:[line-height:24px] override:[.co-page_&]:text-[color:var(--co-muted)]
`} aria-label="Đường dẫn">
        <Link to={paths.home}>Trang chủ</Link>
        <span aria-hidden="true">/</span>
        <Link to={paths.products}>Sản phẩm</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className={`
detail-layout
  component:[.product-detail-page_&]:grid component:[.product-detail-page_&]:grid-cols-[minmax(0,_1.08fr)_minmax(0,_1fr)]
  component:[.product-detail-page_&]:[align-items:start] component:[.product-detail-page_&]:[gap:32px] component:max-1023:[.product-detail-page_&]:[gap:24px]
  component:max-860:[.product-detail-page_&]:grid-cols-[minmax(0,_1fr)] component:max-860:[.product-detail-page_&]:[gap:24px]
`}>
        <ProductGallery product={product} />
        <ProductInfo
          product={product}
          shortDescription={shortDescription}
          pendingAction={pendingAction}
          feedback={feedback}
          quantity={quantity}
          added={added}
          onQuantityChange={changeQuantity}
          reviewSummary={reviews.loading || reviews.error
            ? { totalCount: product.reviewCount, averageRating: product.rating } : reviews}
          onAddToCart={() => { void purchase('add'); }}
          onBuyNow={() => { void purchase('buy'); }}
          onViewCart={() => navigate(paths.cart)}
        />
      </div>

      <div className="pd-details-content component:grid component:min-w-0 component:grid-cols-[minmax(0,_1fr)_minmax(0,_1fr)] component:items-start component:gap-[24px] component:max-767:grid-cols-[minmax(0,_1fr)] component:empty:hidden component:[&>section:only-child]:col-span-full">
        <ProductSpecifications specifications={product.specifications} />
        <ProductDescription description={product.description} />
      </div>
      <ProductReviews model={reviews} productName={product.name} reviewRequestKey={reviewRequestKey} />
      <ProductRelated categoryId={categoryId} productId={product.id} />
      <aside className={`
pd-mobile-purchase
  component:[.product-detail-page_&]:hidden component:max-860:[.product-detail-page_&]:fixed component:max-860:[.product-detail-page_&]:right-0
  component:max-860:[.product-detail-page_&]:bottom-0 component:max-860:[.product-detail-page_&]:left-0 component:max-860:[.product-detail-page_&]:z-[35]
  component:max-860:[.product-detail-page_&]:grid component:max-860:[.product-detail-page_&]:grid-cols-[minmax(120px,_.7fr)_minmax(0,_1fr)]
  component:max-860:[.product-detail-page_&]:items-center component:max-860:[.product-detail-page_&]:gap-y-[8px] component:max-860:[.product-detail-page_&]:gap-x-[16px]
  component:max-860:[.product-detail-page_&]:[padding:12px_max(16px,_calc((100vw_-_720px)_/_2))_calc(12px_+_env(safe-area-inset-bottom))]
  component:max-860:[.product-detail-page_&]:[box-shadow:0_-1px_4px_rgba(0,_0,_0,_0.06)] component:max-860:[.product-detail-page_&]:[border-top-width:1px]
  component:max-860:[.product-detail-page_&]:[border-top-style:solid] component:max-860:[.product-detail-page_&]:[border-top-color:var(--pd-border)]
  component:max-860:[.product-detail-page_&]:[background:var(--pd-card)] component:max-479:[.product-detail-page_&]:grid-cols-[minmax(0,_1fr)]
  component:max-479:[.product-detail-page_&]:[gap:6px]
`} aria-label="Mua sản phẩm">
        <div className={`
pd-mobile-price
  component:max-860:[.product-detail-page_&]:grid component:max-860:[.product-detail-page_&]:[gap:4px] component:max-860:[.product-detail-page_&_span]:text-[length:11px]
  component:max-860:[.product-detail-page_&_span]:text-[color:var(--pd-muted)] component:max-860:[.product-detail-page_&_strong]:text-[length:18px]
  component:max-860:[.product-detail-page_&_strong]:text-[color:var(--pd-red)] component:max-860:[.product-detail-page_&_strong]:[line-height:26px]
  component:max-860:[.product-detail-page_&_strong]:[overflow-wrap:anywhere] component:max-479:[.product-detail-page_&]:flex
  component:max-479:[.product-detail-page_&]:items-baseline component:max-479:[.product-detail-page_&]:[gap:10px]
  component:max-479:[.product-detail-page_&_strong]:text-[length:17px] component:max-479:[.product-detail-page_&_strong]:[line-height:24px]
`}><span>Giá bán</span><strong>{formatDetailPrice(product.price)}</strong></div>
        <ProductPurchaseActions outOfStock={outOfStock} pendingAction={pendingAction} added={added}
          onAddToCart={() => { void purchase('add'); }} onBuyNow={() => { void purchase('buy'); }} />
        {feedback && <p className={(`pd-mobile-feedback pd-mobile-feedback-${feedback.type}` || '') + " component:max-860:[.product-detail-page_&]:[grid-column:1_/_-1] component:max-860:[.product-detail-page_&]:max-h-[42px] component:max-860:[.product-detail-page_&]:[overflow-y:auto] component:max-860:[.product-detail-page_&]:pl-[8px] component:max-860:[.product-detail-page_&]:text-[length:12px] component:max-860:[.product-detail-page_&]:text-[color:var(--pd-ink)] component:max-860:[.product-detail-page_&]:[border-left-width:3px] component:max-860:[.product-detail-page_&]:[border-left-style:solid] component:max-860:[.product-detail-page_&]:[border-left-color:var(--pd-green)] component:max-860:[.product-detail-page_&]:[line-height:20px] component:max-860:[.product-detail-page_&:where(.pd-mobile-feedback-error)]:[border-left-color:var(--pd-error)] component:max-860:[.product-detail-page_&:where(.pd-mobile-feedback-error)]:text-[color:var(--pd-error)]"}>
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
  const [state, setState] = useState({ status: 'loading', slug: slug ?? '' });

  useEffect(() => {
    if (!slug) {
      setState({ status: 'empty', slug: '' });
      return;
    }

    const controller = new AbortController();
    setRelatedCategoryId('');
    setState({ status: 'loading', slug });
    ProductService.getProductBySlug(slug, { signal: controller.signal }).then((data) => {
      if (controller.signal.aborted) return;
      const product = normalizeProduct(data);
      if (product && isRecord(data) && (typeof data.categoryId === 'string' || typeof data.categoryId === 'number')) {
        setRelatedCategoryId(String(data.categoryId));
      }
      setState(product ? { status: 'success', slug, product } : { status: 'empty', slug });
    }).catch((error) => {
      if (controller.signal.aborted) return;
      setState({
        status: 'error',
        slug,
        message: error instanceof Error ? error.message : 'Không thể tải thông tin sản phẩm.',
      });
    });

    return () => controller.abort();
  }, [slug, attempt]);

  const currentState = state.slug === (slug ?? '')
    ? state
    : slug ? { status: 'loading', slug } : { status: 'empty', slug: '' };
  const product = currentState.status === 'success' ? currentState.product : null;
  useProductSeo(product);

  if (currentState.status === 'loading') return <ProductDetailSkeleton />;

  if (currentState.status === 'empty') {
    return (
      <div className={`
store-container product-detail-page detail-state
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:[--pd-brand:#2563eb] component:[--pd-brand-hover:#2159d4]
  component:[--pd-yellow:#f6d94f] component:[--pd-red:#dc2626] component:[--pd-green:#16a34a] component:[--pd-ink:#1f1f1f] component:[--pd-muted:#5f5f5f]
  component:[--pd-surface:#f7f6f3] component:[--pd-border:#e6e4df] component:[--pd-card:#ffffff] component:[--pd-zebra:#faf9f7] component:[--pd-track:#eceae5]
  component:[--pd-star:#a36900] component:[--pd-star-empty:#d4d1ca] component:[--pd-error:#b91c1c] component:[--pd-red-soft:#fff5f4] component:[--pd-green-text:#166534]
  component:[--pd-amber:#9a5b00] component:[--pd-shadow:0_1px_2px_rgba(0,_0,_0,_0.06)] component:grid component:[animation-name:pd-arrive]
  component:[animation-duration:220ms] component:[animation-timing-function:ease-out] component:[animation-delay:0s] component:[animation-iteration-count:1]
  component:[animation-direction:normal] component:[animation-fill-mode:none] component:[animation-play-state:running] component:pt-[24px] component:pb-[64px]
  component:text-[color:var(--pd-ink)] component:[gap:32px] component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)]
  component:[&_:focus-visible]:[outline:2px_solid_var(--pd-brand)] component:[&_:focus-visible]:[outline-offset:4px] component:[&_a:hover]:text-[color:var(--pd-brand-hover)]
  component:[&.detail-state]:[justify-items:start] component:[&.detail-state]:min-h-[50vh] component:[&.detail-state]:[align-content:center]
  component:[&.detail-state]:[gap:16px] component:[.product-detail-page&_h1]:text-[length:28px] component:[.product-detail-page&_h1]:[font-weight:700]
  component:[.product-detail-page&_p]:[line-height:24px] component:[.product-detail-page&_p]:[overflow-wrap:anywhere]
  component:[.product-detail-page&_p]:text-[color:var(--pd-muted)] component:[&.detail-skeleton]:min-h-[65vh] component:max-860:pt-[18px] component:max-860:pb-[190px]
  component:max-860:[gap:24px] component:max-479:[gap:20px] component:[&_#pd-review-form]:[scroll-margin-top:100px] component:[&.pd-review-modal-root]:[display:contents]
  component:[&.pd-review-modal-root]:[animation-name:none] component:[&.pd-review-modal-root]:[animation-duration:0s]
  component:[&.pd-review-modal-root]:[animation-timing-function:ease] component:[&.pd-review-modal-root]:[animation-delay:0s]
  component:[&.pd-review-modal-root]:[animation-iteration-count:1] component:[&.pd-review-modal-root]:[animation-direction:normal]
  component:[&.pd-review-modal-root]:[animation-fill-mode:none] component:[&.pd-review-modal-root]:[animation-play-state:running]
  component:motion-reduce:[animation-name:none]! component:motion-reduce:[animation-duration:0s]! component:motion-reduce:[animation-timing-function:ease]!
  component:motion-reduce:[animation-delay:0s]! component:motion-reduce:[animation-iteration-count:1]! component:motion-reduce:[animation-direction:normal]!
  component:motion-reduce:[animation-fill-mode:none]! component:motion-reduce:[animation-play-state:running]! component:motion-reduce:[transition:none]!
  component:motion-reduce:[&_*]:[animation-name:none]! component:motion-reduce:[&_*]:[animation-duration:0s]! component:motion-reduce:[&_*]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*]:[animation-delay:0s]! component:motion-reduce:[&_*]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*]:[animation-direction:normal]! component:motion-reduce:[&_*]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*]:[animation-play-state:running]! component:motion-reduce:[&_*]:[transition:none]! component:motion-reduce:[&_*::before]:[animation-name:none]!
  component:motion-reduce:[&_*::before]:[animation-duration:0s]! component:motion-reduce:[&_*::before]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*::before]:[animation-delay:0s]! component:motion-reduce:[&_*::before]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*::before]:[animation-direction:normal]! component:motion-reduce:[&_*::before]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*::before]:[animation-play-state:running]! component:motion-reduce:[&_*::before]:[transition:none]!
`} role="status">
        <h1 id="product-detail-empty-title">Không tìm thấy sản phẩm</h1>
        <p>Sản phẩm không tồn tại hoặc hiện không được bán.</p>
        <Link className={`
detail-state-link
  component:[.product-detail-page_&]:inline-flex component:[.product-detail-page_&]:min-h-[44px] component:[.product-detail-page_&]:items-center
  component:[.product-detail-page_&]:justify-center component:[.product-detail-page_&]:text-[length:13px] component:[.product-detail-page_&]:text-[color:var(--pd-brand)]
  component:[.product-detail-page_&]:[font-weight:600] component:[.product-detail-page_&]:[padding:10px_16px_10px_16px]
  component:[.product-detail-page_&]:[border-radius:10px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-brand)]
  component:[.product-detail-page_&]:[background:var(--pd-surface)]
`} to={paths.products}>Xem sản phẩm</Link>
      </div>
    );
  }

  if (currentState.status === 'error') {
    return (
      <div className={`
store-container product-detail-page detail-state
  component:ml-auto component:mr-auto component:w-[calc(100%_-_96px)] component:max-w-[1144px] component:[--pd-brand:#2563eb] component:[--pd-brand-hover:#2159d4]
  component:[--pd-yellow:#f6d94f] component:[--pd-red:#dc2626] component:[--pd-green:#16a34a] component:[--pd-ink:#1f1f1f] component:[--pd-muted:#5f5f5f]
  component:[--pd-surface:#f7f6f3] component:[--pd-border:#e6e4df] component:[--pd-card:#ffffff] component:[--pd-zebra:#faf9f7] component:[--pd-track:#eceae5]
  component:[--pd-star:#a36900] component:[--pd-star-empty:#d4d1ca] component:[--pd-error:#b91c1c] component:[--pd-red-soft:#fff5f4] component:[--pd-green-text:#166534]
  component:[--pd-amber:#9a5b00] component:[--pd-shadow:0_1px_2px_rgba(0,_0,_0,_0.06)] component:grid component:[animation-name:pd-arrive]
  component:[animation-duration:220ms] component:[animation-timing-function:ease-out] component:[animation-delay:0s] component:[animation-iteration-count:1]
  component:[animation-direction:normal] component:[animation-fill-mode:none] component:[animation-play-state:running] component:pt-[24px] component:pb-[64px]
  component:text-[color:var(--pd-ink)] component:[gap:32px] component:max-1199:w-[calc(100%_-_64px)] component:max-767:w-[calc(100%_-_32px)]
  component:[&_:focus-visible]:[outline:2px_solid_var(--pd-brand)] component:[&_:focus-visible]:[outline-offset:4px] component:[&_a:hover]:text-[color:var(--pd-brand-hover)]
  component:[&.detail-state]:[justify-items:start] component:[&.detail-state]:min-h-[50vh] component:[&.detail-state]:[align-content:center]
  component:[&.detail-state]:[gap:16px] component:[.product-detail-page&_h1]:text-[length:28px] component:[.product-detail-page&_h1]:[font-weight:700]
  component:[.product-detail-page&_p]:[line-height:24px] component:[.product-detail-page&_p]:[overflow-wrap:anywhere]
  component:[.product-detail-page&_p]:text-[color:var(--pd-muted)] component:[&.detail-skeleton]:min-h-[65vh] component:max-860:pt-[18px] component:max-860:pb-[190px]
  component:max-860:[gap:24px] component:max-479:[gap:20px] component:[&_#pd-review-form]:[scroll-margin-top:100px] component:[&.pd-review-modal-root]:[display:contents]
  component:[&.pd-review-modal-root]:[animation-name:none] component:[&.pd-review-modal-root]:[animation-duration:0s]
  component:[&.pd-review-modal-root]:[animation-timing-function:ease] component:[&.pd-review-modal-root]:[animation-delay:0s]
  component:[&.pd-review-modal-root]:[animation-iteration-count:1] component:[&.pd-review-modal-root]:[animation-direction:normal]
  component:[&.pd-review-modal-root]:[animation-fill-mode:none] component:[&.pd-review-modal-root]:[animation-play-state:running]
  component:motion-reduce:[animation-name:none]! component:motion-reduce:[animation-duration:0s]! component:motion-reduce:[animation-timing-function:ease]!
  component:motion-reduce:[animation-delay:0s]! component:motion-reduce:[animation-iteration-count:1]! component:motion-reduce:[animation-direction:normal]!
  component:motion-reduce:[animation-fill-mode:none]! component:motion-reduce:[animation-play-state:running]! component:motion-reduce:[transition:none]!
  component:motion-reduce:[&_*]:[animation-name:none]! component:motion-reduce:[&_*]:[animation-duration:0s]! component:motion-reduce:[&_*]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*]:[animation-delay:0s]! component:motion-reduce:[&_*]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*]:[animation-direction:normal]! component:motion-reduce:[&_*]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*]:[animation-play-state:running]! component:motion-reduce:[&_*]:[transition:none]! component:motion-reduce:[&_*::before]:[animation-name:none]!
  component:motion-reduce:[&_*::before]:[animation-duration:0s]! component:motion-reduce:[&_*::before]:[animation-timing-function:ease]!
  component:motion-reduce:[&_*::before]:[animation-delay:0s]! component:motion-reduce:[&_*::before]:[animation-iteration-count:1]!
  component:motion-reduce:[&_*::before]:[animation-direction:normal]! component:motion-reduce:[&_*::before]:[animation-fill-mode:none]!
  component:motion-reduce:[&_*::before]:[animation-play-state:running]! component:motion-reduce:[&_*::before]:[transition:none]!
`} role="alert">
        <h1>Chưa thể tải sản phẩm</h1>
        <p>{currentState.message}</p>
        <div className={`
detail-state-actions
  component:[.product-detail-page_&]:flex component:[.product-detail-page_&]:flex-wrap component:[.product-detail-page_&]:[gap:12px]
  component:[.product-detail-page_&_button]:inline-flex component:[.product-detail-page_&_button]:min-h-[44px] component:[.product-detail-page_&_button]:items-center
  component:[.product-detail-page_&_button]:justify-center component:[.product-detail-page_&_button]:text-[length:13px]
  component:[.product-detail-page_&_button]:text-[color:var(--pd-brand)] component:[.product-detail-page_&_button]:[font-weight:600]
  component:[.product-detail-page_&_button]:[padding:10px_16px_10px_16px] component:[.product-detail-page_&_button]:[border-radius:10px]
  component:[.product-detail-page_&_button]:[border:1px_solid_var(--pd-brand)] component:[.product-detail-page_&_button]:[background:var(--pd-surface)]
`}>
          <button type="button" onClick={() => setAttempt((value) => value + 1)}>Thử lại</button>
          <Link className={`
detail-state-link
  component:[.product-detail-page_&]:inline-flex component:[.product-detail-page_&]:min-h-[44px] component:[.product-detail-page_&]:items-center
  component:[.product-detail-page_&]:justify-center component:[.product-detail-page_&]:text-[length:13px] component:[.product-detail-page_&]:text-[color:var(--pd-brand)]
  component:[.product-detail-page_&]:[font-weight:600] component:[.product-detail-page_&]:[padding:10px_16px_10px_16px]
  component:[.product-detail-page_&]:[border-radius:10px] component:[.product-detail-page_&]:[border:1px_solid_var(--pd-brand)]
  component:[.product-detail-page_&]:[background:var(--pd-surface)]
`} to={paths.products}>Quay lại sản phẩm</Link>
        </div>
      </div>
    );
  }

  return <ProductDetailContent key={currentState.slug} product={currentState.product} categoryId={relatedCategoryId} />;
}
