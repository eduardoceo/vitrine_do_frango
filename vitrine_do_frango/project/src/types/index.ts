export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'carnes' | 'acompanhamentos' | 'bebidas' | 'cortes';
  image: string;
  unit?: string; // Para produtos vendidos por kg
}