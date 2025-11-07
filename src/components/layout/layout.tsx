import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Home,
  Users,
  DollarSign,
  Settings,
  X,
  LogOut,
  User,
  ChevronRight,
  ChevronLeft,
  Menu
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
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Mobile sidebar */}
      <div
        className={`fixed inset-0 z-50 lg:hidden  ${sidebarOpen ? "block" : "hidden"}`}
      >
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 overflow-y-auto"
          onClick={() => setSidebarOpen(false)}
        />
        <div className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-white shadow-xl overflow-y-auto scroll-smooth">
          <div className="flex h-16 items-center justify-between px-4">
            <img
              className="h-12 w-auto"
              src="/tajer-logo.svg"
              alt="Tajer Logo"
            />
            <button
              onClick={() => setSidebarOpen(false)}
              className="text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex-1 space-y-1 px-2 py-4">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-150 ${
                    isActive
                      ? "bg-[hsl(var(--primary-10))] text-[hsl(var(--primary))]"
                      : "text-gray-600 hover:bg-[hsl(var(--secondary-10))] hover:text-[hsl(var(--secondary))]"
                  }`}
                >
                  <item.icon className="ml-3 h-6 w-6 flex-shrink-0" />
                  {item.name}
                </Link>
              );
            })}
            
            {/* Profile Link */}
            <Link
              to="/profile"
              onClick={() => setSidebarOpen(false)}
              className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-150 ${
                location.pathname === '/profile'
                  ? "bg-[hsl(var(--primary-10))] text-[hsl(var(--primary))]"
                  : "text-gray-600 hover:bg-[hsl(var(--secondary-10))] hover:text-[hsl(var(--secondary))]"
              }`}
            >
              <Settings className="ml-3 h-6 w-6 flex-shrink-0" />
              الإعدادات
            </Link>
            
            <button
              onClick={handleLogout}
              className="group flex items-center w-full px-2 py-2 text-sm font-medium rounded-md text-red-600 hover:bg-red-50 transition-colors duration-150 cursor-pointer"
            >
              <LogOut className="ml-3 h-6 w-6 flex-shrink-0" />
              تسجيل الخروج
            </button>
          </nav>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className={`hidden lg:fixed lg:inset-y-0 lg:right-0 lg:z-50 lg:flex lg:flex-col transition-all duration-300 ease-in-out ${
        isCollapsed ? 'w-20' : 'w-72'
      }`}>
        <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-4 py-4 shadow-lg">
          {/* Header with logo and toggle button */}
          <div className="flex h-16 shrink-0 items-center justify-between">
            <div className={`flex items-center gap-x-3 transition-all duration-300 ${
              isCollapsed ? 'w-full justify-center' : ''
            }`}>
              {!isCollapsed && (
                <img
                  className="h-12 w-auto transition-all duration-300"
                  src="/tajer-logo.svg"
                  alt="Tajer Logo"
                />
              )}
             
              {!isCollapsed && (
                <button
                  onClick={() => setIsCollapsed(!isCollapsed)}
                  className="flex items-center justify-center p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200 cursor-pointer"
                  title="طي القائمة"
                >
                  <ChevronRight className="h-5 w-5 transition-transform duration-300" />
                </button>
              )}
            </div>
            
            {isCollapsed && (
              <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="flex items-center justify-center p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-all duration-200 cursor-pointer"
                title="فتح القائمة"
              >
                <ChevronLeft className="h-5 w-5 transition-transform duration-300" />
              </button>
            )}
          </div>

          <nav className="flex flex-1 flex-col">
            <ul className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul className="-mx-2 space-y-1">
                  {navigation.map((item) => {
                    const isActive = location.pathname === item.href;
                    return (
                      <li key={item.name}>
                        <Link
                          to={item.href}
                          className={`group flex items-center rounded-md p-2 text-sm leading-6 font-semibold transition-colors duration-150 ${
                            isActive
                              ? "bg-[hsl(var(--primary-10))] text-[hsl(var(--primary))]"
                              : "text-gray-700 hover:bg-[hsl(var(--secondary-10))] hover:text-[hsl(var(--secondary))]"
                          } ${isCollapsed ? 'justify-center' : 'gap-x-3'}`}
                          title={isCollapsed ? item.name : ''}
                        >
                          <item.icon className="h-6 w-6 shrink-0" />
                          {!isCollapsed && (
                            <span className="transition-opacity duration-200">
                              {item.name}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                  
                  {/* Profile Link */}
                  <li>
                    <Link
                      to="/profile"
                      className={`group flex items-center rounded-md p-2 text-sm leading-6 font-semibold transition-colors duration-150 ${
                        location.pathname === '/profile'
                          ? "bg-[hsl(var(--primary-10))] text-[hsl(var(--primary))]"
                          : "text-gray-700 hover:bg-[hsl(var(--secondary-10))] hover:text-[hsl(var(--secondary))]"
                      } ${isCollapsed ? 'justify-center' : 'gap-x-3'}`}
                      title={isCollapsed ? 'الإعدادات' : ''}
                    >
                      <Settings className="h-6 w-6 shrink-0" />
                      {!isCollapsed && (
                        <span className="transition-opacity duration-200">الإعدادات</span>
                      )}
                    </Link>
                  </li>
                  
                  <li>
                    <button
                      onClick={handleLogout}
                      className={`group flex items-center rounded-md p-2 text-sm leading-6 font-semibold text-red-600 hover:bg-red-50 w-full transition-colors duration-150 cursor-pointer ${
                        isCollapsed ? 'justify-center' : 'gap-x-3'
                      }`}
                      title={isCollapsed ? 'تسجيل الخروج' : ''}
                    >
                      <LogOut className="h-6 w-6 shrink-0" />
                      {!isCollapsed && (
                        <span className="transition-opacity duration-200">تسجيل الخروج</span>
                      )}
                    </button>
                  </li>
                </ul>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className={`transition-all duration-300 ease-in-out ${
        isCollapsed ? 'lg:pr-20' : 'lg:pr-72'
      }`}>
        {/* Top bar */}
        <div className="sticky bg-red-500 top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
          <button
            type="button"
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden hover:text-gray-500 cursor-pointer"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>
          
          <div className="flex flex-1  w-full  items-center justify-between gap-x-4">
            <div className="text-right">
              <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                أهلاً بعودتك، {data?.commercialName ?? '---'} 👋
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 font-medium">
                تتبع إحالاتك وأرباحك بسهولة
              </p>
            </div>

            <div className="hidden sm:flex items-center gap-x-2 text-gray-700 hover:text-[hsl(var(--primary))] transition-colors duration-150">
              <User className="w-4 h-4" />
              <span className="text-sm font-medium">{data?.commercialName ?? '---'}</span>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-10">
          <div className="px-4 sm:px-6 lg:px-8">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default RepLayout;