import React, { useState } from 'react';
import { ArrowLeft, Clock, User, Phone, QrCode, Copy, CheckCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useOrder } from '../context/OrderContext';
import { supabase } from '../lib/supabase';

interface CheckoutProps {
  onBack: () => void;
  onSuccess: () => void;
}

const Checkout: React.FC<CheckoutProps> = ({ onBack, onSuccess }) => {
  const { items, getTotalPrice, clearCart } = useCart();
  const { addOrder } = useOrder();
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    pickupTime: '',
  });
  
  const [showPayment, setShowPayment] = useState(false);
  const [pixCode, setPixCode] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const BACKEND_URL = 'http://localhost:3000'; // troque em produção

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone || !formData.pickupTime) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    setIsLoading(true);

    try {
      // 1) cria o pedido com status "pending"
      const newOrder = {
        customerName: formData.name,
        customerPhone: formData.phone,
        pickupTime: formData.pickupTime,
        items: [...items],
        total: getTotalPrice(),
        status: 'pending' as const,
      };

      // salva e recebe o ID
      const generatedOrderId = await addOrder(newOrder);

      // 2) gera o PIX real no backend (Mercado Pago)
      const resp = await fetch(`${BACKEND_URL}/criar-pix`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          valor: getTotalPrice(),
          descricao: `Pedido ${generatedOrderId}`,
          externalRef: generatedOrderId
        })
      });

      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.error || 'Erro ao gerar PIX');

      // 3) atualiza UI com QR real
      setCurrentOrderId(generatedOrderId);
      setPixCode(data.qr_code); // código copia-e-cola
      setQrCodeUrl(`data:image/png;base64,${data.qr_code_base64}`); // imagem do QR
      setShowPayment(true);
      
    } catch (error) {
      console.error('Erro ao criar pedido/PIX:', error);
      alert('Erro ao processar pedido. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyPixCode = () => {
    navigator.clipboard.writeText(pixCode);
    alert('Código PIX copiado!');
  };

  const simulatePayment = async () => {
    if (!currentOrderId) return;
    
    try {
      console.log('Simulating payment for order:', currentOrderId);
      
      // simula confirmação de pagamento direto no supabase
      const { error } = await supabase
        .from('orders')
        .update({ 
          status: 'paid',
          updated_at: new Date().toISOString(),
        })
        .eq('id', currentOrderId);

      if (error) {
        console.error('Error updating payment status:', error);
        throw error;
      }

      console.log('Payment status updated successfully');

      // mensagem de whatsapp (opcional)
      const message = `🍗 Olá ${formData.name}, seu pedido foi confirmado! Pode retirar no horário combinado. Obrigado por escolher o Vitrine do Frango.`;
      const whatsappUrl = `https://wa.me/55${formData.phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
      
      clearCart();
      onSuccess();
      // window.open(whatsappUrl, '_blank'); // se quiser abrir o WhatsApp

    } catch (error) {
      console.error('Erro ao confirmar pagamento:', error);
      alert('Erro ao confirmar pagamento. Tente novamente.');
    }
  };

  if (showPayment) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-md mx-auto">
          <button
            onClick={onBack}
            className="flex items-center text-orange-600 mb-6"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Voltar
          </button>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-center mb-6">
              <QrCode className="w-12 h-12 text-orange-600 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-800">Pagamento PIX</h2>
              <p className="text-gray-600">Escaneie o QR Code ou copie o código</p>
            </div>

            <div className="text-center mb-6">
              <img
                src={qrCodeUrl}
                alt="QR Code PIX"
                className="mx-auto mb-4 border rounded-lg"
              />
              <p className="text-2xl font-bold text-orange-600">
                R$ {getTotalPrice().toFixed(2)}
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Código PIX:
              </label>
              <div className="flex">
                <input
                  type="text"
                  value={pixCode}
                  readOnly
                  className="flex-1 p-3 border border-gray-300 rounded-l-lg bg-gray-50 text-xs"
                />
                <button
                  onClick={copyPixCode}
                  className="px-4 py-3 bg-orange-600 text-white rounded-r-lg hover:bg-orange-700 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={simulatePayment}
                className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
              >
                <CheckCircle className="w-5 h-5 mr-2" />
                Simular Pagamento
              </button>
              
              <p className="text-xs text-gray-500 text-center">
                * Em produção, o pagamento será confirmado automaticamente
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-md mx-auto">
        <button
          onClick={onBack}
          className="flex items-center text-orange-600 mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Voltar ao carrinho
        </button>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Resumo do Pedido</h2>
          
          <div className="space-y-3 mb-4">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span className="text-gray-600">
                  {item.quantity}x {item.name}
                </span>
                <span className="font-medium">
                  R$ {(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          
          <div className="border-t pt-3">
            <div className="flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span className="text-orange-600">R$ {getTotalPrice().toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Dados para Retirada</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-1" />
                Nome completo
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Seu nome completo"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-1" />
                WhatsApp
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="(11) 99999-9999"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-1" />
                Horário para retirada
              </label>
              <input
                type="time"
                value={formData.pickupTime}
                onChange={(e) => setFormData({ ...formData, pickupTime: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-orange-600 text-white py-3 rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <>
                  <QrCode className="w-5 h-5 mr-2" />
                  Gerar PIX
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
