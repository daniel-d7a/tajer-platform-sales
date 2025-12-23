import { Lock, Smartphone } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const { login, isLoading: isAuthLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!phone || !password) {
      toast.error("من فضلك أدخل رقم الهاتف وكلمة المرور.");
      return;
    }

    setIsSubmitting(true);
    const loadingToast = toast.loading("جاري تسجيل الدخول...");

    try {
      const response = await fetch(
        "https://tajer-platform-api.eyadabdou862.workers.dev/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ phone, passwordHash: password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (
          data.message?.includes("user is not active") ||
          data.message?.includes("not active")
        ) {
          throw new Error("USER_NOT_ACTIVE");
        } else if (
          data.message?.includes("Invalid credentials") ||
          data.message?.includes("incorrect")
        ) {
          throw new Error("INVALID_CREDENTIALS");
        } else {
          throw new Error(data.message || "فشل تسجيل الدخول");
        }
      }

      if (data.token && data.user) {
        login(data.user, data.token);
        toast.dismiss(loadingToast);
        toast.success("تم تسجيل الدخول بنجاح!");

        if (data.user.role === "MERCHANT") {
          window.location.href = "https://tajer-jo.com/";
        } else if (data.user.role === "SALES_REP") {
          navigate("/");
        } else {
          navigate("/");
        }
      } else {
        throw new Error("بيانات الاستجابة غير مكتملة");
      }
    } catch (error: any) {
      toast.dismiss(loadingToast);

      if (error.message === "USER_NOT_ACTIVE") {
        toast.error("حسابك لم يتم تفعيله من قبل الأدمن بعد، يرجى الانتظار");
      } else if (error.message === "INVALID_CREDENTIALS") {
        toast.error("رقم الهاتف أو كلمة المرور غير صحيحة");
      } else if (error.message.includes("صلاحية")) {
        toast.error("لا يمكن تسجيل الدخول. يرجى التحقق من صلاحية المستخدم.");
      } else {
        toast.error(
          error.message ||
            "فشل تسجيل الدخول. يرجى التحقق من البيانات والمحاولة مرة أخرى."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = isSubmitting || isAuthLoading;

  return (
    <div
      className="flex min-h-screen items-center justify-center bg-gray-100 px-4"
      dir="rtl"
    >
      <div className="w-full max-w-md space-y-8 border border-[#4b9c7a] rounded-xl py-24 px-16 shadow-xl bg-white">
        <div>
          <h1 className="text-center text-3xl font-bold tracking-tight text-gray-900 font-arabic">
            لوحة تحكم مندوب المبيعات
          </h1>
          <p className="text-center text-sm text-gray-600 mt-2">
            لمندوبي المبيعات فقط
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md -space-y-px">
            <div className="py-4">
              <label htmlFor="phone" className="sr-only">
                رقم الهاتف
              </label>
              <div className="relative" dir="ltr">
                <div
                  dir="rtl"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3"
                >
                  <Smartphone
                    className="h-5 w-5 text-gray-400"
                    aria-hidden="true"
                  />
                </div>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  dir="rtl"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="relative block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 pl-10 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-[#4b9c7a] focus:outline-none focus:ring-[#4b9c7a] sm:text-sm"
                  placeholder="+5245*****"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password-hash" className="sr-only">
                كلمة المرور
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Lock className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <input
                  id="password-hash"
                  dir="rtl"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="relative block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 pl-10 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-[#4b9c7a] focus:outline-none focus:ring-[#4b9c7a] sm:text-sm"
                  placeholder="******"
                />
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative flex w-full justify-center cursor-pointer rounded-md border border-transparent bg-[#4b9c7a] py-2 px-4 text-sm font-medium text-white hover:bg-[#4b9c7a]/90 focus:outline-none focus:ring-2 focus:ring-bg-[#4b9c7a] focus:ring-offset-2 disabled:bg-[#4b9c7a]/50"
            >
              {isLoading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
