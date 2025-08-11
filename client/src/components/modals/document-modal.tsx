import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { uploadFile } from "@/lib/api";
import { Upload } from "lucide-react";

interface Case {
  id: number;
  title: string;
  caseNumber: string;
}

interface Client {
  id: number;
  firstName: string;
  lastName: string;
}

interface DocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DocumentModal({ isOpen, onClose }: DocumentModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState("general");
  const [caseId, setCaseId] = useState("none");
  const [clientId, setClientId] = useState("none");

  const queryClient = useQueryClient();

  const { data: cases = [] } = useQuery<Case[]>({
    queryKey: ["/api/cases"],
    enabled: isOpen,
  });

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
    enabled: isOpen,
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      await uploadFile("/api/documents", formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "تم رفع الوثيقة",
        description: "تم رفع الوثيقة بنجاح",
      });
      onClose();
      resetForm();
    },
    onError: (error) => {
      toast({
        title: "خطأ في الرفع",
        description: error instanceof Error ? error.message : "حدث خطأ أثناء رفع الوثيقة",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFile(null);
    setCategory("general");
    setCaseId("none");
    setClientId("none");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!file) {
      toast({
        title: "خطأ في الرفع",
        description: "يرجى اختيار ملف للرفع",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", category);
    
    if (caseId && caseId !== "none") {
      formData.append("caseId", caseId);
    }
    
    if (clientId && clientId !== "none") {
      formData.append("clientId", clientId);
    }

    uploadMutation.mutate(formData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>رفع وثيقة جديدة</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file">اختيار الملف *</Label>
            <div className="flex items-center justify-center w-full">
              <label
                htmlFor="file"
                className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer hover:bg-slate-50"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <Upload className="w-8 h-8 mb-2 text-slate-400" />
                  <p className="mb-2 text-sm text-slate-500">
                    {file ? file.name : "اختر ملف أو اسحبه هنا"}
                  </p>
                  <p className="text-xs text-slate-500">
                    PDF, DOC, DOCX, XLS, XLSX, TXT, JPG, PNG (حتى 10MB)
                  </p>
                </div>
                <input
                  id="file"
                  type="file"
                  className="hidden"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.gif"
                />
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">فئة الوثيقة</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger>
                <SelectValue placeholder="اختر الفئة" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">عام</SelectItem>
                <SelectItem value="contract">عقد</SelectItem>
                <SelectItem value="certificate">شهادة</SelectItem>
                <SelectItem value="evidence">دليل</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="case">ربط بقضية (اختياري)</Label>
            <Select value={caseId} onValueChange={setCaseId}>
              <SelectTrigger>
                <SelectValue placeholder="اختر القضية" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون قضية</SelectItem>
                {cases.map((caseItem) => (
                  <SelectItem key={caseItem.id} value={caseItem.id.toString()}>
                    {caseItem.caseNumber} - {caseItem.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="client">ربط بعميل (اختياري)</Label>
            <Select value={clientId} onValueChange={setClientId}>
              <SelectTrigger>
                <SelectValue placeholder="اختر العميل" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون عميل</SelectItem>
                {clients.map((client) => (
                  <SelectItem key={client.id} value={client.id.toString()}>
                    {client.firstName} {client.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end space-x-2 space-x-reverse pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              إلغاء
            </Button>
            <Button 
              type="submit" 
              disabled={uploadMutation.isPending || !file}
            >
              {uploadMutation.isPending ? "جاري الرفع..." : "رفع الوثيقة"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
