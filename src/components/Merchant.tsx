import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Search,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import GetStatusBadge from "../components/GetStatyesBadge";
import { Button } from "../components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";

export interface MerchantType {
  id: number;
  commercialName: string;
  ownerName: string;
  phone: string;
  email: string | null;
  city?: string;
  area?: string;
  businessType?: string;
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

export default function Merchant() {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [merchantData, setMerchantData] = useState<MerchantType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddMerchant, setShowAddMerchant] = useState(false);
  const [searchPhone, setSearchPhone] = useState("");
  const [searchError, setSearchError] = useState("");
  const [searchResults, setSearchResults] = useState<MerchantType[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedMerchant, setSelectedMerchant] = useState<MerchantType | null>(
    null
  );
  const [addingMerchant, setAddingMerchant] = useState(false);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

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

  const handleSearchMerchant = async () => {
    setSearchError("");
    setSearchResults([]);
    setSelectedMerchant(null);

    if (!searchPhone) {
      setSearchError("يرجى إدخال رقم الهاتف");
      return;
    }

    if (searchPhone.length < 10) {
      setSearchError("رقم الهاتف يجب أن يكون 10 أرقام على الأقل");
      return;
    }

    if (!/^[0-9]+$/.test(searchPhone)) {
      setSearchError("رقم الهاتف يجب أن يحتوي على أرقام فقط");
      return;
    }

    setSearchLoading(true);

    try {
      const response = await fetch(
        `https://tajer-platform-api.eyadabdou862.workers.dev/api/admin/merchants?search=${searchPhone}`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (!response.ok || data.success === false || data.error) {
        toast.error(data.message || "حدث خطأ أثناء البحث عن التاجر");
        setSearchResults([]);
        return;
      }

      let merchants: MerchantType[] = [];

      if (Array.isArray(data)) {
        merchants = data;
      } else if (Array.isArray(data.data)) {
        merchants = data.data;
      } else if (Array.isArray(data.merchants)) {
        merchants = data.merchants;
      }

      if (merchants.length === 0) {
        toast.error("لم يتم العثور على تاجر بهذا الرقم");
      }

      setSearchResults(merchants);
    } catch (error) {
      console.error("Error searching merchants:", error);
      toast.error("حدث خطأ أثناء البحث عن التاجر");
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleAddMerchant = async () => {
    if (!selectedMerchant) {
      toast.error("يرجى اختيار تاجر أولاً");
      return;
    }

    setAddingMerchant(true);

    try {
      const response = await fetch(
        "https://tajer-platform-api.eyadabdou862.workers.dev/api/sales/add-merchant",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ merchant_id: selectedMerchant.id }),
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false || result.error) {
        toast.error(result.message || "فشل في إضافة التاجر");
        return;
      }
      toast.success(result.message || " تم إضافة التاجر لقائمه الإنتظار ");

      setShowAddMerchant(false);
      setSearchPhone("");
      setSearchError("");
      setSearchResults([]);
      setSelectedMerchant(null);

      fetchMerchants();
    } catch (error) {
      console.error("Error adding merchant:", error);
      toast.error("حدث خطأ أثناء إضافة التاجر");
    } finally {
      setAddingMerchant(false);
    }
  };

  const fetchMerchants = async () => {
    try {
      const response = await fetch(
        `https://tajer-platform-api.eyadabdou862.workers.dev/api/sales/merchants?page=${currentPage}&limit=${pageSize}&search=${searchTerm}`,
        { credentials: "include" }
      );

      if (!response.ok) {
        throw new Error(`فشل في جلب البيانات: ${response.status}`);
      }

      const res: MerchantsResponse = await response.json();

      if (Array.isArray(res)) {
        setMerchantData(res);
      } else if (Array.isArray(res.data)) {
        setMerchantData(res.data);
      } else {
        setMerchantData([]);
      }

      if (res.meta) {
        setTotalItems(res.meta.total || 0);
        setCurrentPage(res.meta.page || currentPage);
        setPageSize(res.meta.per_page || pageSize);
        setTotalPages(res.meta.last_page || 1);
      }
    } catch (error) {
      console.error("Error fetching merchants:", error);
      setMerchantData([]);
      toast.error("حدث خطأ في جلب بيانات المتاجر");
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchMerchants().finally(() => setLoading(false));
  }, [currentPage, pageSize, searchTerm]);

  return (
    <>
      <Card className="shadow-sm bg-white">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-xl text-gray-900">متاجرك</CardTitle>
              <CardDescription>
                إدارة وتتبع جميع المتاجر المسجلة عبر رابط الإحالة الخاص بك
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2 gap-3">
              <div className="relative cursor-pointer">
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="البحث في المتاجر..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10 w-64 border-gray-300 focus:border-[#4c9b7a] focus:ring-[#4c9b7a]"
                />
              </div>
              <Button
                onClick={() => setShowAddMerchant(true)}
                className="bg-[#de703f] hover:bg-[#de703f]/90 text-white cursor-pointer"
              >
                <Plus className="h-4 w-4 ml-2" />
                إضافة متجر
              </Button>
            </div>
          </div>
        </CardHeader>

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
                </TableRow>
              </TableHeader>
              <TableBody>
                {merchantData.length > 0 ? (
                  merchantData.map((store) => (
                    <TableRow key={store.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium text-gray-900">
                        {store.commercialName}
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm text-gray-600">
                            {store.email ?? "--"}
                          </div>
                          <div className="text-sm text-gray-500">
                            {store.phone ?? "--"}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-gray-700">
                        {store.createdAt
                          ?.split("T")[0]
                          .split("-")
                          .reverse()
                          .join("-") ?? "--"}
                      </TableCell>
                      <TableCell>
                        <GetStatusBadge isActive={store.isActive} />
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
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="text-center py-8 text-gray-500"
                    >
                      لم يتم العثور على متاجر قم بدعوة المزيد الآن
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
                      عرض{" "}
                      <span className="font-medium">
                        {(currentPage - 1) * pageSize + 1}
                      </span>{" "}
                      إلى{" "}
                      <span className="font-medium">
                        {Math.min(currentPage * pageSize, totalItems)}
                      </span>{" "}
                      من <span className="font-medium">{totalItems}</span> نتيجة
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <select
                      value={pageSize}
                      onChange={(e) =>
                        handlePageSizeChange(Number(e.target.value))
                      }
                      className="border border-gray-300 rounded-md px-3 py-1 text-sm cursor-pointer"
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                    <nav
                      className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
                      aria-label="Pagination"
                    >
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
      </Card>
      {showAddMerchant && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                إضافة متجر جديد
              </h2>
              <button
                onClick={() => {
                  setShowAddMerchant(false);
                  setSearchPhone("");
                  setSearchError("");
                  setSearchResults([]);
                  setSelectedMerchant(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  ابحث عن التاجر برقم الهاتف
                </h3>
                <div className="flex gap-3">
                  <div className="flex-1">
                    <Input
                      placeholder="أدخل رقم الهاتف (10 أرقام)"
                      value={searchPhone}
                      onChange={(e) => {
                        setSearchPhone(e.target.value);
                        setSearchError("");
                      }}
                      className={`w-full ${
                        searchError
                          ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                          : "border-gray-300 focus:border-[#de703f] focus:ring-[#de703f]"
                      }`}
                      type="tel"
                    />
                    {searchError && (
                      <p className="text-red-500 text-sm mt-2">{searchError}</p>
                    )}
                  </div>
                  <Button
                    onClick={handleSearchMerchant}
                    disabled={searchLoading}
                    className="bg-[#de703f] hover:bg-[#de703f]/90 text-white whitespace-nowrap cursor-pointer"
                  >
                    {searchLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4 ml-2" />
                    )}
                    {searchLoading ? "جاري البحث..." : "بحث"}
                  </Button>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="font-semibold text-gray-700">
                        اسم المتجر
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        رقم الهاتف
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        المدينة
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        تاريخ الإنشاء
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        الحالة
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        اختيار
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {searchResults.length > 0 ? (
                      searchResults.map((merchant) => (
                        <TableRow
                          key={merchant.id}
                          className={`hover:bg-gray-50 ${
                            selectedMerchant?.id === merchant.id
                              ? "bg-blue-50"
                              : ""
                          }`}
                        >
                          <TableCell className="font-medium text-gray-900">
                            {merchant.commercialName}
                          </TableCell>
                          <TableCell className="text-gray-700">
                            {merchant.phone}
                          </TableCell>
                          <TableCell className="text-gray-700">
                            {merchant.city ?? "--"}
                          </TableCell>
                          <TableCell className="text-gray-700">
                            {merchant.createdAt
                              ?.split("T")[0]
                              .split("-")
                              .reverse()
                              .join("-") ?? "--"}
                          </TableCell>
                          <TableCell>
                            <GetStatusBadge isActive={merchant.isActive} />
                          </TableCell>
                          <TableCell>
                            <Button
                              onClick={() => setSelectedMerchant(merchant)}
                              className={`cursor-pointer ${
                                selectedMerchant?.id === merchant.id
                                  ? "bg-[#4c9b7a] text-white"
                                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                              }`}
                            >
                              {selectedMerchant?.id === merchant.id
                                ? "محدد"
                                : "اختر"}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="text-center py-8 text-gray-500"
                        >
                          {searchLoading
                            ? "جاري البحث..."
                            : "لم يتم العثور على أي تاجر. يرجى البحث برقم هاتف مختلف."}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <Button
                variant="outline"
                className="cursor-pointer"
                onClick={() => {
                  setShowAddMerchant(false);
                  setSearchPhone("");
                  setSearchError("");
                  setSearchResults([]);
                  setSelectedMerchant(null);
                }}
              >
                إلغاء
              </Button>
              <Button
                onClick={handleAddMerchant}
                className="bg-[#de703f] hover:bg-[#de703f]/90 text-white cursor-pointer"
                disabled={!selectedMerchant || addingMerchant}
              >
                {addingMerchant ? (
                  <>
                    <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                    جاري الإضافة...
                  </>
                ) : (
                  "إضافة المتجر المحدد"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
