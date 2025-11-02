import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Home,
  Users,
  DollarSign,
  Settings,
  Menu,
  X,
  LogOut,
  User,
} from 'lucide-react';

interface RepLayoutProps {
  children: React.ReactNode;
}

const RepLayout: React.FC<RepLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const auth = useAuth()
  const stored = localStorage.getItem('user');
  const data = stored ? JSON.parse(stored) : null;

  const navigation = [
    { name: 'الرئيسية', href: '/', icon: Home },
    { name: 'التجار', href: '/merchant', icon: Users },
    { name: 'العمولات', href: '/commision', icon: DollarSign },
  ];

  const handleLogout = () => {
    localStorage.removeItem('user');
    auth.logout()
  };

  return (
    <div className="min-h-screen" dir="rtl">
      {/* Mobile sidebar */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-300 ease-in-out ${
          sidebarOpen ? 'opacity-100 visible' : 'opacity-0 invisible delay-200'
        }`}
      >
        <div
          className={`fixed inset-0 bg-gray-600 bg-opacity-75 transition-opacity duration-300 ${
            sidebarOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setSidebarOpen(false)}
        />
        <div
          className={`fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${
            sidebarOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex h-16 items-center justify-between px-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800">
              منصة المندوبين
            </h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-gray-400 hover:text-gray-600 cursor-pointer transition-colors duration-200"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex flex-col flex-1 px-2 py-4 space-y-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center px-2 py-3 text-sm font-medium rounded-lg transition-all duration-200 ease-in-out ${
                    isActive
                      ? 'bg-[#4c9b7a] text-white shadow-md'
                      : 'text-gray-600 hover:bg-[#de703f] hover:text-white hover:shadow-sm'
                  }`}
                >
                  <item.icon className="ml-3 h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                  {item.name}
                </Link>
              );
            })}
            
            <div className="mt-auto pt-4 space-y-1 border-t border-gray-200">
              <Link
                to="/profile"
                className={`group flex items-center px-2 py-3 text-sm font-medium rounded-lg transition-all duration-200 ease-in-out ${
                  location.pathname === '/profile'
                    ? 'bg-[#4c9b7a] text-white shadow-md'
                    : 'text-gray-600 hover:bg-[#de703f] hover:text-white hover:shadow-sm'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Settings className="ml-3 h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                الإعدادات
              </Link>
              <button
                onClick={handleLogout}
                className="group flex items-center w-full px-2 py-3 text-sm font-medium rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 transition-all duration-200 ease-in-out cursor-pointer border border-transparent hover:border-red-200"
              >
                <LogOut className="ml-3 h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                تسجيل الخروج
              </button>
            </div>
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className={`hidden lg:fixed lg:inset-y-0 lg:right-0 lg:z-50 lg:flex lg:flex-col transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-20' : 'w-70'
      }`}>
        <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-4 py-4 shadow-lg">

          <div className="flex items-center justify-center h-20">
                {/* Toggle Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="flex   p-2 mt-4 text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200 cursor-pointer"
            title={isCollapsed ? 'فتح القائمة' : 'طي القائمة'}
          >
            <Menu className={`h-5 w-5 transition-transform duration-300 ${
              isCollapsed ? 'rotate-180' : ''
            }`} />
          </button>
            <img
              src="/tajer-logo.svg"
              alt="Tajer Logo"
              className={`transition-all duration-300 ${
                isCollapsed ? 'w-12' : 'w-24'
              } h-auto transition-transform duration-300 hover:scale-105`}
            />
            
          </div>

          <nav className="flex flex-col flex-1 mt-3">
            <ul className="flex flex-col flex-1 gap-y-2">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <li key={item.name}>
                    <Link
                      to={item.href}
                      className={`group flex items-center rounded-lg p-3 text-sm font-semibold transition-all duration-200 ease-in-out ${
                        isActive
                          ? 'bg-[#4c9b7a] text-white shadow-md'
                          : 'text-gray-700 hover:bg-[#de703f] hover:text-white hover:shadow-sm'
                      } ${isCollapsed ? 'justify-center' : 'gap-x-3'}`}
                      title={isCollapsed ? item.name : ''}
                    >
                      <item.icon className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                      {!isCollapsed && (
                        <span className="transition-opacity duration-200">
                          {item.name}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
              
              <div className="mt-auto pt-4 space-y-2 border-t border-gray-200">
                <li>
                  <Link
                    to="/profile"
                    className={`group flex items-center rounded-lg p-3 text-sm font-semibold transition-all duration-200 ease-in-out ${
                      location.pathname === '/profile'
                        ? 'bg-[#4c9b7a] text-white shadow-md'
                        : 'text-gray-700 hover:bg-[#de703f] hover:text-white hover:shadow-sm'
                    } ${isCollapsed ? 'justify-center' : 'gap-x-3'}`}
                    title={isCollapsed ? 'الإعدادات' : ''}
                  >
                    <Settings className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                    {!isCollapsed && (
                      <span className="transition-opacity duration-200">الإعدادات</span>
                    )}
                  </Link>
                </li>
                <li>
                  <button
                    onClick={handleLogout}
                    className={`group flex items-center rounded-lg p-3 text-sm font-semibold text-red-600 hover:bg-red-50 hover:text-red-700 w-full transition-all duration-200 ease-in-out cursor-pointer border border-transparent hover:border-red-200 ${
                      isCollapsed ? 'justify-center' : 'gap-x-3'
                    }`}
                    title={isCollapsed ? 'تسجيل الخروج' : ''}
                  >
                    <LogOut className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110" />
                    {!isCollapsed && (
                      <span className="transition-opacity duration-200">تسجيل الخروج</span>
                    )}
                  </button>
                </li>
              </div>
            </ul>
          </nav>

      
        </div>
      </div>

      <div className={`transition-all duration-300 ease-in-out ${
        isCollapsed ? 'lg:pr-20' : 'lg:pr-70'
      }`}>
        <div className="top-0 z-40 flex h-16 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden hover:text-[#de703f] transition-colors duration-200 cursor-pointer rounded-lg hover:bg-gray-100"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex items-center w-full justify-between gap-x-4">
            <div className="text-right">
              <h2 className="text-2xl font-bold text-gray-900 transition-colors duration-200">
                أهلاً بعودتك، {data?.commercialName ?? '---'}  👋
              </h2>
              <p className="text-sm text-gray-600 font-bold transition-colors duration-200">
                تتبع إحالاتك وأرباحك بسهولة
              </p>
            </div>

            <div className="hidden sm:flex items-center gap-x-2 text-gray-700 transition-colors duration-200 hover:text-[#4c9b7a]">
              <User className="w-4 h-4" />
              <span className="text-sm font-medium">{data?.commercialName ?? '---'}</span>
            </div>
          </div>
        </div>

        <main className="py-10 transition-all duration-200">
          <div className="">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default RepLayout;