import { Button } from "@/components/ui/button";
import { ChevronDown } from "lucide-react";
import pizzaCheese from "@/assets/pizza-cheese.jpg";
import { smoothScrollToElement } from "@/lib/scroll";

const HeroSection = () => {
  const scrollToMenu = () => {
    smoothScrollToElement("menu", 80, 900);
  };

  return (
    <section className="relative min-h-[90vh] flex items-center bg-gradient-to-b from-emerald-50/30 via-white to-emerald-50/20 overflow-hidden">
      {/* Premium Background Pattern */}
      <div className="absolute inset-0 opacity-[0.02]">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M50 50m-2 0a2 2 0 1 1 4 0a2 2 0 1 1 -4 0' fill='%23000000'/%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="container mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Text Content - Premium Typography */}
          <div className="space-y-8 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-5 py-2 bg-primary/5 border border-primary/20 rounded-full">
              <span className="text-primary text-xs font-light tracking-[0.2em] uppercase">Premium Artisan Pizza</span>
            </div>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-light text-foreground leading-[1.1] tracking-tight">
              <span className="text-primary font-normal">지훈이의</span>
              <br />
              <span className="font-extralight">피자가게</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-lg font-light leading-relaxed">
              미식가를 위한 프리미엄 피자.
              <br />
              최고급 재료와 정교한 레시피로 완성된 지훈이의 피자를 경험하세요.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Button 
                variant="default" 
                size="lg" 
                onClick={scrollToMenu}
                className="px-8 py-6 text-base font-light tracking-wide rounded-full bg-primary hover:bg-primary/90 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                메뉴 보기
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="px-8 py-6 text-base font-light tracking-wide rounded-full border-2 hover:bg-foreground hover:text-background transition-all duration-300"
              >
                주문하기
              </Button>
            </div>
            <div className="flex items-center gap-8 pt-6 text-sm text-muted-foreground font-light">
              <div className="flex items-center gap-2">
                <span className="text-lg">✦</span>
                <span>프리미엄 배달</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg">✦</span>
                <span>정시 배송</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-lg">✦</span>
                <span>아트산 피자</span>
              </div>
            </div>
          </div>

          {/* Hero Image - Premium Design */}
          <div className="relative animate-fade-in-up stagger-2">
            <div className="relative z-10 rounded-[2rem] overflow-hidden shadow-2xl transform hover:scale-[1.01] transition-all duration-700 border border-border/50">
              <img
                src={pizzaCheese}
                alt="지훈이의 피자가게 시그니처 치즈 피자"
                className="w-full h-[500px] lg:h-[600px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
            </div>
            {/* Premium badge */}
            <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl p-6 shadow-xl border border-border/50 animate-float z-20">
              <div className="flex items-center gap-4">
                <div className="text-3xl">⭐</div>
                <div>
                  <p className="font-light text-foreground text-lg">4.9</p>
                  <p className="text-xs text-muted-foreground font-light tracking-wide">1,234 Reviews</p>
                </div>
              </div>
            </div>
            {/* Premium decoration with emerald */}
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-emerald-200/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-emerald-300/15 rounded-full blur-3xl" />
          </div>
        </div>
      </div>

      {/* Premium Scroll indicator */}
      <button
        onClick={scrollToMenu}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 text-muted-foreground/60 hover:text-primary transition-all duration-300 cursor-pointer group"
      >
        <span className="text-xs font-light tracking-[0.2em] uppercase">Scroll</span>
        <ChevronDown className="h-5 w-5 animate-bounce group-hover:scale-110 transition-transform" />
      </button>
    </section>
  );
};

export default HeroSection;
