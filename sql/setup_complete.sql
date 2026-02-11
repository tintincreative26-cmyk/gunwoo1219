-- =====================================================
-- 지훈이의 피자가게 데이터베이스 완전 설정 스크립트
-- =====================================================
-- 이 파일 하나만 실행하면 테이블 생성 + 샘플 데이터 삽입까지 완료됩니다.
-- Supabase SQL Editor나 psql에 그대로 붙여넣어 실행하세요.
-- =====================================================

-- =====================================================
-- 1단계: 테이블 생성
-- =====================================================

-- 필수 확장 기능 활성화
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 상품(products) 테이블 생성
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

-- 고객(customers) 테이블 생성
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

-- 주문(orders) 테이블 생성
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

-- 기존 orders 테이블에 컬럼 추가 (없는 경우)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'customer_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_id uuid REFERENCES customers(id) ON DELETE SET NULL;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'orders' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE orders ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();
  END IF;
END $$;

-- 채팅 메시지(chat_messages) 테이블 생성
CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id text NOT NULL,
  message text NOT NULL,
  sender text NOT NULL CHECK (sender IN ('user', 'bot')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_products_product_id ON products(product_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_customers_user_id ON customers(user_id);
CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
CREATE INDEX IF NOT EXISTS idx_customers_created_at ON customers(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_chat_messages_user_id ON chat_messages(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session_id ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON chat_messages(created_at DESC);

-- updated_at 자동 업데이트 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 트리거 생성
DO $$
BEGIN
  -- products 트리거
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_products_updated_at' AND tgrelid = 'products'::regclass) THEN
    DROP TRIGGER update_products_updated_at ON products;
  END IF;
  CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  
  -- customers 트리거
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_customers_updated_at' AND tgrelid = 'customers'::regclass) THEN
    DROP TRIGGER update_customers_updated_at ON customers;
  END IF;
  CREATE TRIGGER update_customers_updated_at BEFORE UPDATE ON customers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  
  -- orders 트리거
  IF EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_orders_updated_at' AND tgrelid = 'orders'::regclass) THEN
    DROP TRIGGER update_orders_updated_at ON orders;
  END IF;
  CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
END $$;

-- 채팅 메시지 테이블 RLS 설정
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- RLS 정책 생성 (이미 존재하면 스킵)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'chat_messages'
      AND policyname = 'Users can view their own messages'
  ) THEN
    CREATE POLICY "Users can view their own messages"
      ON chat_messages
      FOR SELECT
      USING (auth.uid() = user_id OR user_id IS NULL);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'chat_messages'
      AND policyname = 'Users can insert their own messages'
  ) THEN
    CREATE POLICY "Users can insert their own messages"
      ON chat_messages
      FOR INSERT
      WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
  END IF;
END $$;

-- =====================================================
-- 2단계: 상품 데이터 삽입
-- =====================================================
INSERT INTO products (product_id, name, description, concept, marketing_point, price, image_url_main, category, ingredients)
VALUES
  ('1', '치즈 피자', '4가지 치즈가 듬뿍! 치즈 러버를 위한 피자', '클래식', '늘어나는 치즈의 향연', 18000, '@/assets/pizza-cheese.jpg', '베스트셀러', '모짜렐라, 체다, 고르곤졸라, 파마산 치즈'),
  ('2', '페퍼로니 피자', '바삭하게 구운 페퍼로니의 풍미', '클래식', '정통 아메리칸 스타일', 19000, '@/assets/pizza-pepperoni.jpg', '베스트셀러', '페퍼로니, 모짜렐라 치즈, 토마토 소스'),
  ('3', '불고기 피자', '달콤한 한식 불고기와 피자의 완벽한 조화', '퓨전', '한국인이 사랑하는 맛', 22000, '@/assets/pizza-bulgogi.jpg', '베스트셀러', '불고기, 양파, 파프리카, 모짜렐라 치즈'),
  ('4', '바질 크림 피자', '신선한 바질과 리코타 치즈의 프리미엄 조합', '프리미엄', '이탈리아 정통 레시피', 24000, '@/assets/pizza-basil.jpg', '트렌드', '바질 페스토, 리코타 치즈, 올리브 오일'),
  ('5', '트러플 버섯 피자', '향긋한 트러플 오일과 다양한 버섯의 깊은 맛', '프리미엄', '미식가를 위한 선택', 28000, '@/assets/pizza-mushroom.jpg', '매니아', '트러플 오일, 표고버섯, 양송이, 새송이'),
  ('6', '쉬림프 피자', '탱글탱글 새우와 크리미한 소스', '시푸드', '바다의 신선함', 25000, '@/assets/pizza-shrimp.jpg', '트렌드', '통새우, 마늘 크림소스, 모짜렐라 치즈'),
  ('7', '고구마 피자', '달콤한 고구마 무스와 베이컨의 조화', '스위트', '달콤함이 필요할 때', 21000, '@/assets/pizza-goguma.jpg', '베스트셀러', '고구마 무스, 베이컨, 마요네즈'),
  ('8', '옥수수 피자', '알알이 씹히는 달콤한 옥수수', '스위트', '아이들이 좋아하는', 18000, '@/assets/pizza-corn.jpg', '매니아', '스위트콘, 마요네즈, 모짜렐라 치즈'),
  ('9', '핫치킨 피자', '매콤한 치킨과 고소한 치즈의 만남', '스파이시', '매운맛 매니아를 위한', 23000, '@/assets/pizza-chicken.jpg', '트렌드', '양념치킨, 청양고추, 모짜렐라 치즈'),
  ('10', '하와이안 피자', '상큼한 파인애플과 베이컨의 클래식', '클래식', '달콤 짭짤의 조화', 20000, '@/assets/pizza-pineapple.jpg', '매니아', '파인애플, 베이컨, 모짜렐라 치즈')
ON CONFLICT (product_id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  concept = EXCLUDED.concept,
  marketing_point = EXCLUDED.marketing_point,
  price = EXCLUDED.price,
  image_url_main = EXCLUDED.image_url_main,
  category = EXCLUDED.category,
  ingredients = EXCLUDED.ingredients,
  updated_at = now();

-- =====================================================
-- 3단계: 샘플 고객 및 주문 데이터 삽입
-- =====================================================
DO $$
DECLARE
  customer1_id uuid;
  customer2_id uuid;
  customer3_id uuid;
BEGIN
  -- 고객 1: 김철수
  INSERT INTO customers (user_id, name, email, phone, address, postal_code)
  VALUES (NULL, '김철수', 'kim.chulsoo@sample.com', '010-1234-5678', '서울특별시 강남구 테헤란로 123', '06142')
  ON CONFLICT (email) DO NOTHING
  RETURNING id INTO customer1_id;
  
  IF customer1_id IS NULL THEN
    SELECT id INTO customer1_id FROM customers WHERE email = 'kim.chulsoo@sample.com';
  END IF;

  -- 고객 2: 이영희
  INSERT INTO customers (user_id, name, email, phone, address, postal_code)
  VALUES (NULL, '이영희', 'lee.younghee@sample.com', '010-2345-6789', '서울특별시 서초구 서초대로 456', '06511')
  ON CONFLICT (email) DO NOTHING
  RETURNING id INTO customer2_id;
  
  IF customer2_id IS NULL THEN
    SELECT id INTO customer2_id FROM customers WHERE email = 'lee.younghee@sample.com';
  END IF;

  -- 고객 3: 박민수
  INSERT INTO customers (user_id, name, email, phone, address, postal_code)
  VALUES (NULL, '박민수', 'park.minsu@sample.com', '010-3456-7890', '서울특별시 송파구 올림픽로 789', '05510')
  ON CONFLICT (email) DO NOTHING
  RETURNING id INTO customer3_id;
  
  IF customer3_id IS NULL THEN
    SELECT id INTO customer3_id FROM customers WHERE email = 'park.minsu@sample.com';
  END IF;

  -- 주문 1: 김철수의 주문
  INSERT INTO orders (order_id, user_id, customer_id, order_name, customer_name, amount, status, payment_key, items)
  VALUES (
    'SAMPLE-ORDER-001',
    NULL,
    customer1_id,
    '치즈 피자 외 1건',
    '김철수',
    55000,
    'paid',
    'sample_payment_key_001',
    '[{"productId": "1", "name": "치즈 피자", "price": 18000, "quantity": 2}, {"productId": "2", "name": "페퍼로니 피자", "price": 19000, "quantity": 1}]'::jsonb
  )
  ON CONFLICT (order_id) DO NOTHING;

  -- 주문 2: 이영희의 주문
  INSERT INTO orders (order_id, user_id, customer_id, order_name, customer_name, amount, status, payment_key, items)
  VALUES (
    'SAMPLE-ORDER-002',
    NULL,
    customer2_id,
    '불고기 피자 외 2건',
    '이영희',
    74000,
    'paid',
    'sample_payment_key_002',
    '[{"productId": "3", "name": "불고기 피자", "price": 22000, "quantity": 1}, {"productId": "4", "name": "바질 크림 피자", "price": 24000, "quantity": 1}, {"productId": "5", "name": "트러플 버섯 피자", "price": 28000, "quantity": 1}]'::jsonb
  )
  ON CONFLICT (order_id) DO NOTHING;

END $$;

-- =====================================================
-- 완료 메시지 및 확인
-- =====================================================
DO $$
BEGIN
  RAISE NOTICE '✅ 데이터베이스 설정이 완료되었습니다!';
  RAISE NOTICE '';
  RAISE NOTICE '생성된 테이블:';
  RAISE NOTICE '  - products (상품)';
  RAISE NOTICE '  - customers (고객)';
  RAISE NOTICE '  - orders (주문)';
  RAISE NOTICE '  - chat_messages (채팅 메시지)';
  RAISE NOTICE '';
  RAISE NOTICE '삽입된 데이터:';
  RAISE NOTICE '  - 상품: 10개';
  RAISE NOTICE '  - 고객: 3명';
  RAISE NOTICE '  - 주문: 2개';
END $$;

-- 데이터 확인 쿼리
SELECT 'products' as table_name, COUNT(*) as count FROM products
UNION ALL
SELECT 'customers', COUNT(*) FROM customers
UNION ALL
SELECT 'orders', COUNT(*) FROM orders;

