import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Scale, 
  LayoutDashboard, 
  Folder, 
  Users, 
  FileText, 
  CheckSquare, 
  UserCog, 
  LogOut,
  User 
} from "lucide-react";

export default function Sidebar() {
  const [location, setLocation] = useLocation();
  const { user, logout } = useAuth();

  const navigation = [
    {
      name: "لوحة التحكم",
      href: "/",
      icon: LayoutDashboard,
      roles: ["admin", "lawyer", "secretary"]
    },
    {
      name: "الدعاوى والقضايا",
      href: "/cases",
      icon: Folder,
      roles: ["admin", "lawyer", "secretary"]
    },
    {
      name: "العملاء",
      href: "/clients",
      icon: Users,
      roles: ["admin", "lawyer", "secretary"]
    },
    {
      name: "الوثائق",
      href: "/documents",
      icon: FileText,
      roles: ["admin", "lawyer", "secretary"]
    },
    {
      name: "المهام والتذكيرات",
      href: "/tasks",
      icon: CheckSquare,
      roles: ["admin", "lawyer", "secretary"]
    },
    {
      name: "إدارة المستخدمين",
      href: "/users",
      icon: UserCog,
      roles: ["admin"]
    }
  ];

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin": return "مدير النظام";
      case "lawyer": return "محامي";
      case "secretary": return "سكرتيرة";
      default: return role;
    }
  };

  const filteredNavigation = navigation.filter(item => 
    item.roles.includes(user?.role || "")
  );

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-64 bg-white shadow-lg sidebar-transition">
      {/* Header */}
      <div className="flex items-center justify-between h-16 px-6 border-b border-slate-200">
        <div className="flex items-center">
          <div className="h-8 w-8 bg-primary rounded-full flex items-center justify-center">
            <Scale className="h-4 w-4 text-white" />
          </div>
          <div className="mr-3">
            <h2 className="text-lg font-semibold text-slate-800">المكتب القانوني</h2>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="mt-6">
        <div className="px-3 space-y-1">
          {filteredNavigation.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <Button
                key={item.name}
                variant={isActive ? "secondary" : "ghost"}
                className={`w-full justify-start h-10 px-3 ${
                  isActive 
                    ? "bg-primary/10 text-primary hover:bg-primary/20" 
                    : "text-slate-700 hover:bg-slate-100"
                }`}
                onClick={() => setLocation(item.href)}
              >
                <Icon className="h-4 w-4 ml-3" />
                {item.name}
              </Button>
            );
          })}
        </div>
      </nav>

      {/* User Info & Logout */}
      <div className="absolute bottom-0 w-full p-4 border-t border-slate-200">
        <div className="flex items-center mb-3">
          <div className="h-8 w-8 bg-slate-200 rounded-full flex items-center justify-center">
            <User className="h-4 w-4 text-slate-600" />
          </div>
          <div className="mr-3 flex-1">
            <p className="text-sm font-medium text-slate-700">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-slate-500">
              {user?.role && getRoleLabel(user.role)}
            </p>
          </div>
        </div>
        <Button 
          variant="outline" 
          size="sm"
          onClick={logout}
          className="w-full justify-start text-slate-600 hover:text-slate-800"
        >
          <LogOut className="h-4 w-4 ml-2" />
          تسجيل الخروج
        </Button>
      </div>
    </div>
  );
}
