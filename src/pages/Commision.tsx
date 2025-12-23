import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";

export interface CommissionType {
  id: number;
  amount: number;
  createdAt: string | null;
}

export default function Commission() {
  const [commissionData, setCommissionData] = useState<CommissionType[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCommission, setTotalCommission] = useState(0);

  useEffect(() => {
    const fetchCommissions = async () => {
      try {
        const response = await fetch(
          `https://tajer-platform-api.eyadabdou862.workers.dev/api/sales/commissions`,
          { credentials: "include" }
        );
        const res: CommissionType[] = await response.json();

        const totalCommission = res.reduce(
          (sum, commission) => sum + commission.amount,
          0
        );
        setTotalCommission(totalCommission);
        setCommissionData(Array.isArray(res) ? res : []);
      } catch {
        setCommissionData([]);
        toast.error("حدث خطأ في جلب بيانات العمولات");
      }
    };

    setLoading(true);
    fetchCommissions().finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Card className="shadow-sm bg-white">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="text-xl text-gray-900">عمولاتك</CardTitle>
              <CardDescription>
                إجمالي العمولات:{" "}
                <span className="font-bold text-[#4c9b7a]">
                  {totalCommission.toFixed(2)} د.أ
                </span>
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 text-[#4c9b7a] animate-spin" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="font-semibold text-gray-700">
                  رقم العمولة
                </TableHead>
                <TableHead className="font-semibold text-gray-700">
                  المبلغ
                </TableHead>
                <TableHead className="font-semibold text-gray-700">
                  تاريخ العمولة
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {commissionData.length > 0 ? (
                commissionData.map((commission) => (
                  <TableRow key={commission.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium text-gray-900">
                      #{commission.id}
                    </TableCell>
                    <TableCell className="font-medium text-green-600 font-bold ">
                      {commission.amount.toFixed(2)} د.أ
                    </TableCell>
                    <TableCell className="text-gray-700">
                      {commission.createdAt
                        ? new Date(commission.createdAt).toLocaleDateString(
                            "ar-EG"
                          )
                        : "--"}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="text-center py-8 text-gray-500"
                  >
                    لا توجد عمولات مسجلة حتى الآن
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Card>
    </>
  );
}
