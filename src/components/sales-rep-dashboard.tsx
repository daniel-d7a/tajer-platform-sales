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
  Clock,
  XCircle,
  AlertCircle,
  Search,
  User,

  Loader2,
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

// أنواع البيانات حسب الـ response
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

interface UserData {
  commercialName: string;
  referralCode: string;
}

function getStatusBadge(status: string) {
  const statusConfig = {
    active: {
      label: 'Active',
      className:
        'bg-[#4c9b7a] hover:bg-[#4c9b7a]/80 text-white border-[#4c9b7a]',
      icon: CheckCircle,
    },
    registered: {
      label: 'Registered',
      className: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
      icon: Clock,
    },
    pending: {
      label: 'Pending',
      className:
        'bg-[#de703f]/10 text-[#de703f] border-[#de703f]/30 hover:bg-[#de703f]/20',
      icon: AlertCircle,
    },
    inactive: {
      label: 'Inactive',
      className: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
      icon: XCircle,
    },
  };

  const config =
    statusConfig[status as keyof typeof statusConfig] ||
    statusConfig.registered;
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
}

function shareOnWhatsApp(link: string) {
  const message = `انضم إلى منصتنا باستخدام رابط الإحالة الخاص بي: ${link}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
}

export function SalesRepDashboard() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [overviewData, setOverviewData] = useState<OverviewDataType | null>(null);
  const [merchantData, setMerchantData] = useState<MerchantType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Only for demo, never hardcode credentials in production!
        const data = await fetch('https://tajer-backend.tajerplatform.workers.dev/api/auth/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            phone: '+14514672684',
            passwordHash: '12345678'
          })
        });
        const response = await data.json();
        setUserData(response.user);
      } catch  {
        setUserData(null);
      }
    };

    const fetchMerchant = async () => {
      try {
        const data = await fetch('https://tajer-backend.tajerplatform.workers.dev/api/sales/merchants?page=&limit=', { credentials: 'include' });
        const res = await data.json();
        // Fallback to [] if not array
        setMerchantData(Array.isArray(res.data) ? res.data : []);
      } catch {
        setMerchantData([]);
      }
    };

    const fetchOverviewData = async () => {
      try {
        const data = await fetch('https://tajer-backend.tajerplatform.workers.dev/api/sales/dashboard', { credentials: 'include' });
        const res = await data.json();
        setOverviewData(res);
      } catch  {
        setOverviewData(null);
      }
    };

    setLoading(true);
    Promise.all([
      fetchUserData(),
      fetchMerchant(),
      fetchOverviewData()
    ]).finally(() => setLoading(false));
  }, []);

  // Filter merchants by search term
  const filteredMerchants = merchantData.filter(store => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      (store.commercialName || '').toLowerCase().includes(term) ||
      (store.ownerName || '').toLowerCase().includes(term) ||
      (store.email || '').toLowerCase().includes(term) ||
      (store.phone || '').toLowerCase().includes(term)
    );
  });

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
                  {userData?.commercialName ?? '---'}
                </span>
                <span className="text-gray-400">|</span>
                <span>الرقم: {userData?.referralCode ?? '---'}</span>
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
                أهلاً بعودتك، {userData?.commercialName ?? '---'}!
              </h2>
              <p className="text-gray-600 font-cairo">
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
              <CardDescription className='font-cairo '>
                شارك هذا الرابط لتحصل على عمولة عن كل متجر يقوم بطلبه الأول
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3 mb-4">
                <Input
                  value={`https://tajer-jo.com/en/register?referralCode=${userData?.referralCode ?? ''}`}
                  readOnly
                  className="font-mono text-sm border-gray-300 focus:border-[#4c9b7a] focus:ring-[#4c9b7a] bg-gray-50"
                />
                <Button
                  onClick={() => copyToClipboard(`https://tajer-jo.com/en/register?referralCode=${userData?.referralCode ?? ''}`)}
                  variant="outline"
                  className="border-[#de703f] text-[#de703f] hover:bg-[#de703f] hover:text-white shrink-0 cursor-pointer"
                >
                  <Copy className="h-4 w-4 ml-2" />
                  نسخ
                </Button>
                <Button
                  onClick={() => shareOnWhatsApp(`https://tajer-jo.com/en/register?referralCode=${userData?.referralCode ?? ''}`)}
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
                    <div className="flex justify-center py-4">
                      <QRCodeGenerator value={`https://tajer-jo.com/en/register?referralCode=${userData?.referralCode ?? ''}`} />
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
                  {/* العمولة لكل متجر نشط */}
                  5 دينار لكل متجر نشط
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
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="font-semibold text-gray-700">
                          اسم المتجر
                        </TableHead>
                        <TableHead className="font-semibold text-gray-700">
                          المالك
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
                          آخر طلب
                        </TableHead>
                        <TableHead className="font-semibold text-gray-700">
                          العمولة
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMerchants.length > 0 ? (
                        filteredMerchants.map(store => (
                          <TableRow key={store.id} className="hover:bg-gray-50">
                            <TableCell className="font-medium text-gray-900">
                              {store.commercialName}
                            </TableCell>
                            <TableCell className="text-gray-700">
                              {store.ownerName}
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
                              {store.createdAt ?? '--'}
                            </TableCell>
                            <TableCell>
                              {getStatusBadge(store.status)}
                            </TableCell>
                            <TableCell className="text-gray-700">
                              <div className="space-y-1">
                                <div className="font-medium">
                                  {store.totalOrders ?? 0} طلبات
                                </div>
                                {store.firstOrderDate && (
                                  <div className="text-xs text-gray-500">
                                    الأول: {store.firstOrderDate}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-gray-700">
                              {store.lastOrderDate ? (
                                <span className="text-sm">
                                  {store.lastOrderDate}
                                </span>
                              ) : (
                                <span className="text-sm text-gray-400">
                                  لا توجد طلبات بعد
                                </span>
                              )}
                            </TableCell>
                            <TableCell>
                              <span
                                className={`font-cairo ${
                                  store.status === 'active'
                                    ? 'text-[#4c9b7a]'
                                    : 'text-gray-400'
                                }`}
                              >
                                {store.status === 'active'
                                  ? `5 دينار`
                                  : '0 دينار'}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                            لم يتم العثور على متاجر  قم بدعوه المزيد الآن
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}