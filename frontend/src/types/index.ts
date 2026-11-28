export type Product = {
  id: string; name: string; slug?: string; category: string; subcategory?: string; brand?: string; description?: string;
  price: number; discountPrice?: number; stock: number; images: string[]; productType?: string; compatibleModels: string[];
  colors: string[]; specifications: Record<string,string>; tags?: string[]; sku?: string; warranty?: string;
  featured: boolean; bestSeller: boolean; newArrival: boolean; status: string; rating: number; reviewCount: number;
};
export type Category = {id:string; name:string; slug:string; description:string; image?:string; icon?:string; active:boolean; displayOrder:number};
export type ProductType = {id:string; category:string; name:string; description:string; icon?:string; active:boolean; displayOrder:number};
export type CartItem = {product:Product; quantity:number; variant?:string};
export type Order = {id?:string; orderNumber?:string; customerName:string; phone:string; email:string; address:string; city:string; postalCode:string; paymentMethod:string; subtotal?:number; deliveryFee?:number; discount?:number; total?:number; items: {productId:string;productName:string;image:string;quantity:number;unitPrice:number;variant?:string}[]; status?:string; createdAt?:string};
export type WebsiteSettings = {
  id: string;
  heroImage: string;
  heroMediaType?: 'image' | 'video';
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroDescription: string;
  heroButton1Text: string;
  heroButton2Text: string;
};