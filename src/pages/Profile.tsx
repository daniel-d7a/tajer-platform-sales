import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

type UserData = {
  id?: number;
  commercialName?: string;
  phone?: string;
  city?: string;
  businessType?: string;
  email?: string;
  area?: string;
  locationDetails?: string;
};

export default function Profile() {
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState<UserData>({});
  const [activeTab, setActiveTab] = useState("profile");

  // Location state
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [detectedCity, setDetectedCity] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Security state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const cities = [
    { value: "amman", label: "عمان" },
    { value: "zarqa", label: "الزرقاء" },
    { value: "irbid", label: "إربد" },
    { value: "russeifa", label: "الرصيفة" },
    { value: "aqaba", label: "العقبة" },
    { value: "salt", label: "السلط" },
    { value: "madaba", label: "مادبا" },
    { value: "jerash", label: "جرش" },
    { value: "ajloun", label: "عجلون" },
    { value: "karak", label: "الكرك" },
    { value: "tafilah", label: "الطفيلة" },
    { value: "maan", label: "معان" },
  ];

  // Fetch user data from localStorage on component mount
  useEffect(() => {
    const userFromStorage = localStorage.getItem("user");
    if (userFromStorage) {
      try {
        const user = JSON.parse(userFromStorage);
        setUserData({
          commercialName: user.commercialName || "",
          email: user.email || "",
          city: user.city || "",
          area: user.area || "",
          phone: user.phone || "",
          businessType: user.businessType || "other",
        });
      } catch (error) {
        console.error("Error parsing user data from localStorage:", error);
      }
    }
  }, []);

  function getCityFromCoordinates(lat: number, lng: number): string {
    const jordanianCities = [
      { name: "عمان", lat: 31.9454, lng: 35.9284, value: "amman" },
      { name: "الزرقاء", lat: 32.0728, lng: 36.0879, value: "zarqa" },
      { name: "إربد", lat: 32.5556, lng: 35.85, value: "irbid" },
      { name: "العقبة", lat: 29.532, lng: 35.0063, value: "aqaba" },
      { name: "السلط", lat: 32.0389, lng: 35.7272, value: "salt" },
      { name: "مادبا", lat: 31.7197, lng: 35.7956, value: "madaba" },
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
      setLocationError("المتصفح لا يدعم تحديد الموقع");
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
            setUserData((prev) => ({ ...prev, city: matchingCity.value }));
          }
        }

        setIsDetectingLocation(false);
      },
      (error) => {
        setIsDetectingLocation(false);
        let errorMessage = "حدث خطأ غير معروف";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "تم رفض الإذن لتحديد الموقع";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "معلومات الموقع غير متاحة";
            break;
          case error.TIMEOUT:
            errorMessage = "انتهت مهلة طلب الموقع";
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

  const handleEdit = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        "https://tajer-platform-api.eyadabdou862.workers.dev/api/public/users",
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            commercialName: userData.commercialName,
            email: userData.email,
            city: userData.city,
            area: userData.area,
            locationDetails: location
              ? `Latitude: ${location.lat}, Longitude: ${location.lng}`
              : null,
            businessType: "other",
          }),
        }
      );

      if (!response.ok) {
        toast.error(
          "حدث خطأ اثناء تحميل البيانات  يرجي التاكد مره أخري من بياناتك !"
        );
        throw new Error("Failed to update");
      }

      const updatedData = await response.json();
      localStorage.setItem("user", JSON.stringify(updatedData));
      toast.success("تم تحديث البيانات بنجاح");
    } catch {
      toast.error("حدث خطأ في تحديث البيانات");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = () => {
    // UI only - no functionality
    toast.success("سيتم تطبيق تغيير كلمة المرور قريباً");
  };

  const tabs = [
    { id: "profile", label: "الملف الشخصي" },
    { id: "security", label: "الأمان" },
  ];

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Header Tabs */}
      <div className="w-full relative border-b border-gray-300 flex gap-6">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 transition-colors relative flex items-center text-center gap-2 ${
              activeTab === tab.id
                ? "text-[#4c9b7a] font-semibold"
                : "text-gray-500"
            }`}
          >
            <span>{tab.label}</span>
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 w-full h-[3px] text-center bg-[#4c9b7a] rounded-full"></span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="w-full mt-6 p-6 border border-gray-200 rounded-xl shadow bg-white">
        {activeTab === "profile" && (
          <div className="flex flex-col gap-8">
            <h2 className="text-xl font-bold mb-2">الملف الشخصي</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Business Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اسم المتجر
                </label>
                <input
                  type="text"
                  value={userData.commercialName || ""}
                  onChange={(e) =>
                    setUserData((prev) => ({
                      ...prev,
                      commercialName: e.target.value,
                    }))
                  }
                  placeholder="أدخل اسم المتجر"
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4c9b7a] focus:border-transparent"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={userData.email || ""}
                  onChange={(e) =>
                    setUserData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="أدخل البريد الإلكتروني"
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4c9b7a] focus:border-transparent"
                />
              </div>

              {/* City */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  المدينة
                </label>
                <select
                  value={userData.city || ""}
                  onChange={(e) =>
                    setUserData((prev) => ({ ...prev, city: e.target.value }))
                  }
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4c9b7a] focus:border-transparent"
                >
                  <option value="">اختر المدينة</option>
                  {cities.map((city) => (
                    <option key={city.value} value={city.value}>
                      {city.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Area */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  المنطقة
                </label>
                <input
                  type="text"
                  value={userData.area || ""}
                  onChange={(e) =>
                    setUserData((prev) => ({ ...prev, area: e.target.value }))
                  }
                  placeholder="أدخل المنطقة"
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4c9b7a] focus:border-transparent"
                />
              </div>
            </div>

            {/* Location Detection */}
            <div className="space-y-4">
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={isDetectingLocation}
                  className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-md transition-colors disabled:opacity-50"
                >
                  <MapPin />
                  {isDetectingLocation ? "جاري تحديد الموقع..." : "تحديد موقعي"}
                </button>
              </div>

              {locationError && (
                <div className="bg-red-100 text-red-700 p-4 rounded-md">
                  {locationError}
                </div>
              )}

              {detectedCity && (
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div>
                    <p className="font-semibold text-green-800">
                      المدينة المحددة:
                    </p>
                    <p className="text-lg">{detectedCity}</p>
                    {detectedCity === "خارج الأردن" && (
                      <p className="text-sm text-gray-600">
                        يبدو أنك خارج الأردن، يرجى اختيار المدينة يدوياً
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Save Button */}
            <div className="flex gap-2">
              <button
                onClick={handleEdit}
                disabled={loading}
                className={`bg-[#4c9b7a] text-white px-6 py-2 rounded-md shadow-sm text-sm font-medium hover:bg-[#4c9b7a]/90 transition-colors ${
                  loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                    جاري الحفظ...
                  </div>
                ) : (
                  "حفظ التغييرات"
                )}
              </button>
            </div>
          </div>
        )}

        {activeTab === "security" && (
          <div>
            <h2 className="text-xl font-bold mb-6">تغيير كلمة المرور</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  كلمة المرور الحالية
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور الحالية"
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4c9b7a] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  كلمة المرور الجديدة
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور الجديدة"
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4c9b7a] focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  تأكيد كلمة المرور
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="أعد إدخال كلمة المرور"
                  className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#4c9b7a] focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2 flex gap-2 mt-4">
                <button
                  onClick={handleChangePassword}
                  className="bg-[#4c9b7a] text-white px-6 py-2 rounded-md shadow-sm text-sm font-medium hover:bg-[#4c9b7a]/90 transition-colors"
                >
                  تغيير كلمة المرور
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
