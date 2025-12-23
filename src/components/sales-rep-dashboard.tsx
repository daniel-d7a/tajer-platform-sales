import { useEffect, useState } from "react";
import { Button } from "../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";

import {
  Copy,
  DollarSign,
  Link2,
  Loader2,
  MessageCircle,
  QrCode,
  Store,
  Users,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import Merchant from "./Merchant";
import { QRCodeGenerator } from "./qr-code-generator";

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
  isActive: boolean;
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

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text);
  toast.success("تم نسخ الرابط");
}

function shareOnWhatsApp(link: string) {
  const message = `انضم إلى منصتنا باستخدام رابط الإحالة الخاص بي: ${link}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank");
}

export function SalesRepDashboard() {
  const [overviewData, setOverviewData] = useState<OverviewDataType | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [bonus, setBonus] = useState(0);

  useEffect(() => {
    const fetchSettingsData = async () => {
      try {
        const data = await fetch(
          "https://tajer-platform-api.eyadabdou862.workers.dev/api/admin/settings"
        );
        const res = await data.json();
        setBonus(res.referralBonus || 0);
      } catch {
        toast.error("حدث خطا في جلب البيانات جرب مره اخري");
      }
    };

    const fetchOverviewData = async () => {
      try {
        const data = await fetch(
          "https://tajer-platform-api.eyadabdou862.workers.dev/api/sales/dashboard",
          { credentials: "include" }
        );
        const res = await data.json();
        setOverviewData(res);
      } catch {
        setOverviewData(null);
        toast.error("حدث خطأ في جلب بيانات النظرة العامة");
      }
    };

    setLoading(true);
    Promise.all([fetchOverviewData(), fetchSettingsData()]).finally(() =>
      setLoading(false)
    );
  }, []);

  const stored = localStorage.getItem("user");
  const data = stored ? JSON.parse(stored) : null;

  return (
    <div className="min-h-screen bg-gray-50 " dir="rtl">
      <main className=" mx-auto  py-8">
        <div className="space-y-8">
          <Card className="border-[#4c9b7a]/20 shadow-sm ">
            <CardHeader className="bg-gradient-to-r from-[#4c9b7a]/5 to-[#de703f]/5">
              <CardTitle className="flex items-center gap-2 text-[#4c9b7a]">
                <Link2 className="h-5 w-5" />
                رابط الإحالة الخاص بك
              </CardTitle>
              <CardDescription className="font-simibold font-bold">
                شارك هذا الرابط لتحصل على عمولة عن كل متجر يقوم بطلبه الأول!
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 ">
              <div className="flex items-center  mb-4  flex-col gap-2 md:flex-row">
                <Input
                  value={`https://tajer-jo.com/register?referredByRepId=${
                    data?.id ?? ""
                  }`}
                  readOnly
                  className="font-mono text-sm border-gray-300 focus:border-[#4c9b7a] focus:ring-[#4c9b7a] bg-gray-50"
                />
                <Button
                  onClick={() =>
                    copyToClipboard(
                      `https://tajer-jo.com/register?referredByRepId=${
                        data?.id ?? ""
                      }`
                    )
                  }
                  variant="outline"
                  className="border-[#de703f] text-[#de703f] hover:bg-[#de703f] hover:text-white shrink-0 w-full lg:w-auto cursor-pointer"
                >
                  <Copy className="h-4 w-4 ml-2" />
                  نسخ
                </Button>
                <Button
                  onClick={() =>
                    shareOnWhatsApp(
                      `https://tajer-jo.com/register?referredByRepId=${
                        data?.id ?? ""
                      }`
                    )
                  }
                  className="bg-[#4c9b7a] hover:bg-[#4c9b7a]/90 text-white shrink-0 w-full lg:w-auto cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4 ml-2" />
                  واتساب
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="border-gray-400 shrink-0 bg-transparent cursor-pointer w-full  lg:w-auto hover:bg-gray-300"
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
                      <QRCodeGenerator
                        value={`https://tajer-jo.com/register?referredByRepId=${
                          data?.id ?? ""
                        }`}
                      />
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>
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
                  {loading ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 text-[#4c9b7a] animate-spin" />
                    </div>
                  ) : (
                    overviewData?.registeredMerchantsCount ?? 0
                  )}
                </div>
                <p className="text-sm text-gray-600">متاجر مسجلين عبر رابطك</p>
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
                  {loading ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 text-[#4c9b7a] animate-spin" />
                    </div>
                  ) : (
                    overviewData?.activeMerchantsCount ?? 0
                  )}
                </div>
                <p className="text-sm text-gray-600">متاجر قامت بطلبات</p>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-[#4c9b7a] shadow-sm bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-700">
                  إجمالي العمولة
                </CardTitle>
                <DollarSign className="h-5 w-5 text-[#4c9b7a]" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {loading ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 text-[#4c9b7a] animate-spin" />
                    </div>
                  ) : (
                    overviewData?.totalCommission.toFixed(2) ?? 0
                  )}
                </div>
                <p className="text-sm text-gray-600">
                  {bonus} دينار لكل متجر نشط
                </p>
              </CardContent>
            </Card>
          </div>
          <Merchant />
        </div>
      </main>
    </div>
  );
}
