import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Download, Eye, Trash2, FileText, File, Image, Archive } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/api";
import DocumentModal from "@/components/modals/document-modal";

interface Document {
  id: number;
  filename: string;
  originalName: string;
  fileSize: number;
  mimeType: string;
  filePath: string;
  caseId?: number;
  clientId?: number;
  uploadedBy: number;
  category: string;
  createdAt: string;
}

export default function Documents() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const queryClient = useQueryClient();

  const { data: documents = [], isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/documents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "تم حذف الوثيقة",
        description: "تم حذف الوثيقة بنجاح",
      });
    },
    onError: (error) => {
      toast({
        title: "خطأ في الحذف",
        description: error instanceof Error ? error.message : "حدث خطأ أثناء حذف الوثيقة",
        variant: "destructive",
      });
    },
  });

  const filteredDocuments = documents.filter((document) => {
    const query = searchQuery.toLowerCase();
    return (
      document.originalName.toLowerCase().includes(query) ||
      document.category.toLowerCase().includes(query)
    );
  });

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes("pdf")) return <FileText className="h-5 w-5 text-red-600" />;
    if (mimeType.includes("image")) return <Image className="h-5 w-5 text-blue-600" />;
    if (mimeType.includes("word")) return <File className="h-5 w-5 text-blue-600" />;
    return <Archive className="h-5 w-5 text-slate-600" />;
  };

  const getFileIconBg = (mimeType: string) => {
    if (mimeType.includes("pdf")) return "bg-red-100";
    if (mimeType.includes("image")) return "bg-blue-100";
    if (mimeType.includes("word")) return "bg-blue-100";
    return "bg-slate-100";
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "contract": return "عقد";
      case "certificate": return "شهادة";
      case "evidence": return "دليل";
      case "general": return "عام";
      default: return category;
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm("هل أنت متأكد من حذف هذه الوثيقة؟")) {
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4 text-center">
                <div className="h-12 bg-slate-200 rounded mx-auto mb-2"></div>
                <div className="h-4 bg-slate-200 rounded w-3/4 mx-auto mb-1"></div>
                <div className="h-3 bg-slate-200 rounded w-1/2 mx-auto"></div>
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
          <h1 className="text-2xl font-bold text-slate-800">إدارة الوثائق</h1>
          <p className="text-slate-600">إدارة جميع وثائق المكتب القانوني</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4 ml-2" />
          رفع وثيقة جديدة
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              placeholder="البحث في الوثائق..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Document Categories */}
      <Card>
        <CardHeader>
          <CardTitle>تنظيم الوثائق</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-50 rounded-lg p-4 text-center">
              <Archive className="h-8 w-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-800">العقود</p>
              <p className="text-xs text-slate-500">
                {documents.filter(d => d.category === "contract").length} وثيقة
              </p>
            </div>
            <div className="bg-slate-50 rounded-lg p-4 text-center">
              <FileText className="h-8 w-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-800">الشهادات</p>
              <p className="text-xs text-slate-500">
                {documents.filter(d => d.category === "certificate").length} وثيقة
              </p>
            </div>
            <div className="bg-slate-50 rounded-lg p-4 text-center">
              <File className="h-8 w-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-800">الأدلة</p>
              <p className="text-xs text-slate-500">
                {documents.filter(d => d.category === "evidence").length} وثيقة
              </p>
            </div>
            <div className="bg-slate-50 rounded-lg p-4 text-center">
              <Archive className="h-8 w-8 text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-800">عام</p>
              <p className="text-xs text-slate-500">
                {documents.filter(d => d.category === "general").length} وثيقة
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Documents List */}
      <Card>
        <CardHeader>
          <CardTitle>الوثائق الحديثة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredDocuments.map((document) => (
              <div key={document.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                <div className="flex items-center">
                  <div className={`h-10 w-10 ${getFileIconBg(document.mimeType)} rounded-lg flex items-center justify-center`}>
                    {getFileIcon(document.mimeType)}
                  </div>
                  <div className="mr-3">
                    <p className="text-sm font-medium text-slate-800">{document.originalName}</p>
                    <p className="text-xs text-slate-500">
                      {getCategoryLabel(document.category)} • {formatFileSize(document.fileSize)} • 
                      {new Date(document.createdAt).toLocaleDateString("ar-SA")}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Button size="sm" variant="outline">
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="destructive"
                    onClick={() => handleDelete(document.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {filteredDocuments.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-slate-500">لا توجد وثائق مطابقة للبحث</p>
          </CardContent>
        </Card>
      )}

      <DocumentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
