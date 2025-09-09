import React from 'react';
import { Lock } from 'lucide-react';
import ProductCard from './ProductCard';
import { useProducts } from '../context/ProductContext';
import { useOrder } from '../context/OrderContext';

interface ProductCatalogProps {
  onViewCart: () => void;
}

const ProductCatalog: React.FC<ProductCatalogProps> = ({ onViewCart }) => {
  const { products } = useProducts();
  const { reservationSettings } = useOrder();

  const categories = [
    { id: 'carnes', name: '🍖 Carnes Assadas', items: products.filter(p => p.category === 'carnes') },
    { id: 'cortes', name: '🥩 Cortes Especiais', items: products.filter(p => p.category === 'cortes') },
    { id: 'acompanhamentos', name: '🥗 Acompanhamentos', items: products.filter(p => p.category === 'acompanhamentos') },
    { id: 'bebidas', name: '🥤 Bebidas', items: products.filter(p => p.category === 'bebidas') },
  ].filter(category => category.items.length > 0);

  // Se as reservas estão fechadas, mostrar mensagem
  if (!reservationSettings.isOpen) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="text-center py-12">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 max-w-md mx-auto">
            <Lock className="h-16 w-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-800 mb-4">Reservas Fechadas</h2>
            <p className="text-red-700 text-lg leading-relaxed">
              {reservationSettings.closedMessage}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-2">Nossos Produtos</h2>
        <p className="text-gray-600">Frango assado no ponto certo, direto do forno para sua mesa</p>
      </div>

      {categories.map(category => (
        <div key={category.id} className="mb-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-4 px-2">{category.name}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {category.items.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProductCatalog;