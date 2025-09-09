import React, { useState } from 'react';
import Header from './components/Header';
import ProductCatalog from './components/ProductCatalog';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import AdminPanel from './components/AdminPanel';
import { CartProvider } from './context/CartContext';
import { OrderProvider } from './context/OrderContext';
import { ProductProvider } from './context/ProductContext';

type View = 'catalog' | 'cart' | 'checkout' | 'admin';

function App() {
  const [currentView, setCurrentView] = useState<View>('catalog');

  const renderView = () => {
    switch (currentView) {
      case 'catalog':
        return <ProductCatalog onViewCart={() => setCurrentView('cart')} />;
      case 'cart':
        return (
          <Cart
            onBack={() => setCurrentView('catalog')}
            onCheckout={() => setCurrentView('checkout')}
          />
        );
      case 'checkout':
        return (
          <Checkout
            onBack={() => setCurrentView('cart')}
            onSuccess={() => setCurrentView('catalog')}
          />
        );
      case 'admin':
        return <AdminPanel onBack={() => setCurrentView('catalog')} />;
      default:
        return <ProductCatalog onViewCart={() => setCurrentView('cart')} />;
    }
  };

  return (
    <ProductProvider>
      <CartProvider>
        <OrderProvider>
          <div className="min-h-screen bg-gray-50">
            <Header 
              currentView={currentView}
              onViewChange={setCurrentView}
            />
            <main className="pb-20">
              {renderView()}
            </main>
          </div>
        </OrderProvider>
      </CartProvider>
    </ProductProvider>
  );
}

export default App;