/*
  # Schema do Sistema Vitrine do Frango

  1. New Tables
    - `products`
      - `id` (uuid, primary key)
      - `name` (text)
      - `description` (text)
      - `price` (decimal)
      - `category` (text)
      - `image` (text)
      - `unit` (text, optional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `orders`
      - `id` (uuid, primary key)
      - `customer_name` (text)
      - `customer_phone` (text)
      - `pickup_time` (text)
      - `total` (decimal)
      - `status` (text)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `order_items`
      - `id` (uuid, primary key)
      - `order_id` (uuid, foreign key)
      - `product_id` (uuid, foreign key)
      - `product_name` (text)
      - `quantity` (integer)
      - `price` (decimal)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for public access (since it's a simple ordering system)
*/

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text DEFAULT '',
  price decimal(10,2) NOT NULL,
  category text NOT NULL,
  image text DEFAULT '',
  unit text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  pickup_time text NOT NULL,
  total decimal(10,2) NOT NULL,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id),
  product_name text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  price decimal(10,2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Policies for public access (adjust as needed for production)
CREATE POLICY "Allow public read access on products"
  ON products
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert on products"
  ON products
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update on products"
  ON products
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Allow public delete on products"
  ON products
  FOR DELETE
  TO public
  USING (true);

CREATE POLICY "Allow public read access on orders"
  ON orders
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert on orders"
  ON orders
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Allow public update on orders"
  ON orders
  FOR UPDATE
  TO public
  USING (true);

CREATE POLICY "Allow public read access on order_items"
  ON order_items
  FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Allow public insert on order_items"
  ON order_items
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Insert initial products
INSERT INTO products (name, description, price, category, image, unit) VALUES
('Frango Assado sem Recheio', 'Frango temperado com temperos especiais, assado no forno à lenha até ficar dourado e suculento', 50.00, 'carnes', 'https://images.pexels.com/photos/6210958/pexels-photo-6210958.jpeg?auto=compress&cs=tinysrgb&w=800', null),
('Frango Assado com Recheio', 'Frango temperado e recheado com farofa especial, assado no forno à lenha', 55.00, 'carnes', 'https://images.pexels.com/photos/8518261/pexels-photo-8518261.jpeg?auto=compress&cs=tinysrgb&w=800', null),
('Costela Tradicional', 'Costela bovina assada lentamente, macia e saborosa', 95.00, 'cortes', 'https://images.pexels.com/photos/5175533/pexels-photo-5175533.jpeg?auto=compress&cs=tinysrgb&w=800', 'kg'),
('Cupim', 'Cupim bovino assado com temperos especiais, extremamente macio e suculento', 95.00, 'cortes', 'https://images.pexels.com/photos/1105325/pexels-photo-1105325.jpeg?auto=compress&cs=tinysrgb&w=800', 'kg'),
('Maionese', 'Nossa famosa maionese temperada com ervas finas e um toque especial', 12.00, 'acompanhamentos', 'https://images.pexels.com/photos/4198015/pexels-photo-4198015.jpeg?auto=compress&cs=tinysrgb&w=800', null),
('Farofa', 'Nossa tradicional farofa temperada com bacon, ovos e temperos especiais', 8.00, 'acompanhamentos', 'https://images.pexels.com/photos/5778899/pexels-photo-5778899.jpeg?auto=compress&cs=tinysrgb&w=800', null),
('Coca-Cola 2L', 'Refrigerante Coca-Cola 2 litros gelado', 10.00, 'bebidas', 'https://images.pexels.com/photos/2899962/pexels-photo-2899962.jpeg?auto=compress&cs=tinysrgb&w=800', null),
('Guaraná 2L', 'Refrigerante Guaraná 2 litros gelado', 10.00, 'bebidas', 'https://images.pexels.com/photos/2775860/pexels-photo-2775860.jpeg?auto=compress&cs=tinysrgb&w=800', null);