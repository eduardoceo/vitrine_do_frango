import React from 'react';
import { ShoppingCart, User, ChefHat } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface HeaderProps {
  currentView: string;
  onViewChange: (view: 'catalog' | 'cart' | 'checkout' | 'admin') => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, onViewChange }) => {
  const { getTotalItems } = useCart();
  const totalItems = getTotalItems();

  return (
    <header className="bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => onViewChange('catalog')}
          >
            <ChefHat className="h-8 w-8" />
            <div>
              <h1 className="text-xl font-bold">Vitrine do Frango</h1>
              <p className="text-orange-100 text-sm">Assados especiais</p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {currentView !== 'admin' && (
              <button
                onClick={() => onViewChange('cart')}
                className="relative p-2 bg-white bg-opacity-20 rounded-full hover:bg-opacity-30 transition-all"
              >
                <ShoppingCart className="h-6 w-6" />
                {totalItems > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center font-bold">
                    {totalItems}
                  </span>
                )}
              </button>
            )}
            
            <button
              onClick={() => onViewChange(currentView === 'admin' ? 'catalog' : 'admin')}
              className="p-2 bg-white bg-opacity-20 rounded-full hover:bg-opacity-30 transition-all"
            >
              <User className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;