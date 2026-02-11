import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, X, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@supabase/supabase-js";
import { products } from "@/data/products";

// Supabase 클라이언트 (하드코딩)
const SUPABASE_URL = "https://urafaazlxhyeurdqmkbz.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVyYWZhYXpseGh5ZXVyZHFta2J6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA3OTUwMDMsImV4cCI6MjA4NjM3MTAwM30.Wom0kTIFXiZCBs_rrcD5MuPLsiZhBZJEStJxWD1PLeg";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// OpenAI API 설정 (하드코딩)
const OPENAI_API_KEY = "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";
const OPENAI_MODEL = "gpt-4o-mini"; // OpenAI의 가장 가벼운 모델

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const [userId, setUserId] = useState<string | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // 사용자 정보 가져오기
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserId(data.user.id);
      }
    });
  }, []);

  // 채팅창이 열릴 때 DB에서 메시지 불러오기
  useEffect(() => {
    if (isOpen) {
      loadMessages();
    }
  }, [isOpen, sessionId]);

  const loadMessages = async () => {
    try {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: true });

      if (error) {
        console.error("메시지 로드 오류:", error);
        // 기본 환영 메시지 표시
        setMessages([
          {
            id: "welcome",
            text: "안녕하세요! 지훈이의 피자가게입니다. 무엇을 도와드릴까요?",
            sender: "bot",
            timestamp: new Date(),
          },
        ]);
        return;
      }

      if (data && data.length > 0) {
        const loadedMessages: Message[] = data.map((msg) => ({
          id: msg.id,
          text: msg.message,
          sender: msg.sender as "user" | "bot",
          timestamp: new Date(msg.created_at),
        }));
        setMessages(loadedMessages);
      } else {
        // 메시지가 없으면 환영 메시지 표시
        setMessages([
          {
            id: "welcome",
            text: "안녕하세요! 지훈이의 피자가게입니다. 무엇을 도와드릴까요?",
            sender: "bot",
            timestamp: new Date(),
          },
        ]);
      }
    } catch (error) {
      console.error("메시지 로드 오류:", error);
      setMessages([
        {
          id: "welcome",
          text: "안녕하세요! 지훈이의 피자가게입니다. 무엇을 도와드릴까요?",
          sender: "bot",
          timestamp: new Date(),
        },
      ]);
    }
  };

  const saveMessage = async (message: string, sender: "user" | "bot") => {
    try {
      const { error } = await supabase.from("chat_messages").insert({
        user_id: userId,
        session_id: sessionId,
        message: message,
        sender: sender,
      });

      if (error) {
        console.error("메시지 저장 오류:", error);
      }
    } catch (error) {
      console.error("메시지 저장 오류:", error);
    }
  };

  // Function Calling용 함수들 정의
  const availableFunctions: Record<string, (args: any) => any> = {
    search_products: (args: { query: string }) => {
      const query = args.query?.toLowerCase() || "";
      const matched = products.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.ingredients.toLowerCase().includes(query)
      );
      return {
        count: matched.length,
        products: matched.map((p) => ({
          name: p.name,
          price: p.price,
          description: p.description,
          category: p.category,
        })),
      };
    },
    get_product_by_category: (args: { category: string }) => {
      const category = args.category || "";
      const matched = products.filter((p) => p.category === category);
      return {
        category,
        count: matched.length,
        products: matched.map((p) => ({
          name: p.name,
          price: p.price,
          description: p.description,
        })),
      };
    },
    get_all_products: () => {
      return {
        count: products.length,
        products: products.map((p) => ({
          name: p.name,
          price: p.price,
          description: p.description,
          category: p.category,
        })),
      };
    },
    calculate_total_price: (args: { items: Array<{ name: string; quantity: number }> }) => {
      const items = args.items || [];
      let total = 0;
      const details: Array<{ name: string; quantity: number; price: number; subtotal: number }> = [];

      items.forEach((item) => {
        const product = products.find((p) => p.name === item.name);
        if (product) {
          const subtotal = product.price * item.quantity;
          total += subtotal;
          details.push({
            name: product.name,
            quantity: item.quantity,
            price: product.price,
            subtotal,
          });
        }
      });

      return {
        total,
        details,
        formatted_total: new Intl.NumberFormat("ko-KR").format(total) + "원",
      };
    },
  };

  // Function Calling용 함수 정의 (OpenAI 형식)
  const functions = [
    {
      name: "search_products",
      description: "상품 이름, 설명, 카테고리, 재료로 상품을 검색합니다.",
      parameters: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "검색할 키워드 (상품명, 설명, 카테고리, 재료 등)",
          },
        },
        required: ["query"],
      },
    },
    {
      name: "get_product_by_category",
      description: "카테고리별로 상품 목록을 조회합니다. (베스트셀러, 트렌드, 매니아)",
      parameters: {
        type: "object",
        properties: {
          category: {
            type: "string",
            enum: ["베스트셀러", "트렌드", "매니아"],
            description: "조회할 카테고리",
          },
        },
        required: ["category"],
      },
    },
    {
      name: "get_all_products",
      description: "모든 상품 목록을 조회합니다.",
      parameters: {
        type: "object",
        properties: {},
        required: [],
      },
    },
    {
      name: "calculate_total_price",
      description: "여러 상품의 총 가격을 계산합니다.",
      parameters: {
        type: "object",
        properties: {
          items: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: {
                  type: "string",
                  description: "상품 이름",
                },
                quantity: {
                  type: "number",
                  description: "수량",
                },
              },
              required: ["name", "quantity"],
            },
          },
        },
        required: ["items"],
      },
    },
  ];

  const callOpenAI = async (userInput: string, conversationHistory: Message[]) => {
    try {
      // 대화 히스토리를 OpenAI 형식으로 변환
      const messages: Array<{
        role: string;
        content?: string;
        function_call?: any;
        name?: string;
      }> = conversationHistory
        .filter((msg) => msg.id !== "welcome" && !msg.text.includes("현재 판매 중인 상품 목록"))
        .map((msg) => ({
          role: msg.sender === "user" ? "user" : "assistant",
          content: msg.text,
        }));

      // 시스템 프롬프트 추가
      const systemPrompt = `당신은 지훈이의 피자가게의 친절한 고객 상담 챗봇입니다. 
고객의 질문에 친절하고 도움이 되는 답변을 해주세요. 상품 정보, 주문, 배달 등에 대해 안내할 수 있습니다.
상품 정보가 필요할 때는 제공된 함수를 사용하여 정확한 정보를 제공하세요.`;

      // 첫 번째 API 호출
      let response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: OPENAI_MODEL,
          messages: [
            { role: "system", content: systemPrompt },
            ...messages,
            { role: "user", content: userInput },
          ],
          functions,
          function_call: "auto",
          temperature: 0.7,
          max_tokens: 500,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      let data = await response.json();
      let assistantMessage = data.choices[0]?.message;

      // Function Calling이 필요한 경우
      if (assistantMessage.function_call) {
        const functionName = assistantMessage.function_call.name;
        const functionArgs = JSON.parse(assistantMessage.function_call.arguments || "{}");

        // 함수 실행
        const functionResult = availableFunctions[functionName](functionArgs);

        // 함수 결과를 메시지에 추가하고 다시 API 호출
        messages.push(assistantMessage);
        messages.push({
          role: "function",
          name: functionName,
          content: JSON.stringify(functionResult),
        });

        // 두 번째 API 호출 (함수 결과를 포함)
        response = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${OPENAI_API_KEY}`,
          },
          body: JSON.stringify({
            model: OPENAI_MODEL,
            messages: [
              { role: "system", content: systemPrompt },
              ...messages,
            ],
            functions,
            function_call: "auto",
            temperature: 0.7,
            max_tokens: 500,
          }),
        });

        if (!response.ok) {
          throw new Error(`OpenAI API error: ${response.statusText}`);
        }

        data = await response.json();
        assistantMessage = data.choices[0]?.message;
      }

      return assistantMessage?.content || "죄송합니다. 응답을 생성할 수 없습니다.";
    } catch (error) {
      console.error("OpenAI API 호출 오류:", error);
      throw error;
    }
  };

  // 메시지 추가 시 스크롤을 맨 아래로
  useEffect(() => {
    if (isOpen && scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages, isOpen]);

  // 채팅창 열릴 때 입력창 포커스
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const userMessageText = inputValue.trim();

    // 사용자 메시지 추가
    const userMessage: Message = {
      id: Date.now().toString(),
      text: userMessageText,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    
    // DB에 사용자 메시지 저장
    await saveMessage(userMessageText, "user");
    
    setInputValue("");

    // "테스트" 키워드 체크
    if (userMessageText === "테스트") {
      // 상품 이름과 가격 목록 생성
      const productList = products.map((product, index) => {
        const price = new Intl.NumberFormat("ko-KR").format(product.price);
        return `${index + 1}. ${product.name} - ${price}원`;
      }).join("\n");
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `현재 판매 중인 상품 목록입니다:\n\n${productList}\n\n총 ${products.length}개의 상품이 있습니다.`,
        sender: "bot",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botMessage]);
      
      // DB에 봇 메시지 저장
      await saveMessage(botMessage.text, "bot");
    } else {
      // OpenAI API 호출
      try {
        const botResponse = await callOpenAI(userMessageText, messages);
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: botResponse,
          sender: "bot",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, botMessage]);
        
        // DB에 봇 메시지 저장
        await saveMessage(botResponse, "bot");
      } catch (error) {
        // OpenAI API 오류 시 기본 응답
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: "죄송합니다. 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.",
          sender: "bot",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
        await saveMessage(errorMessage.text, "bot");
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <>
      {/* 채팅 버튼 (오른쪽 아래 고정) */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 bg-primary hover:bg-primary/90",
          isOpen ? "hidden" : "flex items-center justify-center"
        )}
        size="icon"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>

      {/* 채팅창 */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] bg-white border border-emerald-200/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          {/* 헤더 */}
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-white p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MessageCircle className="h-5 w-5" />
              <h3 className="font-light tracking-wide">고객 상담</h3>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-white hover:bg-white/20 rounded-full"
              onClick={() => setIsOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* 메시지 영역 */}
          <ScrollArea className="flex-1 p-5 bg-gradient-to-b from-emerald-50/20 to-white" ref={scrollAreaRef}>
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    message.sender === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-3 shadow-sm",
                      message.sender === "user"
                        ? "bg-emerald-600 text-white"
                        : "bg-white text-foreground border border-emerald-100"
                    )}
                  >
                    <p className="text-sm whitespace-pre-wrap break-words font-light leading-relaxed">
                      {message.text}
                    </p>
                    <p
                      className={cn(
                        "text-xs mt-2",
                        message.sender === "user"
                          ? "text-white/70"
                          : "text-muted-foreground"
                      )}
                    >
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>

          {/* 입력 영역 */}
          <div className="border-t border-emerald-100/50 p-4 bg-white">
            <div className="flex gap-2">
              <Input
                ref={inputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="메시지를 입력하세요..."
                className="flex-1 rounded-full border-emerald-200 focus:border-emerald-400"
              />
              <Button
                onClick={handleSend}
                disabled={!inputValue.trim()}
                size="icon"
                className="h-10 w-10 rounded-full bg-emerald-600 hover:bg-emerald-700"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatWidget;

