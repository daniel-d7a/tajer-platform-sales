import { MapPin, MessageSquareWarning, X } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

export default function RegisterSalesReps() {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [detectedCity, setDetectedCity] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/login";
  const [isVerifying, setIsVerifying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    username: "",
    phone: "",
    verificationCode: "",
    city: "",
    area: "",
    password: "",
    confirmPassword: "",
    termsAccepted: false,
  });

  const [errors, setErrors] = useState({
    username: "",
    phone: "",
    verificationCode: "",
    city: "",
    area: "",
    password: "",
    confirmPassword: "",
    termsAccepted: "",
  });

  const cities = [
    { value: "amman", label: "عمان" },
    { value: "zarqa", label: "الزرقاء" },
    { value: "irbid", label: "إربد" },
    { value: "russeifa", label: "الرصيفة" },
    { value: "aqaba", label: "العقبة" },
    { value: "salt", label: "السلط" },
    { value: "Madaba", label: "مادبا" },
    { value: "jerash", label: "جرش" },
    { value: "ajloun", label: "عجلون" },
    { value: "karak", label: "الكرك" },
    { value: "tafilah", label: "الطفيلة" },
    { value: "maan", label: "معان" },
  ];

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));

    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {
      username: "",
      phone: "",
      verificationCode: "",
      city: "",
      area: "",
      password: "",
      confirmPassword: "",
      termsAccepted: "",
    };

    if (formData.username.length < 3) {
      newErrors.username = "يجب أن يكون اسم المستخدم 3 أحرف على الأقل";
    }

    if (formData.phone.length < 8) {
      newErrors.phone = "رقم الهاتف يجب أن يكون 8 أرقام على الأقل";
    }

    if (isVerifying && formData.verificationCode.length < 4) {
      newErrors.verificationCode = "الكود يجب أن يكون 4 أرقام على الأقل";
    }

    if (!formData.city) {
      newErrors.city = "يجب اختيار المدينة";
    }

    if (!formData.area) {
      newErrors.area = "يجب إدخال المنطقة";
    }

    if (formData.password.length < 8) {
      newErrors.password = "كلمة المرور يجب أن تكون 8 أحرف على الأقل";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "كلمة المرور غير متطابقة";
    }

    if (!formData.termsAccepted) {
      newErrors.termsAccepted = "يجب الموافقة على الشروط والأحكام";
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some((error) => error !== "");
  };

  function getCityFromCoordinates(lat: number, lng: number): string {
    const jordanianCities = [
      { name: "عمان", lat: 31.9454, lng: 35.9284, value: "amman" },
      { name: "الزرقاء", lat: 32.0728, lng: 36.0879, value: "zarqa" },
      { name: "إربد", lat: 32.5556, lng: 35.85, value: "irbid" },
      { name: "العقبة", lat: 29.532, lng: 35.0063, value: "aqaba" },
      { name: "السلط", lat: 32.0389, lng: 35.7272, value: "salt" },
      { name: "مادبا", lat: 31.7197, lng: 35.7956, value: "Madaba" },
      { name: "جرش", lat: 32.2811, lng: 35.8992, value: "jerash" },
      { name: "عجلون", lat: 32.3328, lng: 35.7517, value: "ajloun" },
      { name: "الكرك", lat: 31.1801, lng: 35.7048, value: "karak" },
      { name: "الطفيلة", lat: 30.8378, lng: 35.604, value: "tafilah" },
      { name: "معان", lat: 30.1962, lng: 35.734, value: "maan" },
    ];

    let closestCity = jordanianCities[0];
    let minDistance = Number.MAX_VALUE;

    jordanianCities.forEach((city) => {
      const distance = Math.sqrt(
        Math.pow(lat - city.lat, 2) + Math.pow(lng - city.lng, 2)
      );
      if (distance < minDistance) {
        minDistance = distance;
        closestCity = city;
      }
    });

    if (minDistance > 2) {
      return "خارج الأردن";
    }
    return closestCity.name;
  }

  function detectLocation() {
    setIsDetectingLocation(true);
    setLocationError(null);
    setDetectedCity(null);

    if (!navigator.geolocation) {
      setLocationError("متصفحك لا يدعم تحديد الموقع");
      setIsDetectingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setLocation({ lat, lng });

        const cityName = getCityFromCoordinates(lat, lng);
        setDetectedCity(cityName);

        if (cityName !== "خارج الأردن") {
          const matchingCity = cities.find((city) => city.label === cityName);
          if (matchingCity) {
            setFormData((prev) => ({ ...prev, city: matchingCity.value }));
          }
        }
        setIsDetectingLocation(false);
      },
      (error) => {
        setIsDetectingLocation(false);
        let errorMessage = "حدث خطأ في تحديد الموقع";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "تم رفض الإذن بالوصول إلى الموقع";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "معلومات الموقع غير متاحة";
            break;
          case error.TIMEOUT:
            errorMessage = "انتهت مهلة طلب الموقع";
            break;
          default:
            errorMessage = "حدث خطأ غير معروف";
            break;
        }
        setLocationError(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }

  function sendVerificationCode() {
    if (formData.phone.length < 10) {
      setErrors((prev) => ({
        ...prev,
        phone: "رقم الهاتف يجب أن يكون 10 أرقام على الأقل",
      }));
      return;
    }
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
    }, 1000);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setApiError(null);
    setSuccessMsg(null);

    try {
      const response = await fetch(
        "https://tajer-platform-api.eyadabdou862.workers.dev/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "*/*",
          },
          body: JSON.stringify({
            commercialName: formData.username,
            phone: formData.phone,
            email: null,
            passwordHash: formData.password,
            city: formData.city,
            area: formData.area,
            locationDetails: `Latitude: ${location?.lat}, Longitude: ${location?.lng}`,
            businessType: "other",
            role: "SALES_REP",
            referredByRepId: null,
            referralCode: null,
          }),
        }
      );

      if (!response.ok) {
        setErrorMessage(
          "فشل في إنشاء الحساب قم بالتاكد من جميع بياناتك مره اخري"
        );
        const err = await response.json();
        if (
          err.message.includes("duplicate") ||
          err.message.includes("Failed query")
        ) {
          setApiError("هذا الحساب مسجل بالفعل");
        }
      } else {
        setErrorMessage("");
        setSuccessMsg("تم إنشاء الحساب بنجاح");
        navigate(redirectTo);
      }
    } catch {
      setApiError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-lg border-2 border-[hsl(155,35%,45%)] overflow-hidden">
        <div className="p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900">
              إنشاء حساب مندوب مبيعات
            </h1>
            <p className="text-gray-600 mt-2">
              املأ البيانات التالية لإنشاء حساب جديد
            </p>
          </div>
          <form onSubmit={onSubmit} className="space-y-6" dir="rtl">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                اسم المستخدم
              </label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                disabled={isLoading}
                placeholder="أدخل اسم المستخدم"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[hsl(155,35%,45%)] focus:border-transparent disabled:opacity-50"
              />
              {errors.username && (
                <div className="text-red-600 text-sm">{errors.username}</div>
              )}
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  رقم الهاتف
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={isLoading}
                    placeholder="+962 7X XXX XXXX"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[hsl(155,35%,45%)] focus:border-transparent disabled:opacity-50"
                  />
                  <button
                    type="button"
                    className="px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                    onClick={sendVerificationCode}
                    disabled={isVerifying || isLoading}
                  >
                    {isVerifying ? "جاري التحقق..." : "إرسال الكود"}
                  </button>
                </div>
                {errors.phone && (
                  <div className="text-red-600 text-sm">{errors.phone}</div>
                )}
              </div>

              {isVerifying && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    كود التحقق
                  </label>
                  <input
                    type="text"
                    name="verificationCode"
                    value={formData.verificationCode}
                    onChange={handleInputChange}
                    disabled={isLoading}
                    placeholder="أدخل الكود المكون من 4 أرقام"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[hsl(155,35%,45%)] focus:border-transparent disabled:opacity-50"
                  />
                  {errors.verificationCode && (
                    <div className="text-red-600 text-sm">
                      {errors.verificationCode}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-700">الموقع</h3>
                <button
                  type="button"
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  onClick={detectLocation}
                  disabled={isDetectingLocation || isLoading}
                >
                  <MapPin size={16} />
                  {isDetectingLocation ? "جاري تحديد الموقع..." : "تحديد موقعي"}
                </button>
              </div>

              {locationError && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                  <X size={16} />
                  <div className="text-sm">{locationError}</div>
                </div>
              )}

              {detectedCity && (
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2">
                    <MapPin className="text-green-600" size={20} />
                    <div>
                      <p className="font-semibold text-green-700 text-sm">
                        تم تحديد موقعك في:
                      </p>
                      <p className="text-lg font-medium">{detectedCity}</p>
                      {detectedCity === "خارج الأردن" && (
                        <p className="text-sm text-gray-600 mt-1">
                          الخدمة غير متاحة خارج الأردن
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  المدينة
                </label>
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[hsl(155,35%,45%)] focus:border-transparent disabled:opacity-50 bg-white"
                >
                  <option value="">اختر المدينة</option>
                  {cities.map((city) => (
                    <option key={city.value} value={city.value}>
                      {city.label}
                    </option>
                  ))}
                </select>
                {errors.city && (
                  <div className="text-red-600 text-sm">{errors.city}</div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  المنطقة
                </label>
                <input
                  type="text"
                  name="area"
                  value={formData.area}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  placeholder="أدخل اسم المنطقة"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[hsl(155,35%,45%)] focus:border-transparent disabled:opacity-50"
                />
                {errors.area && (
                  <div className="text-red-600 text-sm">{errors.area}</div>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  كلمة المرور
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  placeholder="أدخل كلمة المرور"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[hsl(155,35%,45%)] focus:border-transparent disabled:opacity-50"
                />
                {errors.password && (
                  <div className="text-red-600 text-sm">{errors.password}</div>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  تأكيد كلمة المرور
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  placeholder="أعد إدخال كلمة المرور"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[hsl(155,35%,45%)] focus:border-transparent disabled:opacity-50"
                />
                {errors.confirmPassword && (
                  <div className="text-red-600 text-sm">
                    {errors.confirmPassword}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                name="termsAccepted"
                checked={formData.termsAccepted}
                onChange={handleInputChange}
                disabled={isLoading}
                className="mt-1 w-4 h-4 text-[hsl(155,35%,45%)] focus:ring-[hsl(155,35%,45%)] border-gray-300 rounded"
              />
              <div className="flex flex-col gap-1">
                <label className="text-sm text-gray-700">
                  أوافق على{" "}
                  <Link
                    to="https://tajer-jo.com/terms"
                    className="text-[hsl(155,35%,45%)] hover:underline font-medium"
                    target="_blank"
                  >
                    الشروط والأحكام
                  </Link>
                </label>
                {errors.termsAccepted && (
                  <div className="text-red-600 text-sm">
                    {errors.termsAccepted}
                  </div>
                )}
              </div>
            </div>

            {apiError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <span>
                  <MessageSquareWarning />{" "}
                </span>
                <div className="text-sm">{apiError}</div>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-700">
                <div className="text-sm">{successMsg}</div>
              </div>
            )}

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
                <div className="text-sm">{errorMessage}</div>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-[hsl(155,35%,45%)] text-white rounded-lg hover:bg-[hsl(155,35%,40%)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-lg shadow-md hover:shadow-lg"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                  جاري الإنشاء...
                </div>
              ) : (
                "إنشاء حساب"
              )}
            </button>

            <div className="text-center text-sm text-gray-600 pt-4 border-t border-gray-200">
              لديك حساب بالفعل؟{" "}
              <Link
                to="/login"
                className="text-[hsl(155,35%,45%)] hover:underline font-medium"
              >
                تسجيل الدخول
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
