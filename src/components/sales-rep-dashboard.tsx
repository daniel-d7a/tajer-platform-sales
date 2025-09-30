'use client';

import { useEffect, useState } from 'react';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card';
import { Input } from '../components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Copy,
  DollarSign,
  Link2,
  QrCode,
  Store,
  Users,
  MessageCircle,
  CheckCircle,
  XCircle,
  Search,
  User,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { QRCodeGenerator } from './qr-code-generator';
import toast from 'react-hot-toast';

export interface OverviewDataType {
  registeredMerchantsCount: number;
  activeMerchantsCount: number;
  totalCommission: number;
}

export interface MerchantType {
  id: number;
  commercialName: string;
  ownerName: string;
  phone: string;
  email: string | null;
  city?: string;
  area?: string;
  businessType?: string;
  role?: "ADMIN" | "USER" | string;
  walletBalance?: number | null;
  isActive: boolean | string;
  deliveredOrdersCount?: number;
  createdAt: string | null;
  referredByRepId?: number | null;
  referralCode?: string | null;
  notificationToken?: string | null;
  deletedAt?: string | null;
  status: string;
  totalOrders?: number;
  firstOrderDate?: string | null;
  lastOrderDate?: string | null;
}

export interface MerchantsResponse {
  data: MerchantType[];
  meta: {
    from: number;
    to: number;
    page: number;
    last_page: number;
    total: number;
    per_page: number;
  };
}

function getStatusBadge(isActive: boolean | string) {
  const statusConfig = {
    active: {
      label: "Active",
      className:
        "bg-[#4c9b7a] hover:bg-[#4c9b7a]/80 text-white border-[#4c9b7a]",
      icon: CheckCircle,
    },
    inactive: {
      label: "Inactive",
      className:
        "bg-red-50 text-red-700 border-red-200 hover:bg-red-100",
      icon: XCircle,
    },
  };

  const isTrue = isActive === true || isActive === "true";
  const config = isTrue ? statusConfig.active : statusConfig.inactive;
  const IconComponent = config.icon;

  return (
    <Badge className={config.className}>
      <IconComponent className="w-3 h-3 ml-1" />
      {config.label}
    </Badge>
  );
}

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text);
  toast.success('تم نسخ الرابط');
}

function shareOnWhatsApp(link: string) {
  const message = `انضم إلى منصتنا باستخدام رابط الإحالة الخاص بي: ${link}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
}

export function SalesRepDashboard() {
  const [searchTerm, setSearchTerm] = useState('');
  const [overviewData, setOverviewData] = useState<OverviewDataType | null>(null);
  const [merchantData, setMerchantData] = useState<MerchantType[]>([]);
  const [loading, setLoading] = useState(true);
  const [bonus, setBonus] = useState(0);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    const fetchMerchant = async () => {
      try {
        const data = await fetch(
          `https://tajer-backend.tajerplatform.workers.dev/api/sales/merchants?page=${currentPage}&limit=${pageSize}&search=${searchTerm}`, 
          { credentials: 'include' }
        );
        const res: MerchantsResponse = await data.json();
        
        setMerchantData(Array.isArray(res.data) ? res.data : []);
        
        // Update pagination from meta
        if (res.meta) {
          setTotalItems(res.meta.total || 0);
          setCurrentPage(res.meta.page || currentPage);
          setPageSize(res.meta.per_page || pageSize);
          setTotalPages(res.meta.last_page || 1);
        }
      } catch {
        setMerchantData([]);
        toast.error('حدث خطأ في جلب بيانات المتاجر');
      }
    };

    const fetchSettingsData = async () => {
      try {
        const data = await fetch('https://tajer-backend.tajerplatform.workers.dev/api/admin/settings');
        const res = await data.json();
        setBonus(res.referralBonus || 0);
      } catch {
        toast.error('حدث خطا في جلب البيانات جرب مره اخري');
      }
    };

    const fetchOverviewData = async () => {
      try {
        const data = await fetch('https://tajer-backend.tajerplatform.workers.dev/api/sales/dashboard', { credentials: 'include' });
        const res = await data.json();
        setOverviewData(res);
      } catch {
        setOverviewData(null);
        toast.error('حدث خطأ في جلب بيانات النظرة العامة');
      }
    };

    setLoading(true);
    Promise.all([
      fetchMerchant(),
      fetchOverviewData(),
      fetchSettingsData()
    ]).finally(() => setLoading(false));
  }, [currentPage, pageSize, searchTerm]);

  const stored = localStorage.getItem("user");
  const data = stored ? JSON.parse(stored) : null;

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  // Generate page numbers for pagination
  const generatePageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4 space-x-reverse">
              <div className="flex items-center space-x-3 space-x-reverse">
                <div className="flex items-center justify-center">
                  <img
                    src="/tajer-logo.svg"
                    alt="Tajer Logo"
                    className="w-20 h-20"
                  />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900 px-2">
                    بوابة مندوب المبيعات
                  </h1>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4 space-x-reverse">
              <div className="flex items-center space-x-2 space-x-reverse text-sm text-gray-600">
                <User className="w-4 h-4" />
                <span className="font-medium">
                  {data?.commercialName ?? '---'}
                </span>
                <span className="text-gray-400">|</span>
                <span>الرقم: {data?.id ?? '---'}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Welcome Section */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                أهلاً بعودتك، {data?.commercialName ?? '---'}!
              </h2>
              <p className="text-gray-600 font-simibold">
                تتبع إحالاتك وأرباح العمولات
              </p>
            </div>
          </div>

          {/* Referral Link Section */}
          <Card className="border-[#4c9b7a]/20 shadow-sm">
            <CardHeader className="bg-gradient-to-r from-[#4c9b7a]/5 to-[#de703f]/5">
              <CardTitle className="flex items-center gap-2 text-[#4c9b7a]">
                <Link2 className="h-5 w-5" />
                رابط الإحالة الخاص بك
              </CardTitle>
              <CardDescription className='font-simibold'>
                شارك هذا الرابط لتحصل على عمولة عن كل متجر يقوم بطلبه الأول
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3 mb-4">
                <Input
                  value={`https://tajer-jo.com/en/register?referredByRepId=${data?.id ?? ''}`}
                  readOnly
                  className="font-mono text-sm border-gray-300 focus:border-[#4c9b7a] focus:ring-[#4c9b7a] bg-gray-50"
                />
                <Button
                  onClick={() => copyToClipboard(`https://tajer-jo.com/en/register?referredByRepId=${data?.id ?? ''}`)}
                  variant="outline"
                  className="border-[#de703f] text-[#de703f] hover:bg-[#de703f] hover:text-white shrink-0 cursor-pointer"
                >
                  <Copy className="h-4 w-4 ml-2" />
                  نسخ
                </Button>
                <Button
                  onClick={() => shareOnWhatsApp(`https://tajer-jo.com/en/register?referredByRepId=${data?.id ?? ''}`)}
                  className="bg-[#4c9b7a] hover:bg-[#4c9b7a]/90 text-white shrink-0 cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4 ml-2" />
                  واتساب
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="border-gray-300 shrink-0 bg-transparent"
                    >
                      <QrCode className="h-4 w-4 ml-2" />
                      رمز QR
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                      <DialogTitle>رمز QR لرابط الإحالة</DialogTitle>
                      <DialogDescription>
                        امسح رمز QR هذا للوصول إلى رابط الإحالة الخاص بك
                      </DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-center py-5">
                      <QRCodeGenerator value={`https://tajer-jo.com/en/register?referredByRepId=${data?.id ?? ''}`} />
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>

          {/* Key Metrics */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card className="border-l-4 border-l-[#4c9b7a] shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">
                  إجمالي المسجلين
                </CardTitle>
                <Users className="h-5 w-5 text-[#4c9b7a]" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {overviewData?.registeredMerchantsCount ?? 0}
                </div>
                <p className="text-sm text-gray-600">متجر مسجل عبر رابطك</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-[#de703f] shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">
                  المتاجر التي طلبت
                </CardTitle>
                <Store className="h-5 w-5 text-[#de703f]" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {overviewData?.activeMerchantsCount ?? 0}
                </div>
                <p className="text-sm text-gray-600">متجر قام بطلبات</p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500 shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">
                  إجمالي العمولة
                </CardTitle>
                <DollarSign className="h-5 w-5 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {overviewData?.totalCommission ?? 0} دينار
                </div>
                <p className="text-sm text-gray-600">
                  {bonus} دينار لكل متجر نشط
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Stores Table */}
          <Card className="shadow-sm bg-white">
            <CardHeader>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle className="text-xl text-gray-900">
                    متاجرك
                  </CardTitle>
                  <CardDescription>
                    إدارة وتتبع جميع المتاجر المسجلة عبر رابط الإحالة الخاص بك
                  </CardDescription>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="البحث في المتاجر..."
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      className="pr-10 w-64 border-gray-300 focus:border-[#4c9b7a] focus:ring-[#4c9b7a]"
                    />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-gray-200 overflow-hidden">
                {loading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 text-[#4c9b7a] animate-spin" />
                  </div>
                ) : (
                  <>
                    <Table>
                      <TableHeader>
                        <TableRow className="bg-gray-50">
                          <TableHead className="font-semibold text-gray-700">
                            اسم المتجر
                          </TableHead>
                          <TableHead className="font-semibold text-gray-700">
                            التواصل
                          </TableHead>
                          <TableHead className="font-semibold text-gray-700">
                            تاريخ التسجيل
                          </TableHead>
                          <TableHead className="font-semibold text-gray-700">
                            الحالة
                          </TableHead>
                          <TableHead className="font-semibold text-gray-700">
                            الطلبات
                          </TableHead>
                          <TableHead className="font-semibold text-gray-700">
                            العمولة
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {merchantData.length > 0 ? (
                          merchantData.map(store => (
                            <TableRow key={store.id} className="hover:bg-gray-50">
                              <TableCell className="font-medium text-gray-900">
                                {store.commercialName}
                              </TableCell>
                              <TableCell>
                                <div className="space-y-1">
                                  <div className="text-sm text-gray-600">
                                    {store.email ?? '--'}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {store.phone ?? '--'}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="text-gray-700">
                                {store.createdAt?.split('T')[0].split('-').reverse().join('-') ?? '--'}
                              </TableCell>
                              <TableCell>
                                {getStatusBadge(store.isActive)}
                              </TableCell>
                              <TableCell className="text-gray-700">
                                <div className="space-y-1">
                                  <div className="font-medium">
                                    {store.deliveredOrdersCount ?? 0} طلبات
                                  </div>
                                  {store.firstOrderDate && (
                                    <div className="text-xs text-gray-500">
                                      الأول: {store.firstOrderDate}
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <span
                                  className={`font-cairo ${
                                    store.isActive === 'active'
                                      ? 'text-[#4c9b7a]'
                                      : 'text-gray-400'
                                  }`}
                                >
                                  {store.isActive === 'active'
                                    ? `${bonus} دينار`
                                    : '0 دينار'}
                                </span>
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                              لم يتم العثور على متاجر  قم بدعوه المزيد الآن
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                        <div className="flex-1 flex justify-between sm:hidden">
                          <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage <= 1}
                            className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
                          >
                            السابق
                          </button>
                          <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage >= totalPages}
                            className="mr-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
                          >
                            التالي
                          </button>
                        </div>
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm text-gray-700">
                              عرض <span className="font-medium">{(currentPage - 1) * pageSize + 1}</span> إلى{" "}
                              <span className="font-medium">
                                {Math.min(currentPage * pageSize, totalItems)}
                              </span>{" "}
                              من <span className="font-medium">{totalItems}</span> نتيجة
                            </p>
                          </div>
                          <div className="flex items-center space-x-2 space-x-reverse">
                            <select
                              value={pageSize}
                              onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                              className="border border-gray-300 rounded-md px-3 py-1 text-sm cursor-pointer"
                            >
                              <option value={10}>10</option>
                              <option value={25}>25</option>
                              <option value={50}>50</option>
                              <option value={100}>100</option>
                            </select>
                            <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                              <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage <= 1}
                                className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
                              >
                                <ChevronRight className="h-5 w-5" />
                              </button>
                              {generatePageNumbers().map((page) => (
                                <button
                                  key={page}
                                  onClick={() => handlePageChange(page)}
                                  className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium cursor-pointer ${
                                    currentPage === page
                                      ? "z-10 bg-[#4c9b7a] border-[#4c9b7a] text-white"
                                      : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                                  }`}
                                >
                                  {page}
                                </button>
                              ))}
                              <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage >= totalPages}
                                className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
                              >
                                <ChevronLeft className="h-5 w-5" />
                              </button>
                            </nav>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}