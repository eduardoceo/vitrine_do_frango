import { Product } from '../types';

export const initialProducts: Product[] = [
  // Carnes Assadas
  {
    id: '1',
    name: 'Frango Assado sem Recheio',
    description: 'Frango temperado com temperos especiais, assado no forno à lenha até ficar dourado e suculento',
    price: 50.00,
    category: 'carnes',
    image: 'https://images.pexels.com/photos/6210958/pexels-photo-6210958.jpeg?auto=compress&cs=tinysrgb&w=800'
  },
  {
    id: '2',
    name: 'Frango Assado com Recheio',
    description: 'Frango temperado e recheado com farofa especial, assado no forno à lenha',
    price: 55.00,
    category: 'carnes',
    image: 'https://images.pexels.com/photos/8518261/pexels-photo-8518261.jpeg?auto=compress&cs=tinysrgb&w=800'
  },
  
  // Cortes de Costela
  {
    id: '3',
    name: 'Costela Tradicional',
    description: 'Costela bovina assada lentamente, macia e saborosa',
    price: 95.00,
    category: 'cortes',
    unit: 'kg',
    image: 'https://images.pexels.com/photos/5175533/pexels-photo-5175533.jpeg?auto=compress&cs=tinysrgb&w=800'
  },
  {
    id: '4',
    name: 'Cupim',
    description: 'Cupim bovino assado com temperos especiais, extremamente macio e suculento',
    price: 95.00,
    category: 'cortes',
    unit: 'kg',
    image: 'https://images.pexels.com/photos/1105325/pexels-photo-1105325.jpeg?auto=compress&cs=tinysrgb&w=800'
  },
  
  // Acompanhamentos
  {
    id: '5',
    name: 'Maionese',
    description: 'Nossa famosa maionese temperada com ervas finas e um toque especial',
    price: 12.00,
    category: 'acompanhamentos',
    image: 'https://images.pexels.com/photos/4198015/pexels-photo-4198015.jpeg?auto=compress&cs=tinysrgb&w=800'
  },
  {
    id: '6',
    name: 'Farofa',
    description: 'Nossa tradicional farofa temperada com bacon, ovos e temperos especiais',
    price: 8.00,
    category: 'acompanhamentos',
    image: 'https://images.pexels.com/photos/5778899/pexels-photo-5778899.jpeg?auto=compress&cs=tinysrgb&w=800'
  },
  
  // Bebidas
  {
    id: '7',
    name: 'Coca-Cola 2L',
    description: 'Refrigerante Coca-Cola 2 litros gelado',
    price: 10.00,
    category: 'bebidas',
    image: 'https://images.pexels.com/photos/2899962/pexels-photo-2899962.jpeg?auto=compress&cs=tinysrgb&w=800'
  },
  {
    id: '8',
    name: 'Guaraná 2L',
    description: 'Refrigerante Guaraná 2 litros gelado',
    price: 10.00,
    category: 'bebidas',
    image: 'https://images.pexels.com/photos/2775860/pexels-photo-2775860.jpeg?auto=compress&cs=tinysrgb&w=800'
  }
];