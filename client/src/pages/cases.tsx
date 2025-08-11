import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import CaseModal from "@/components/modals/case-modal";

interface Case {
  id: number;
  caseNumber: string;
  title: string;
  description?: string;
  type: string;
  status: string;
  priority: string;
  clientId?: number;
  lawyerId?: number;
  client?: {
    id: number;
    firstName: string;
    lastName: string;
  };
  lawyer?: {
    id: number;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}

export default function Cases() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  
  const queryClient = useQueryClient();

  const { data: cases = [], isLoading } = useQuery<Case[]>({
    queryKey: ["/api/cases"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/cases/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      toast({
        title: "تم حذف القضية",
        description: "تم حذف القضية بنجاح",
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ في الحذف",
        description: error instanceof Error ? error.message : "حدث خطأ أثناء حذف القضية",
        variant: "destructive",
      });
    },
  });

  const filteredCases = cases.filter((caseItem) => {
    const matchesSearch = 
      caseItem.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      caseItem.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (caseItem.client && `${caseItem.client.firstName} ${caseItem.client.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = !statusFilter || statusFilter === "all" || caseItem.status === statusFilter;
    const matchesType = !typeFilter || typeFilter === "all" || caseItem.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "pending": return "bg-amber-100 text-amber-800";
      case "closed": return "bg-red-100 text-red-800";
      default: return "bg-slate-100 text-slate-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active": return "نشطة";
      case "pending": return "معلقة";
      case "closed": return "مغلقة";
      default: return status;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "civil": return "مدني";
      case "criminal": return "جنائي";
      case "commercial": return "تجاري";
      case "family": return "أسري";
      default: return type;
    }
  };

  const handleEdit = (caseItem: Case) => {
    setSelectedCase(caseItem);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm("هل أنت متأكد من حذف هذه القضية؟")) {
      deleteMutation.mutate(id);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <div className="h-8 bg-slate-200 rounded w-48 mb-2"></div>
            <div className="h-4 bg-slate-200 rounded w-32"></div>
          </div>
          <div className="h-10 bg-slate-200 rounded w-32"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="space-y-3">
                  <div className="h-6 bg-slate-200 rounded"></div>
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/2"></div>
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">إدارة القضايا والدعاوى</h1>
          <p className="text-slate-600">إدارة جميع القضايا والدعاوى القانونية</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4 ml-2" />
          إضافة قضية جديدة
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="البحث في القضايا..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="حالة القضية" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                <SelectItem value="active">نشطة</SelectItem>
                <SelectItem value="pending">معلقة</SelectItem>
                <SelectItem value="closed">مغلقة</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="نوع القضية" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأنواع</SelectItem>
                <SelectItem value="civil">مدني</SelectItem>
                <SelectItem value="criminal">جنائي</SelectItem>
                <SelectItem value="commercial">تجاري</SelectItem>
                <SelectItem value="family">أسري</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => {
              setSearchQuery("");
              setStatusFilter("all");
              setTypeFilter("all");
            }}>
              إعادة تعيين
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Cases Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCases.map((caseItem) => (
          <Card key={caseItem.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{caseItem.title}</CardTitle>
                  <p className="text-sm text-slate-500">{caseItem.caseNumber}</p>
                </div>
                <Badge className={getStatusColor(caseItem.status)}>
                  {getStatusLabel(caseItem.status)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="text-sm">
                  <span className="font-medium text-slate-700">العميل: </span>
                  {caseItem.client ? `${caseItem.client.firstName} ${caseItem.client.lastName}` : "غير محدد"}
                </div>
                <div className="text-sm">
                  <span className="font-medium text-slate-700">النوع: </span>
                  {getTypeLabel(caseItem.type)}
                </div>
                <div className="text-sm">
                  <span className="font-medium text-slate-700">المحامي: </span>
                  {caseItem.lawyer ? `${caseItem.lawyer.firstName} ${caseItem.lawyer.lastName}` : "غير محدد"}
                </div>
                <div className="text-sm">
                  <span className="font-medium text-slate-700">تاريخ الإنشاء: </span>
                  {new Date(caseItem.createdAt).toLocaleDateString("ar-SA")}
                </div>
              </div>
              <div className="flex space-x-2 space-x-reverse mt-4">
                <Button size="sm" variant="outline" className="flex-1">
                  <Eye className="h-4 w-4 ml-1" />
                  عرض
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleEdit(caseItem)}>
                  <Edit className="h-4 w-4 ml-1" />
                  تحرير
                </Button>
                <Button 
                  size="sm" 
                  variant="destructive" 
                  onClick={() => handleDelete(caseItem.id)}
                  disabled={deleteMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 ml-1" />
                  حذف
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCases.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-slate-500">لا توجد قضايا مطابقة للبحث</p>
          </CardContent>
        </Card>
      )}

      <CaseModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedCase(null);
        }}
        case={selectedCase}
      />
    </div>
  );
}
