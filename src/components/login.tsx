// Login.tsx
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, Smartphone } from 'lucide-react';

export default function Login() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading: isAuthLoading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!phone || !password) {
      toast.error('من فضلك أدخل رقم الهاتف وكلمة المرور.');
      return;
    }
    
    setIsSubmitting(true);
    const loadingToast = toast.loading('جاري تسجيل الدخول...');

    try {
      const response = await fetch(
        "https://tajer-backend.tajerplatform.workers.dev/api/auth/login",
        {
          method: "POST",
          headers: { 
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ phone, passwordHash: password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        if (data.message?.includes("user is not active") || data.message?.includes("not active")) {
          throw new Error("USER_NOT_ACTIVE");
        } else if (data.message?.includes("Invalid credentials") || data.message?.includes("incorrect")) {
          throw new Error("INVALID_CREDENTIALS");
        } else {
          throw new Error(data.message || "فشل تسجيل الدخول");
        }
      }

      if (data.token && data.user) {
        login(data.user);
        
        toast.dismiss(loadingToast);
        toast.success('تم تسجيل الدخول بنجاح!');
        
        if (data.user.role === "ADMIN") {
          window.location.href = "https://tajer-admin-worker.tajerplatform.workers.dev/";
        } else if (data.user.role === "MERCHANT") {
          window.location.href = "https://tajer-jo.com/en/";
        } else if (data.user.role === "SALES_REP") {
          navigate('/');
        }
      } else {
        throw new Error("بيانات المستخدم غير مكتملة");
      }
      
    } catch (error: any) {
      toast.dismiss(loadingToast);
      
      if (error.message === 'USER_NOT_ACTIVE') {
        toast.error('حسابك لم يتم تفعيله من قبل الأدمن بعد، يرجى الانتظار');
      } else if (error.message === 'Invalid phone number or password') {
        toast.error('رقم الهاتف أو كلمة المرور غير صحيحة');
      } else {
        toast.error(error.message || 'فشل تسجيل الدخول. يرجى التحقق من البيانات والمحاولة مرة أخرى.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md space-y-8 border border-[hsl(155,35%,45%)] rounded-xl py-24 px-16 shadow-xl">
        <div>
          <h1 className="text-center text-2xl font-bold tracking-tight text-gray-900 font-arabic">
            لوحة تحكم مندوب المبيعات
          </h1>
          <p className="text-center text-sm text-gray-600 mt-2 font-bold font-arabic">
            لمندوبي المبيعات فقط
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md -space-y-px">
            <div className="py-4">
              <label htmlFor="phone" className="sr-only">
                رقم الهاتف
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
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
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="relative block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 pl-10 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-[hsl(155,91%,58%)] focus:outline-none focus:ring-[hsl(155,91%,58%)] sm:text-sm"
                  placeholder="رقم الهاتف"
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
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="relative block w-full appearance-none rounded-md border border-gray-300 px-3 py-2 pl-10 text-gray-900 placeholder-gray-500 focus:z-10 focus:border-green-500 focus:outline-none focus:ring-green-500 sm:text-sm"
                  placeholder="كلمة المرور"
                />
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isSubmitting || isAuthLoading}
              className="group relative flex w-full cursor-pointer justify-center rounded-md border border-transparent bg-[hsl(155,35%,45%)] py-2 px-4 text-sm font-medium text-white hover:bg-[hsl(155,35%,45%)]/90 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:bg-[hsl(155,35%,45%)]/50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              {isSubmitting || isAuthLoading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}