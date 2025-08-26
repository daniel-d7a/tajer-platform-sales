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
  TrendingUp,
  Users,
  MessageCircle,
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  Search,
  User,
  Plus,
  UserPlus,
  Building,
  Mail,
  Phone,
  Calendar,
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

const salesRepData = {
  referralLink: 'https://yourapp.com/ref/SR001',
  totalRegistered: 45,
  totalOrdered: 28,
  totalCommission: 140, 
  commissionPerStore: 5,
  repName: 'Sarah Ahmed',
  repId: 'SR001',
};

const storesData = [
  {
    id: 1,
    name: 'Tech Store Plus',
    ownerName: 'Ahmed Hassan',
    email: 'ahmed@techstore.com',
    phone: '+962 79 123 4567',
    registrationDate: '2024-01-15',
    status: 'active',
    firstOrderDate: '2024-01-20',
    totalOrders: 12,
    lastOrderDate: '2024-01-28',
  },
  {
    id: 2,
    name: 'Fashion Hub',
    ownerName: 'Layla Mohammad',
    email: 'layla@fashionhub.com',
    phone: '+962 77 987 6543',
    registrationDate: '2024-01-18',
    status: 'active',
    firstOrderDate: '2024-01-25',
    totalOrders: 8,
    lastOrderDate: '2024-01-30',
  },
  {
    id: 3,
    name: 'Home Essentials',
    ownerName: 'Omar Khalil',
    email: 'omar@homeessentials.com',
    phone: '+962 78 456 7890',
    registrationDate: '2024-01-20',
    status: 'registered',
    firstOrderDate: null,
    totalOrders: 0,
    lastOrderDate: null,
  },
  {
    id: 4,
    name: 'Sports Corner',
    ownerName: 'Fatima Ali',
    email: 'fatima@sportscorner.com',
    phone: '+962 79 321 0987',
    registrationDate: '2024-01-22',
    status: 'pending',
    firstOrderDate: null,
    totalOrders: 0,
    lastOrderDate: null,
  },
  {
    id: 5,
    name: 'Book World',
    ownerName: 'Yusuf Ibrahim',
    email: 'yusuf@bookworld.com',
    phone: '+962 77 654 3210',
    registrationDate: '2024-01-25',
    status: 'inactive',
    firstOrderDate: '2024-01-28',
    totalOrders: 2,
    lastOrderDate: '2024-01-29',
  },
  {
    id: 6,
    name: 'Electronics Pro',
    ownerName: 'Nadia Salim',
    email: 'nadia@electronicspro.com',
    phone: '+962 78 111 2222',
    registrationDate: '2024-01-28',
    status: 'active',
    firstOrderDate: '2024-02-01',
    totalOrders: 5,
    lastOrderDate: '2024-02-05',
  },
  {
    id: 7,
    name: 'Beauty Corner',
    ownerName: 'Rania Khaled',
    email: 'rania@beautycorner.com',
    phone: '+962 79 333 4444',
    registrationDate: '2024-01-30',
    status: 'registered',
    firstOrderDate: null,
    totalOrders: 0,
    lastOrderDate: null,
  },
];

const availableStores = [
  {
    id: 101,
    name: 'Digital Solutions',
    ownerName: 'Khaled Ahmad',
    email: 'khaled@digitalsolutions.com',
    phone: '+962 79 555 1111',
    registrationDate: '2024-02-01',
    category: 'تكنولوجيا',
    location: 'عمان',
    isAssigned: false,
    currentRep: null,
  },
  {
    id: 102,
    name: 'Green Garden',
    ownerName: 'Mona Saleh',
    email: 'mona@greengarden.com',
    phone: '+962 77 666 2222',
    registrationDate: '2024-02-02',
    category: 'نباتات وحدائق',
    location: 'إربد',
    isAssigned: false,
    currentRep: null,
  },
  {
    id: 103,
    name: 'Fitness First',
    ownerName: 'Tariq Mahmoud',
    email: 'tariq@fitnessfirst.com',
    phone: '+962 78 777 3333',
    registrationDate: '2024-02-03',
    category: 'رياضة ولياقة',
    location: 'الزرقاء',
    isAssigned: true,
    currentRep: 'SR002',
  },
  {
    id: 104,
    name: 'Kids Paradise',
    ownerName: 'Hala Nasser',
    email: 'hala@kidsparadise.com',
    phone: '+962 79 888 4444',
    registrationDate: '2024-02-04',
    category: 'أطفال وألعاب',
    location: 'عمان',
    isAssigned: false,
    currentRep: null,
  },
  {
    id: 105,
    name: 'Coffee Corner',
    ownerName: 'Sami Khalil',
    email: 'sami@coffeecorner.com',
    phone: '+962 77 999 5555',
    registrationDate: '2024-02-05',
    category: 'طعام ومشروبات',
    location: 'عمان',
    isAssigned: false,
    currentRep: null,
  },
];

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

function AddStoreDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isAssigning, setIsAssigning] = useState<number | null>(null);
  useEffect(() =>{
    const fetchUserData = async () =>{
      const data = await fetch('https://tajer-backend.tajerplatform.workers.dev/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    phone: '+12345678',
    passwordHash: '12345678'
  })
})
    const response = data.json();
    console.log(response)
    }
    const fetchData = async () =>{
      const data = await fetch('https://tajer-backend.tajerplatform.workers.dev/api/sales/dashboard');
      const res = data.json();
      console.log(res)
    }
    fetchUserData()
    fetchData()
  },[])
  const filteredAvailableStores = availableStores.filter(
    store =>
      store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;

    setIsSearching(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSearching(false);
  };

  const handleAssignStore = async (storeId: number) => {
    setIsAssigning(storeId);

    await new Promise(resolve => setTimeout(resolve, 1500));

    const storeIndex = availableStores.findIndex(store => store.id === storeId);
    if (storeIndex !== -1) {
      availableStores[storeIndex].isAssigned = true;
      availableStores[storeIndex].currentRep = salesRepData.repId;
    }

    setIsAssigning(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="bg-[#4c9b7a] hover:bg-[#4c9b7a]/90 text-white">
          <Plus className="h-4 w-4 ml-2" /> {/* Adjusted for RTL */}
          إضافة متجر
        </Button>
      </DialogTrigger>
      <DialogContent
        className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col"
        dir="rtl"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#4c9b7a]">
            <UserPlus className="h-5 w-5" />
            إضافة متجر إلى قائمة الإحالات الخاصة بك
          </DialogTitle>
          <DialogDescription>
            ابحث عن المتاجر الموجودة على المنصة وأضفها إلى قائمة الإحالات الخاصة
            بك
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Search Section */}
          <div className="flex items-center space-x-2 space-x-reverse mb-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="ابحث باسم المتجر، المالك، الفئة، أو الموقع..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pr-10 border-gray-300 focus:border-[#4c9b7a] focus:ring-[#4c9b7a]"
                onKeyPress={e => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button
              onClick={handleSearch}
              disabled={isSearching || !searchTerm.trim()}
              className="bg-[#de703f] hover:bg-[#de703f]/90 text-white"
            >
              {isSearching ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
            </Button>
          </div>

          {/* Results Section */}
          <div className="flex-1 overflow-auto border border-gray-200 rounded-lg">
            {searchTerm ? (
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50">
                    <TableHead className="font-semibold text-gray-700">
                      معلومات المتجر
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      المالك
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      التواصل
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      الفئة
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      الموقع
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      الحالة
                    </TableHead>
                    <TableHead className="font-semibold text-gray-700">
                      الإجراء
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAvailableStores.map(store => (
                    <TableRow key={store.id} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium text-gray-900 flex items-center gap-2">
                            <Building className="h-4 w-4 text-gray-500" />
                            {store.name}
                          </div>
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            مسجل: {store.registrationDate}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-700">
                        {store.ownerName}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm text-gray-600 flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {store.email}
                          </div>
                          <div className="text-sm text-gray-500 flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {store.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {store.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-700">
                        {store.location}
                      </TableCell>
                      <TableCell>
                        {store.isAssigned ? (
                          <Badge className="bg-red-50 text-red-700 border-red-200">
                            <XCircle className="w-3 h-3 ml-1" />
                            مُعيَّن
                          </Badge>
                        ) : (
                          <Badge className="bg-green-50 text-green-700 border-green-200">
                            <CheckCircle className="w-3 h-3 ml-1" />
                            متاح
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {store.isAssigned ? (
                          <Button variant="outline" size="sm" disabled>
                            مُعيَّن بالفعل
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleAssignStore(store.id)}
                            disabled={isAssigning === store.id}
                            size="sm"
                            className="bg-[#de703f] hover:bg-[#de703f]/90 text-white"
                          >
                            {isAssigning === store.id ? (
                              <>
                                <Loader2 className="h-3 w-3 ml-1 animate-spin" />
                                جاري الإضافة...
                              </>
                            ) : (
                              <>
                                <Plus className="h-3 w-3 ml-1" />
                                إضافة متجر
                              </>
                            )}
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                <Search className="h-12 w-12 mb-4 text-gray-300" />
                <h3 className="text-lg font-medium mb-2">البحث عن المتاجر</h3>
                <p className="text-center max-w-md">
                  أدخل اسم المتجر، اسم المالك، الفئة، أو الموقع للبحث عن المتاجر
                  الموجودة على المنصة
                </p>
              </div>
            )}

            {searchTerm && filteredAvailableStores.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                <Building className="h-12 w-12 mb-4 text-gray-300" />
                <h3 className="text-lg font-medium mb-2">
                  لم يتم العثور على متاجر
                </h3>
                <p className="text-center max-w-md">
                  لا توجد متاجر تطابق معايير البحث الخاصة بك. جرب كلمات مفتاحية
                  مختلفة أو تحقق من الإملاء.
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function SalesRepDashboard() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStores = storesData.filter(
    store =>
      store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.ownerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
                <span className="font-medium">{salesRepData.repName}</span>
                <span className="text-gray-400">|</span>
                <span>الرقم: {salesRepData.repId}</span>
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
                أهلاً بعودتك، {salesRepData.repName}!
              </h2>
              <p className="text-gray-600">تتبع إحالاتك وأرباح العمولات</p>
            </div>
            <AddStoreDialog />
          </div>

          {/* Referral Link Section */}
          <Card className="border-[#4c9b7a]/20 shadow-sm">
            <CardHeader className="bg-gradient-to-r from-[#4c9b7a]/5 to-[#de703f]/5">
              <CardTitle className="flex items-center gap-2 text-[#4c9b7a]">
                <Link2 className="h-5 w-5" />
                رابط الإحالة الخاص بك
              </CardTitle>
              <CardDescription>
                شارك هذا الرابط لتحصل على عمولة عن كل متجر يقوم بطلبه الأول
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-3 mb-4">
                <Input
                  value={salesRepData.referralLink}
                  readOnly
                  className="font-mono text-sm border-gray-300 focus:border-[#4c9b7a] focus:ring-[#4c9b7a] bg-gray-50"
                />
                <Button
                  onClick={() => copyToClipboard(salesRepData.referralLink)}
                  variant="outline"
                  className="border-[#de703f] text-[#de703f] hover:bg-[#de703f] hover:text-white shrink-0"
                >
                  <Copy className="h-4 w-4 ml-2" />
                  نسخ
                </Button>
                <Button
                  onClick={() => shareOnWhatsApp(salesRepData.referralLink)}
                  className="bg-[#4c9b7a] hover:bg-[#4c9b7a]/90 text-white shrink-0"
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
                      <QRCodeGenerator value={salesRepData.referralLink} />
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>

          {/* Key Metrics */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-l-4 border-l-[#4c9b7a] shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">
                  إجمالي المسجلين
                </CardTitle>
                <Users className="h-5 w-5 text-[#4c9b7a]" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {salesRepData.totalRegistered}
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
                  {salesRepData.totalOrdered}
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
                  {salesRepData.totalCommission} دينار
                </div>
                <p className="text-sm text-gray-600">
                  {salesRepData.commissionPerStore} دينار لكل متجر نشط
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-blue-500 shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">
                  معدل التحويل
                </CardTitle>
                <TrendingUp className="h-5 w-5 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {(
                    (salesRepData.totalOrdered / salesRepData.totalRegistered) *
                    100
                  ).toFixed(1)}
                  %
                </div>
                <p className="text-sm text-gray-600">معدل التسجيل إلى الطلب</p>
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
                    {filteredStores.map(store => (
                      <TableRow key={store.id} className="hover:bg-gray-50">
                        <TableCell className="font-medium text-gray-900">
                          {store.name}
                        </TableCell>
                        <TableCell className="text-gray-700">
                          {store.ownerName}
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="text-sm text-gray-600">
                              {store.email}
                            </div>
                            <div className="text-sm text-gray-500">
                              {store.phone}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-gray-700">
                          {store.registrationDate}
                        </TableCell>
                        <TableCell>{getStatusBadge(store.status)}</TableCell>
                        <TableCell className="text-gray-700">
                          <div className="space-y-1">
                            <div className="font-medium">
                              {store.totalOrders} طلبات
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
                            className={`font-semibold ${
                              store.status === 'active'
                                ? 'text-[#4c9b7a]'
                                : 'text-gray-400'
                            }`}
                          >
                            {store.status === 'active'
                              ? `${salesRepData.commissionPerStore} دينار`
                              : '0 دينار'}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {filteredStores.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">
                    لم يتم العثور على متاجر تطابق بحثك.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
