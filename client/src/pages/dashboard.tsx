import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Folder, Users, Clock, AlertTriangle, FileText, UserPlus, Upload, Plus } from "lucide-react";
import { useLocation } from "wouter";

interface Statistics {
  totalCases: number;
  activeClients: number;
  pendingTasks: number;
  upcomingDeadlines: number;
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  
  const { data: stats, isLoading } = useQuery<Statistics>({
    queryKey: ["/api/statistics"],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="h-12 w-12 bg-slate-200 rounded-full"></div>
                  <div className="mr-4 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-20"></div>
                    <div className="h-8 bg-slate-200 rounded w-12"></div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">لوحة التحكم</h1>
        <p className="text-slate-600">نظرة عامة على أنشطة المكتب القانوني</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Folder className="h-6 w-6 text-primary" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-slate-600">إجمالي القضايا</p>
                <p className="text-2xl font-bold text-slate-800">{stats?.totalCases || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-slate-600">العملاء النشطون</p>
                <p className="text-2xl font-bold text-slate-800">{stats?.activeClients || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-amber-100 rounded-full flex items-center justify-center">
                <Clock className="h-6 w-6 text-amber-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-slate-600">المهام المعلقة</p>
                <p className="text-2xl font-bold text-slate-800">{stats?.pendingTasks || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="mr-4">
                <p className="text-sm font-medium text-slate-600">المواعيد القريبة</p>
                <p className="text-2xl font-bold text-slate-800">{stats?.upcomingDeadlines || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>الأنشطة الحديثة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center p-3 bg-slate-50 rounded-lg">
                  <div className="h-8 w-8 bg-primary/10 rounded-full flex items-center justify-center">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>
                  <div className="mr-3 flex-1">
                    <p className="text-sm font-medium text-slate-800">
                      مرحباً بك في نظام إدارة المكتب القانوني
                    </p>
                    <p className="text-xs text-slate-500">ابدأ بإضافة عملاء وقضايا جديدة</p>
                  </div>
                </div>
                
                <div className="flex items-center p-3 bg-slate-50 rounded-lg">
                  <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                    <Users className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="mr-3 flex-1">
                    <p className="text-sm font-medium text-slate-800">
                      النظام جاهز للاستخدام
                    </p>
                    <p className="text-xs text-slate-500">يمكنك الآن بدء إدارة القضايا والوثائق</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader>
              <CardTitle>إجراءات سريعة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button 
                  onClick={() => setLocation("/cases")} 
                  className="w-full justify-start"
                >
                  <Plus className="h-4 w-4 ml-2" />
                  إضافة قضية جديدة
                </Button>
                
                <Button 
                  onClick={() => setLocation("/clients")} 
                  className="w-full justify-start" 
                  variant="outline"
                >
                  <UserPlus className="h-4 w-4 ml-2" />
                  إضافة عميل جديد
                </Button>
                
                <Button 
                  onClick={() => setLocation("/documents")} 
                  className="w-full justify-start" 
                  variant="outline"
                >
                  <Upload className="h-4 w-4 ml-2" />
                  رفع وثيقة
                </Button>
                
                <Button 
                  onClick={() => setLocation("/tasks")} 
                  className="w-full justify-start" 
                  variant="outline"
                >
                  <Clock className="h-4 w-4 ml-2" />
                  إضافة مهمة
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
