import React, { useState } from 'react';
import { ArrowLeft, Clock, CheckCircle, Package, Phone, BarChart3, Settings, Plus, Edit, Trash2, RefreshCw, AlertTriangle, Lock, Unlock } from 'lucide-react';
import { useOrder } from '../context/OrderContext';
import { useProducts } from '../context/ProductContext';
import ProductionReport from './ProductionReport';
import ProductManager from './ProductManager';

interface AdminPanelProps {
  onBack: () => void;
}

type AdminTab = 'orders' | 'reports' | 'products';

const AdminPanel: React.FC<AdminPanelProps> = ({ onBack }) => {
  const { orders, updateOrderStatus, deleteOrder, refreshOrders, reservationSettings, updateReservationSettings } = useOrder();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('orders');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'vitrine123') {
      setIsAuthenticated(true);
    } else {
      alert('Senha incorreta!');
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      console.log('Changing status for order:', orderId, 'to:', newStatus);
      await updateOrderStatus(orderId, newStatus as any);
      console.log('Status change completed');
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      alert('Erro ao atualizar status do pedido');
    }
  };

  const handleDeleteOrder = async (orderId: string, customerName: string) => {
    if (window.confirm(`Tem certeza que deseja EXCLUIR o pedido de "${customerName}"?\n\nEsta ação não pode ser desfeita!`)) {
      try {
        console.log('Deleting order:', orderId);
        await deleteOrder(orderId);
        console.log('✅ Exclusão concluída com sucesso');
      } catch (error) {
        console.error('Erro ao excluir pedido:', error);
        // O erro já é tratado no contexto
      }
    }
  };

  const handleToggleReservations = async () => {
    try {
      const newSettings = {
        ...reservationSettings,
        isOpen: !reservationSettings.isOpen
      };
      await updateReservationSettings(newSettings);
    } catch (error) {
      console.error('Erro ao alterar status das reservas:', error);
      alert('Erro ao alterar status das reservas');
    }
  };

  const handleUpdateClosedMessage = async (message: string) => {
    try {
      const newSettings = {
        ...reservationSettings,
        closedMessage: message
      };
      await updateReservationSettings(newSettings);
    } catch (error) {
      console.error('Erro ao atualizar mensagem:', error);
      alert('Erro ao atualizar mensagem');
    }
  };

  // Calcular encomendas do dia por produto
  const getTodayOrders = () => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    return orders.filter(order => {
      const orderDate = new Date(order.createdAt).toISOString().split('T')[0];
      return orderDate === todayStr && order.status !== 'pending';
    });
  };

  const getTodayProductSummary = () => {
    const todayOrders = getTodayOrders();
    const summary: Record<string, number> = {};

    todayOrders.forEach(order => {
      order.items.forEach(item => {
        if (!summary[item.name]) {
          summary[item.name] = 0;
        }
        summary[item.name] += item.quantity;
      });
    });

    return Object.entries(summary)
      .map(([name, quantity]) => ({ name, quantity }))
      .sort((a, b) => b.quantity - a.quantity);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'paid':
        return 'bg-green-100 text-green-800';
      case 'ready':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Aguardando Pagamento';
      case 'paid':
        return 'Pago / Confirmado';
      case 'ready':
        return 'Pronto para Retirada';
      case 'completed':
        return 'Finalizado / Retirado';
      default:
        return status;
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-6">
        <div className="flex items-center mb-6">
          <button onClick={onBack} className="mr-4">
            <ArrowLeft className="h-6 w-6 text-gray-600" />
          </button>
          <h2 className="text-2xl font-bold text-gray-800">Painel Admin</h2>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Login Administrativo</h3>
          <form onSubmit={handleLogin}>
            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Senha:</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Digite a senha"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-orange-600 text-white py-3 rounded-lg font-semibold hover:bg-orange-700 transition-colors"
            >
              Entrar
            </button>
          </form>
        </div>
      </div>
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'orders':
        return (
          <div>
            {/* Status das Reservas */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Status das Reservas</h3>
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    reservationSettings.isOpen 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {reservationSettings.isOpen ? 'ABERTAS' : 'FECHADAS'}
                  </span>
                  <button
                    onClick={handleToggleReservations}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                      reservationSettings.isOpen
                        ? 'bg-red-600 text-white hover:bg-red-700'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    {reservationSettings.isOpen ? (
                      <>
                        <Lock className="h-4 w-4" />
                        <span>Fechar Reservas</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="h-4 w-4" />
                        <span>Abrir Reservas</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
              
              {!reservationSettings.isOpen && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mensagem para clientes:
                  </label>
                  <textarea
                    value={reservationSettings.closedMessage}
                    onChange={(e) => handleUpdateClosedMessage(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    rows={2}
                    placeholder="Mensagem que será exibida quando as reservas estiverem fechadas"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <div className="bg-white p-4 rounded-lg shadow-md">
                <div className="flex items-center">
                  <Clock className="h-8 w-8 text-yellow-600 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Aguardando</p>
                    <p className="text-2xl font-bold">{orders.filter(o => o.status === 'pending').length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-md">
                <div className="flex items-center">
                  <CheckCircle className="h-8 w-8 text-green-600 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Confirmados</p>
                    <p className="text-2xl font-bold">{orders.filter(o => o.status === 'paid').length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-md">
                <div className="flex items-center">
                  <Package className="h-8 w-8 text-blue-600 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Prontos</p>
                    <p className="text-2xl font-bold">{orders.filter(o => o.status === 'ready').length}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-lg shadow-md">
                <div className="flex items-center">
                  <div className="h-8 w-8 bg-gray-600 rounded-full flex items-center justify-center mr-3">
                    <span className="text-white font-bold text-sm">✓</span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Finalizados</p>
                    <p className="text-2xl font-bold">{orders.filter(o => o.status === 'completed').length}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Resumo de Encomendas do Dia */}
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                📋 Encomendas para Hoje ({new Date().toLocaleDateString('pt-BR')})
              </h3>
              
              {getTodayProductSummary().length === 0 ? (
                <p className="text-gray-500 text-center py-4">Nenhuma encomenda confirmada para hoje</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getTodayProductSummary().map((item) => (
                    <div key={item.name} className="bg-orange-50 rounded-lg p-4 border-l-4 border-orange-500">
                      <div className="flex justify-between items-center">
                        <h4 className="font-medium text-gray-800 text-sm">{item.name}</h4>
                        <span className="text-2xl font-bold text-orange-600">{item.quantity}</span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        {item.quantity === 1 ? 'unidade' : 'unidades'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-800">Pedidos Recentes</h3>
              <div className="flex items-center justify-between">
                <p className="text-sm text-green-600 flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                  Sistema automático ativo - Total: {orders.length} pedidos
                </p>
                <p className="text-xs text-gray-500">
                  Próxima verificação: {new Date(Date.now() + 60000).toLocaleTimeString('pt-BR')}
                </p>
              </div>
              
              
              {orders.length === 0 ? (
                <div className="bg-white rounded-lg shadow-md p-8 text-center">
                  <p className="text-gray-500">Nenhum pedido encontrado</p>
                </div>
              ) : (
                orders
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((order) => (
                    <div key={order.id} className="bg-white rounded-lg shadow-md p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                        <div>
                          <h4 className="font-semibold text-lg">{order.customerName}</h4>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <span className="flex items-center">
                              <Phone className="h-4 w-4 mr-1" />
                              {order.customerPhone}
                            </span>
                            <span className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              {order.pickupTime}
                            </span>
                          </div>
                        </div>
                        
                        <div className="mt-2 sm:mt-0">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                            {getStatusText(order.status)}
                          </span>
                        </div>
                      </div>

                      <div className="mb-4">
                        <h5 className="font-medium mb-2">Itens do Pedido:</h5>
                        <div className="space-y-1">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span>{item.quantity}x {item.name}</span>
                              <span>R$ {(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="border-t pt-2 mt-2">
                          <div className="flex justify-between font-semibold">
                            <span>Total:</span>
                            <span className="text-orange-600">R$ {order.total.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 items-center">
                        {/* Dropdown para mudança manual de status */}
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white"
                        >
                          <option value="pending">Aguardando Pagamento</option>
                          <option value="paid">Pago / Confirmado</option>
                          <option value="ready">Pronto para Retirada</option>
                          <option value="completed">Finalizado / Retirado</option>
                        </select>

                        {/* Botões de ação rápida */}
                        {order.status === 'paid' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'ready')}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                          >
                            Marcar como Pronto
                          </button>
                        )}
                        
                        {order.status === 'ready' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'completed')}
                            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors text-sm"
                          >
                            Marcar como Retirado
                          </button>
                        )}

                        {/* Botão de Excluir */}
                        <button
                          onClick={() => handleDeleteOrder(order.id, order.customerName)}
                          className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm flex items-center space-x-1"
                          title="Excluir pedido"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Excluir</span>
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        );
      case 'reports':
        return <ProductionReport />;
      case 'products':
        return <ProductManager />;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <button onClick={onBack} className="mr-4">
            <ArrowLeft className="h-6 w-6 text-gray-600" />
          </button>
          <h2 className="text-2xl font-bold text-gray-800">Painel Administrativo</h2>
        </div>
        <button
          onClick={() => setIsAuthenticated(false)}
          className="text-red-600 hover:text-red-700"
        >
          Sair
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow-md mb-6">
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center space-x-2 px-6 py-4 font-medium transition-colors ${
              activeTab === 'orders'
                ? 'border-b-2 border-orange-600 text-orange-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Package className="h-5 w-5" />
            <span>Pedidos</span>
          </button>
          
          <button
            onClick={() => setActiveTab('reports')}
            className={`flex items-center space-x-2 px-6 py-4 font-medium transition-colors ${
              activeTab === 'reports'
                ? 'border-b-2 border-orange-600 text-orange-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <BarChart3 className="h-5 w-5" />
            <span>Relatórios</span>
          </button>
          
          <button
            onClick={() => setActiveTab('products')}
            className={`flex items-center space-x-2 px-6 py-4 font-medium transition-colors ${
              activeTab === 'products'
                ? 'border-b-2 border-orange-600 text-orange-600'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            <Settings className="h-5 w-5" />
            <span>Cardápio</span>
          </button>
        </div>
      </div>

      {renderTabContent()}
    </div>
  );
};

export default AdminPanel;