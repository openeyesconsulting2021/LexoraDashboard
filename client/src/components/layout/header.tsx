import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, Globe } from "lucide-react";

export default function Header() {
  const [location] = useLocation();

  const getPageTitle = () => {
    switch (location) {
      case "/": return "لوحة التحكم";
      case "/cases": return "إدارة القضايا والدعاوى";
      case "/clients": return "إدارة العملاء";
      case "/documents": return "إدارة الوثائق";
      case "/tasks": return "إدارة المهام والتذكيرات";
      case "/users": return "إدارة المستخدمين";
      default: return "نظام إدارة المكتب القانوني";
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-xl font-semibold text-slate-800">
              {getPageTitle()}
            </h1>
          </div>
          
          <div className="flex items-center space-x-4 space-x-reverse">
            <div className="relative">
              <Button 
                variant="ghost" 
                size="sm"
                className="relative p-2 text-slate-600 hover:text-slate-800 rounded-full"
              >
                <Bell className="h-5 w-5" />
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
                >
                  3
                </Badge>
              </Button>
            </div>
            
            <div className="relative">
              <Button variant="outline" size="sm" className="text-sm">
                <Globe className="h-4 w-4 ml-2" />
                العربية
              </Button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
