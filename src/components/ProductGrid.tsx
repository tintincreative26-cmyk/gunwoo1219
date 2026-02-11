import { useState, useMemo } from "react";
import ProductCard from "@/components/ProductCard";
import CategoryFilter from "@/components/CategoryFilter";
import { products, type Category } from "@/data/products";

const ProductGrid = () => {
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);

  const categories: Category[] = ["베스트셀러", "트렌드", "매니아"];

  const filteredProducts = useMemo(() => {
    if (!activeCategory) return products;
    return products.filter((product) => product.category === activeCategory);
  }, [activeCategory]);

  return (
    <section id="menu" className="py-24 bg-gradient-to-b from-white via-emerald-50/20 to-white">
      <div className="container mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16 animate-fade-in-up">
          <span className="inline-flex items-center gap-2 px-5 py-2 bg-primary/5 border border-primary/20 rounded-full text-primary font-light text-xs tracking-[0.2em] uppercase mb-6">
            Premium Menu
          </span>
          <h2 className="text-4xl md:text-5xl font-light text-foreground mb-6 tracking-tight">
            지훈이의 <span className="text-primary font-normal">시그니처 피자</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto font-light text-lg leading-relaxed">
            최고급 재료와 정교한 레시피로 완성된
            <br />
            지훈이의 프리미엄 피자를 만나보세요.
          </p>
        </div>

        {/* Category Filter */}
        <CategoryFilter
          categories={categories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {/* Product Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground">해당 카테고리에 상품이 없습니다.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductGrid;
