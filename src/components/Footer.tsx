import { MapPin, Phone, Clock, Instagram, MessageCircle } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-gradient-to-b from-white to-emerald-50/20 border-t border-emerald-100/50">
      <div className="container mx-auto px-6 py-16">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-light text-foreground mb-6 tracking-tight">
              <span className="text-primary font-normal">지훈이의</span> 피자가게 <span className="text-primary">✦</span>
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed font-light">
              최고급 재료와 정교한 레시피로
              <br />
              완성된 프리미엄 아트산 피자.
              <br />
              지훈이의 피자를 경험하세요.
            </p>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">매장 정보</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                서울시 강남구 피자로 123
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-primary" />
                02-1234-5678
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                매일 11:00 - 22:00
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-semibold text-foreground mb-4">소셜 미디어</h4>
            <div className="flex gap-3">
              <a
                href="#"
                className="p-2.5 bg-secondary rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="p-2.5 bg-secondary rounded-full hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <MessageCircle className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p className="font-light">© 2024 지훈이의 피자가게. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
