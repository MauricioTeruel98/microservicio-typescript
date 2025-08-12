export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  stock: number;
  createdAt: string;
}

export interface CreateProductRequest {
  name: string;
  price: number;
  description: string;
  category: string;
  stock: number;
}

export interface UpdateProductRequest {
  name?: string;
  price?: number;
  description?: string;
  category?: string;
  stock?: number;
} 