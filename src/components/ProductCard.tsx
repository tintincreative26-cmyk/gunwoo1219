import { Button } from "@/components/ui/button";
import { ShoppingCart, Heart } from "lucide-react";
import type { Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { useFavorites } from "@/hooks/useFavorites";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

interface ProductCardProps {
  product: Product;
  index: number;
}

const ProductCard = ({ product, index }: ProductCardProps) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("ko-KR").format(price);
  };

  const { addItem } = useCart();
  const { toast } = useToast();
  const { isFavorite, toggleFavorite } = useFavorites();
  const navigate = useNavigate();

  const handleFavoriteClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const result = await toggleFavorite(product.id);
    if (result && "error" in result && result.error) {
      if (result.error === "LOGIN_REQUIRED") {
        toast({
          title: "로그인이 필요해요",
          description: "즐겨찾기는 로그인 후 이용할 수 있어요.",
        });
      } else {
        toast({
          title: "즐겨찾기 처리 실패",
          description: result.error,
          variant: "destructive",
        });
      }
    }
  };

  const favoriteActive = isFavorite(product.id);

  const handleNavigateDetail = () => {
    navigate(`/products/${product.id}`);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleNavigateDetail();
    }
  };

  return (
    <article
      className={`group relative bg-white rounded-[1.5rem] overflow-hidden shadow-lg hover:shadow-2xl border border-border/50 transition-all duration-700 hover:-translate-y-1 animate-fade-in-up opacity-0 stagger-${(index % 6) + 1}`}
      onClick={handleNavigateDetail}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={0}
    >
      {/* Image Container - Premium */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={product.image_url_main}
          alt={`${product.name} - ${product.description}`}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        
        {/* Category Badge - Premium */}
        <span className="absolute top-5 left-5 px-4 py-1.5 bg-white/95 backdrop-blur-md rounded-full text-xs font-light tracking-wide text-foreground border border-border/30">
          {product.category}
        </span>

        {/* Wishlist Button - Premium */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-pressed={favoriteActive}
          className={`absolute top-5 right-5 p-2.5 rounded-full transition-all duration-300 ${
            favoriteActive
              ? "bg-primary text-foreground shadow-xl"
              : "bg-white/95 backdrop-blur-md text-foreground/70 hover:bg-primary hover:text-foreground border border-border/30"
          }`}
        >
          <Heart className={`h-4 w-4 ${favoriteActive ? "fill-current" : ""}`} />
        </button>

        {/* Quick Add Button - Premium */}
        <div className="absolute bottom-5 left-5 right-5 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-6 group-hover:translate-y-0">
          <Button
            variant="default"
            className="w-full rounded-full bg-primary hover:bg-primary/90 text-foreground font-light tracking-wide shadow-xl"
            size="default"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              addItem(product, 1);
              toast({
                title: "장바구니에 담았어요",
                description: `${product.name}을(를) 추가했습니다.`,
              });
            }}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            장바구니 담기
          </Button>
        </div>
      </div>

      {/* Content - Premium */}
      <div className="p-6">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="text-xl font-light text-foreground group-hover:text-primary transition-colors tracking-tight">
            {product.name}
          </h3>
          <span className="px-3 py-1 bg-accent/5 text-accent text-xs font-light rounded-full border border-accent/20">
            {product.concept}
          </span>
        </div>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2 font-light leading-relaxed">
          {product.description}
        </p>
        <div className="flex items-center justify-between pt-2 border-t border-border/30">
          <p className="text-2xl font-light text-primary tracking-tight">
            {formatPrice(product.price)}
            <span className="text-sm font-light text-muted-foreground ml-1">원</span>
          </p>
          <p className="text-xs text-muted-foreground font-light">
            {product.marketing_point}
          </p>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
