-- =====================================================
-- 지훈이의 피자가게 데이터베이스 전체 설정 스크립트
-- =====================================================
-- Supabase SQL Editor나 psql에 그대로 붙여넣어 실행하세요.
-- 이미 존재하는 테이블이 있어도 에러 없이 실행됩니다.
-- 실행 순서: 이 파일 하나만 실행하면 모든 테이블이 생성됩니다.
-- =====================================================

-- 1. 필수 확장 기능 활성화
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =====================================================
-- 2. 상품(products) 테이블 생성
-- =====================================================
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  concept text,
  marketing_point text,
  price bigint NOT NULL,
  image_url_main text,
  category text NOT NULL,
  ingredients text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- products 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_products_product_id ON products(product_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);

-- =====================================================
-- 3. 고객(customers) 테이블 생성
-- =====================================================
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text UNIQUE,
  phone text,
  address text,
  postal_code text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- customers 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_customers_user_id ON customers(user_id);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers(created_at DESC);

-- =====================================================
-- 4. 주문(orders) 테이블 생성
-- =====================================================
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id text UNIQUE NOT NULL,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  order_name text NOT NULL,
  customer_name text,
  amount bigint NOT NULL,
  status text NOT NULL DEFAULT 'paid',
  payment_key text,
  items jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 기존 orders 테이블에 customer_id 컬럼이 없으면 추가
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' 
    AND column_name = 'customer_id'
  ) THEN
    ALTER TABLE orders 
    ADD COLUMN customer_id uuid REFERENCES customers(id) ON DELETE SET NULL;
  END IF;
END $$;

-- 기존 orders 테이블에 updated_at 컬럼이 없으면 추가
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' 
    AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE orders 
    ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();
  END IF;
END $$;

-- orders 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);

-- =====================================================
-- 5. updated_at 자동 업데이트 트리거 함수 생성
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- =====================================================
-- 6. 각 테이블에 updated_at 트리거 생성
-- =====================================================

-- products 트리거
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_products_updated_at' 
    AND tgrelid = 'products'::regclass
  ) THEN
    DROP TRIGGER update_products_updated_at ON products;
  END IF;
  
  CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
END $$;

-- customers 트리거
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_customers_updated_at' 
    AND tgrelid = 'customers'::regclass
  ) THEN
    DROP TRIGGER update_customers_updated_at ON customers;
  END IF;
  
  CREATE TRIGGER update_customers_updated_at
    BEFORE UPDATE ON customers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
END $$;

-- orders 트리거
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger 
    WHERE tgname = 'update_orders_updated_at' 
    AND tgrelid = 'orders'::regclass
  ) THEN
    DROP TRIGGER update_orders_updated_at ON orders;
  END IF;
  
  CREATE TRIGGER update_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
END $$;

-- =====================================================
-- 완료 메시지
-- =====================================================
DO $$
BEGIN
  RAISE NOTICE '✅ 데이터베이스 설정이 완료되었습니다!';
  RAISE NOTICE '생성된 테이블: products, customers, orders';
  RAISE NOTICE '다음 단계: insert_products.sql과 insert_sample_data.sql을 실행하여 샘플 데이터를 추가하세요.';
END $$;

