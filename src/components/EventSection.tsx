import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const EventSection = () => {
  const navigate = useNavigate();

  const goToMenu = () => navigate("/", { state: { scrollTo: "menu" } });
  const goToCart = () => navigate("/", { state: { scrollTo: "cart" } });

  return (
    <section id="events" className="py-20 bg-gradient-to-b from-emerald-50/40 via-white to-emerald-50/30">
      <div className="container mx-auto px-6 max-w-4xl space-y-8 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-primary font-light">Review Event</p>
        <h2 className="text-4xl md:text-5xl font-light text-foreground tracking-tight">리뷰 이벤트 진행 중</h2>
        <p className="text-lg text-muted-foreground leading-relaxed font-light max-w-2xl mx-auto">
          주문 후 후기 마지막 줄에 <span className="font-normal text-primary">#지훈아 피자빵먹어</span> 를 입력해 주세요.
          <br />
          해시태그를 남겨주신 모든 분께 시원한 음료 서비스를 드립니다. 사랑 가득한 리뷰로 지훈이의 피자가게를 응원해 주세요!
        </p>
        <div className="flex flex-wrap justify-center gap-4 pt-4">
          <Button 
            variant="default" 
            size="lg" 
            onClick={goToMenu}
            className="px-8 py-6 rounded-full font-light tracking-wide"
          >
            메뉴 보러가기
          </Button>
          <Button 
            variant="outline" 
            size="lg" 
            onClick={goToCart}
            className="px-8 py-6 rounded-full font-light tracking-wide border-2"
          >
            장바구니 확인
          </Button>
        </div>
      </div>
    </section>
  );
};

export default EventSection;

