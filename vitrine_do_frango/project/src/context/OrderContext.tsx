import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CartItem } from './CartContext';
import { supabase, DatabaseOrder, DatabaseOrderItem } from '../lib/supabase';

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  pickupTime: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'paid' | 'ready' | 'completed';
  createdAt: Date;
}

export interface ReservationSettings {
  isOpen: boolean;
  closedMessage: string;
}

interface OrderContextType {
  orders: Order[];
  loading: boolean;
  reservationSettings: ReservationSettings;
  addOrder: (order: Omit<Order, 'id' | 'createdAt'>) => Promise<string>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  refreshOrders: () => Promise<void>;
  updateReservationSettings: (settings: ReservationSettings) => Promise<void>;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [reservationSettings, setReservationSettings] = useState<ReservationSettings>({
    isOpen: true,
    closedMessage: 'Reservas temporariamente fechadas. Tente novamente mais tarde.'
  });

  const fetchOrders = useCallback(async () => {
    try {
      console.log('🔄 Buscando pedidos do banco de dados...');
      
      // Fetch orders with their items
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (*)
        `)
        .order('created_at', { ascending: false });

      if (ordersError) {
        console.error('❌ Erro ao buscar pedidos:', ordersError);
        throw ordersError;
      }

      console.log(`✅ ${ordersData?.length || 0} pedidos encontrados`);

      const formattedOrders: Order[] = ordersData.map((order: any) => ({
        id: order.id,
        customerName: order.customer_name,
        customerPhone: order.customer_phone,
        pickupTime: order.pickup_time,
        total: order.total,
        status: order.status,
        createdAt: new Date(order.created_at),
        items: order.order_items.map((item: DatabaseOrderItem) => ({
          id: item.product_id,
          name: item.product_name,
          price: item.price,
          quantity: item.quantity,
          description: '',
          category: 'carnes' as const,
          image: '',
        })),
      }));

      setOrders(formattedOrders);
    } catch (error) {
      console.error('❌ Erro ao buscar pedidos:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Polling automático a cada 1 minuto para novos pedidos
  useEffect(() => {
    // Buscar dados iniciais
    fetchOrders();

    // Configurar polling a cada 1 minuto (60000ms)
    console.log('⏰ Configurando polling automático a cada 1 minuto...');
    const interval = setInterval(() => {
      console.log('🔄 Polling automático - verificando novos pedidos...');
      fetchOrders();
    }, 60000); // 1 minuto

    // Cleanup
    return () => {
      console.log('🛑 Parando polling automático');
      clearInterval(interval);
    };
  }, [fetchOrders]);

  const addOrder = async (orderData: Omit<Order, 'id' | 'createdAt'>) => {
    try {
      console.log('➕ Adicionando novo pedido:', orderData.customerName);
      
      // Insert new order
      const { data: orderResult, error: orderError } = await supabase
        .from('orders')
        .insert([{
          customer_name: orderData.customerName,
          customer_phone: orderData.customerPhone,
          pickup_time: orderData.pickupTime,
          total: orderData.total,
          status: orderData.status,
        }])
        .select()
        .single();

      if (orderError) {
        console.error('❌ Erro ao inserir pedido:', orderError);
        throw orderError;
      }

      console.log('✅ Pedido inserido com ID:', orderResult.id);

      // Insert order items
      const orderItems = orderData.items.map(item => ({
        order_id: orderResult.id,
        product_id: item.id,
        product_name: item.name,
        quantity: item.quantity,
        price: item.price,
      }));

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('❌ Erro ao inserir itens do pedido:', itemsError);
        throw itemsError;
      }

      console.log('✅ Itens do pedido inseridos');

      // Atualizar dados imediatamente após adicionar
      await fetchOrders();
      
      return orderResult.id;
    } catch (error) {
      console.error('❌ Erro ao adicionar pedido:', error);
      throw error;
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      console.log(`🔄 Atualizando status do pedido ${orderId} para: ${status}`);
      
      // Atualizar no banco de dados
      const { error } = await supabase
        .from('orders')
        .update({ 
          status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', orderId);

      if (error) {
        console.error('❌ Erro ao atualizar status:', error);
        throw error;
      }

      console.log('✅ Status atualizado no banco de dados');
      
      // Atualizar estado local imediatamente
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === orderId 
            ? { ...order, status }
            : order
        )
      );

      console.log('✅ Interface atualizada imediatamente');
      
    } catch (error) {
      console.error('❌ Erro ao atualizar status do pedido:', error);
      throw error;
    }
  };

  const deleteOrder = async (orderId: string) => {
    try {
      console.log(`🗑️ Excluindo pedido: ${orderId}`);
      
      // Excluir do banco de dados primeiro
      const { error } = await supabase
        .from('orders')
        .delete()
        .eq('id', orderId);

      if (error) {
        console.error('❌ Erro ao excluir pedido:', error);
        throw error;
      }

      console.log('✅ Pedido excluído do banco de dados');
      
      // Atualizar estado local após sucesso no banco
      setOrders(prevOrders => 
        prevOrders.filter(order => order.id !== orderId)
      );
      
      console.log('✅ Pedido removido da interface');
      
    } catch (error) {
      console.error('❌ Erro ao excluir pedido:', error);
      alert('Erro ao excluir pedido. Tente novamente.');
      throw error;
    }
  };

  const updateReservationSettings = async (settings: ReservationSettings) => {
    try {
      console.log('🔧 Atualizando configurações de reserva:', settings);
      
      // Atualizar estado local imediatamente
      setReservationSettings(settings);
      
      // Salvar no localStorage para persistir entre sessões
      localStorage.setItem('reservationSettings', JSON.stringify(settings));
      
      console.log('✅ Configurações de reserva atualizadas');
    } catch (error) {
      console.error('❌ Erro ao atualizar configurações:', error);
      throw error;
    }
  };

  // Carregar configurações do localStorage na inicialização
  useEffect(() => {
    const savedSettings = localStorage.getItem('reservationSettings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        setReservationSettings(settings);
      } catch (error) {
        console.error('Erro ao carregar configurações salvas:', error);
      }
    }
  }, []);

  const refreshOrders = async () => {
    console.log('🔄 Refresh manual solicitado');
    await fetchOrders();
  };

  return (
    <OrderContext.Provider value={{ 
      orders, 
      loading,
      reservationSettings,
      addOrder, 
      updateOrderStatus,
      deleteOrder,
      refreshOrders,
      updateReservationSettings,
    }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrder = () => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
};