export type ProductDetailData = {
  id: string | number;
  slug: string;
  name: string;
  image: string;
  thumbnail?: string;
  images?: string[];
  price: number;
  originalPrice?: number;
  stock?: number;
  shortDescription?: string;
  description?: string;
  specifications?: Record<string, unknown>;
};

export type ProductFeedback = {
  type: 'success' | 'error';
  message: string;
};

export type PurchaseAction = 'add' | 'buy';
