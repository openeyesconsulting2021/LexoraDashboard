import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";

interface Case {
  id: number;
  title: string;
  description?: string;
  type: string;
  status: string;
  priority: string;
  clientId?: number;
  lawyerId?: number;
  courtName?: string;
  courtDate?: string;
}

interface Client {
  id: number;
  firstName: string;
  lastName: string;
}

interface User {
  id: number;
  firstName: string;
  lastName: string;
  role: string;
}

interface CaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  case?: Case | null;
}

export default function CaseModal({
  isOpen,
  onClose,
  case: selectedCase,
}: CaseModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "",
    status: "active",
    priority: "medium",
    clientId: "",
    lawyerId: "",
    courtName: "",
    courtDate: "",
  });

  const queryClient = useQueryClient();

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
    enabled: isOpen,
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
    enabled: isOpen,
  });

  const lawyers = users.filter((user) => user.role === "lawyer");

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/cases", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      toast({
        title: "تم إنشاء القضية",
        description: "تم إنشاء القضية بنجاح",
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "خطأ في الإنشاء",
        description:
          error instanceof Error ? error.message : "حدث خطأ أثناء إنشاء القضية",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("PUT", `/api/cases/${selectedCase?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      toast({
        title: "تم تحديث القضية",
        description: "تم تحديث القضية بنجاح",
      });
      onClose();
    },
    onError: (error) => {
      toast({
        title: "خطأ في التحديث",
        description:
          error instanceof Error ? error.message : "حدث خطأ أثناء تحديث القضية",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (selectedCase) {
      setFormData({
        title: selectedCase.title,
        description: selectedCase.description || "",
        type: selectedCase.type,
        status: selectedCase.status,
        priority: selectedCase.priority,
        clientId: selectedCase.clientId?.toString() || "",
        lawyerId: selectedCase.lawyerId?.toString() || "",
        courtName: selectedCase.courtName || "",
        courtDate: selectedCase.courtDate
          ? selectedCase.courtDate.split("T")[0]
          : "",
      });
    } else {
      setFormData({
        title: "",
        description: "",
        type: "",
        status: "active",
        priority: "medium",
        clientId: "",
        lawyerId: "",
        courtName: "",
        courtDate: "",
      });
    }
  }, [selectedCase, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data = {
      title: formData.title,
      description: formData.description || undefined,
      type: formData.type,
      status: formData.status,
      priority: formData.priority,
      clientId: formData.clientId ? parseInt(formData.clientId) : undefined,
      lawyerId: formData.lawyerId ? parseInt(formData.lawyerId) : undefined,
      courtName: formData.courtName || undefined,
      courtDate: formData.courtDate ? new Date(formData.courtDate) : undefined,
    };

    if (selectedCase) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {selectedCase ? "تحرير القضية" : "إضافة قضية جديدة"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">عنوان القضية *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="أدخل عنوان القضية"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="client">العميل</Label>
              <Select
                value={formData.clientId}
                onValueChange={(value) => handleInputChange("clientId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر العميل" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-1">بدون عميل</SelectItem>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id.toString()}>
                      {client.firstName} {client.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">نوع القضية *</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => handleInputChange("type", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر النوع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="civil">مدني</SelectItem>
                  <SelectItem value="criminal">جنائي</SelectItem>
                  <SelectItem value="commercial">تجاري</SelectItem>
                  <SelectItem value="family">أسري</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="lawyer">المحامي المسؤول</Label>
              <Select
                value={formData.lawyerId}
                onValueChange={(value) => handleInputChange("lawyerId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر المحامي" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="-1">بدون محامي</SelectItem>
                  {lawyers.map((lawyer) => (
                    <SelectItem key={lawyer.id} value={lawyer.id.toString()}>
                      {lawyer.firstName} {lawyer.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="status">حالة القضية</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleInputChange("status", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر الحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">نشطة</SelectItem>
                  <SelectItem value="pending">معلقة</SelectItem>
                  <SelectItem value="closed">مغلقة</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">الأولوية</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => handleInputChange("priority", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر الأولوية" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">منخفضة</SelectItem>
                  <SelectItem value="medium">متوسطة</SelectItem>
                  <SelectItem value="high">عالية</SelectItem>
                  <SelectItem value="urgent">عاجلة</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="courtDate">تاريخ المحكمة</Label>
              <Input
                id="courtDate"
                type="date"
                value={formData.courtDate}
                onChange={(e) => handleInputChange("courtDate", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="courtName">اسم المحكمة</Label>
            <Input
              id="courtName"
              value={formData.courtName}
              onChange={(e) => handleInputChange("courtName", e.target.value)}
              placeholder="أدخل اسم المحكمة"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">وصف القضية</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="أدخل تفاصيل القضية"
              rows={4}
            />
          </div>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {selectedCase ? "تحديث القضية" : "إضافة القضية"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
