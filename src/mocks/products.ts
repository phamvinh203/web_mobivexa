export type ProductCategory = 'phone' | 'laptop' | 'tablet' | 'watch' | 'accessory'

export interface Product {
  id: string
  name: string
  category: ProductCategory
  price: number
  originalPrice?: number
  rating: number
  soldCount: number
  badge?: 'new' | 'hot' | 'sale'
}

export const PRODUCTS: Product[] = [
  { id: 'p1', name: 'iPhone 15 Pro Max 256GB', category: 'phone', price: 29990000, originalPrice: 32990000, rating: 4.9, soldCount: 2300, badge: 'hot' },
  { id: 'p2', name: 'Samsung Galaxy S24 Ultra', category: 'phone', price: 26990000, rating: 4.8, soldCount: 1800, badge: 'hot' },
  { id: 'p3', name: 'Xiaomi 14 Pro', category: 'phone', price: 18990000, originalPrice: 20990000, rating: 4.6, soldCount: 950 },
  { id: 'p4', name: 'OPPO Find X7', category: 'phone', price: 17990000, rating: 4.5, soldCount: 620 },
  { id: 'p5', name: 'Vivo V30', category: 'phone', price: 9990000, originalPrice: 11490000, rating: 4.4, soldCount: 430 },
  { id: 'p6', name: 'iPhone 14 128GB', category: 'phone', price: 17990000, originalPrice: 19990000, rating: 4.7, soldCount: 3100, badge: 'sale' },
  { id: 'p7', name: 'MacBook Air M3 13"', category: 'laptop', price: 27990000, originalPrice: 29990000, rating: 4.9, soldCount: 890, badge: 'hot' },
  { id: 'p8', name: 'Dell XPS 13', category: 'laptop', price: 24990000, rating: 4.6, soldCount: 340 },
  { id: 'p9', name: 'Asus Zenbook 14 OLED', category: 'laptop', price: 21990000, originalPrice: 23990000, rating: 4.5, soldCount: 275 },
  { id: 'p10', name: 'Lenovo ThinkPad X1 Carbon', category: 'laptop', price: 32990000, rating: 4.7, soldCount: 150 },
  { id: 'p11', name: 'HP Pavilion 15', category: 'laptop', price: 15990000, originalPrice: 17490000, rating: 4.3, soldCount: 410 },
  { id: 'p12', name: 'iPad Pro M4 11"', category: 'tablet', price: 22990000, rating: 4.8, soldCount: 560, badge: 'new' },
  { id: 'p13', name: 'Samsung Galaxy Tab S9', category: 'tablet', price: 16990000, originalPrice: 18990000, rating: 4.5, soldCount: 320 },
  { id: 'p14', name: 'Xiaomi Pad 6', category: 'tablet', price: 7990000, rating: 4.3, soldCount: 480 },
  { id: 'p15', name: 'Apple Watch Series 9', category: 'watch', price: 9990000, originalPrice: 10990000, rating: 4.8, soldCount: 720, badge: 'hot' },
  { id: 'p16', name: 'Samsung Galaxy Watch 6', category: 'watch', price: 6490000, rating: 4.6, soldCount: 390 },
  { id: 'p17', name: 'Xiaomi Smart Band 8', category: 'watch', price: 990000, originalPrice: 1290000, rating: 4.4, soldCount: 1500, badge: 'sale' },
  { id: 'p18', name: 'AirPods Pro 2', category: 'accessory', price: 5990000, originalPrice: 6490000, rating: 4.9, soldCount: 2100, badge: 'hot' },
  { id: 'p19', name: 'Sạc dự phòng Anker 20000mAh', category: 'accessory', price: 990000, rating: 4.7, soldCount: 860 },
  { id: 'p20', name: 'Tai nghe Sony WH-1000XM5', category: 'accessory', price: 8490000, originalPrice: 9490000, rating: 4.8, soldCount: 640, badge: 'new' },
]
