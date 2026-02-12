import React, { useState, useEffect } from 'react';
import { Project, Transaction, Invoice, CompanySettings, Notification } from './types';
import { NAVIGATION } from './constants';
import Dashboard from './components/Dashboard';
import ProjectGrid from './components/ProjectGrid';
import TransactionGrid from './components/TransactionGrid';
import Analysis from './components/Analysis';
import InvoiceSection from './components/InvoiceSection';
import HRModule from './components/HRModule';
import { 
  X, 
  LogOut, 
  Eye, 
  EyeOff, 
  Bell, 
  ShieldCheck, 
  PanelLeftClose, 
  PanelLeftOpen,
  Mail,
  Lock,
  Building2,
  Sparkles,
  Settings
} from 'lucide-react';

const MASTER_ADMIN = {
  email: 'ahmedkangooni18@gmail.com',
  password: 'Ahmed2001@',
  name: 'أحمد الكنجوني'
};

const INITIAL_PROJECTS: Project[] = [
  { id: '1', name: 'مشروع صيانة عامة', code: 'PRJ-2026-001', contractValue: 2500, extraWorkValue: 0, client: 'أسامه أحمد عبدالله احمد النجار', status: 'active', taxSetting: 'inclusive' },
];

const INITIAL_SETTINGS: CompanySettings = {
  companyName: 'STRUCTON MAINTENANCE AND CONTRACTING',
  crNumber: '138307-3',
  vatNumber: '220018453900002',
  address: 'Office 107 | Building 58 | Road 3803 | Block 738, A\'ali - Kingdom of Bahrain',
  phone: '+973 1744 1700',
  email: 'structonbh@gmail.com',
  bankName: 'Bahrain Islamic Bank (BisB)',
  iban: 'BH24BIBB00100000621965'
};

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe] = useState(true); 
  const [loginError, setLoginError] = useState('');
  const [loggedInUser, setLoggedInUser] = useState<{name: string, email: string} | null>(null);

  const [allowedUsers, setAllowedUsers] = useState<any[]>([]);
  
  const [activeTab, setActiveTab] = useState('dashboard'); 
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [companySettings, setCompanySettings] = useState<CompanySettings>(INITIAL_SETTINGS);
  
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false); 

  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const savedProjects = localStorage.getItem('binaa_projects');
    const savedTransactions = localStorage.getItem('binaa_transactions');
    const savedInvoices = localStorage.getItem('binaa_invoices');
    const savedSettings = localStorage.getItem('binaa_settings');
    const savedAllowedUsers = localStorage.getItem('binaa_allowed_users');
    const authStatus = localStorage.getItem('binaa_auth_status');
    const savedUserData = localStorage.getItem('binaa_logged_user');
    const savedNotifs = localStorage.getItem('binaa_notifications');
    
    if (savedProjects) setProjects(JSON.parse(savedProjects));
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
    if (savedInvoices) setInvoices(JSON.parse(savedInvoices));
    if (savedSettings) setCompanySettings(JSON.parse(savedSettings));
    if (savedAllowedUsers) setAllowedUsers(JSON.parse(savedAllowedUsers));
    if (savedNotifs) setNotifications(JSON.parse(savedNotifs));
    
    if (authStatus === 'true' && savedUserData) {
      setIsLoggedIn(true);
      setLoggedInUser(JSON.parse(savedUserData));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('binaa_projects', JSON.stringify(projects));
    localStorage.setItem('binaa_transactions', JSON.stringify(transactions));
    localStorage.setItem('binaa_invoices', JSON.stringify(invoices));
    localStorage.setItem('binaa_settings', JSON.stringify(companySettings));
    localStorage.setItem('binaa_allowed_users', JSON.stringify(allowedUsers));
    localStorage.setItem('binaa_notifications', JSON.stringify(notifications));
  }, [projects, transactions, invoices, companySettings, allowedUsers, notifications]);

  const pushNotification = (title: string, message: string, type: 'success' | 'warning' | 'info') => {
    const newNotif: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      title,
      message,
      type,
      date: new Date(),
      isRead: false
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, 50)); 
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    let userData: {name: string, email: string} | null = null;
    
    if (loginEmail === '1' && loginPassword === '1') {
        userData = { name: 'المسؤول الرئيسي', email: '1' };
    }
    else if (loginEmail === MASTER_ADMIN.email && loginPassword === MASTER_ADMIN.password) {
      userData = { name: MASTER_ADMIN.name, email: MASTER_ADMIN.email };
    } 
    else {
      const foundUser = allowedUsers.find(u => u.email === loginEmail && u.password === loginPassword);
      if (foundUser) userData = { name: foundUser.name || 'موظف مصرح له', email: foundUser.email };
    }

    if (userData) {
      setIsLoggedIn(true);
      setLoggedInUser(userData);
      if (rememberMe) {
        localStorage.setItem('binaa_auth_status', 'true');
        localStorage.setItem('binaa_logged_user', JSON.stringify(userData));
      }
      pushNotification('دخول النظام', `تم تسجيل دخول المستخدم: ${userData.name}`, 'info');
      return;
    }
    setLoginError('بيانات الدخول غير صحيحة');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoggedInUser(null);
    localStorage.removeItem('binaa_auth_status');
    localStorage.removeItem('binaa_logged_user');
  };

  const addProject = (p: Project) => {
    setProjects(prev => [p, ...prev]);
    pushNotification('مشروع جديد', `تمت إضافة المشروع: ${p.name}`, 'success');
  };

  const updateProject = (updated: Project) => {
    setProjects(prev => prev.map(p => p.id === updated.id ? updated : p));
    pushNotification('تحديث مشروع', `تم تعديل بيانات المشروع: ${updated.name}`, 'info');
  };

  const deleteProject = (id: string) => {
    const p = projects.find(item => item.id === id);
    setProjects(prev => prev.filter(item => item.id !== id));
    pushNotification('حذف مشروع', `تم حذف المشروع: ${p?.name || id}`, 'warning');
  };

  const addTransaction = (t: Transaction) => {
    setTransactions(prev => [t, ...prev]);
    pushNotification('عملية مالية', 'تم تسجيل قيد مالي جديد', 'success');
  };

  const updateTransaction = (updated: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updated.id ? updated : t));
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
    pushNotification('حذف معاملة', 'تم حذف القيد المالي', 'warning');
  };

  const addInvoice = (inv: Invoice) => {
    setInvoices(prev => [inv, ...prev]);
    pushNotification('فاتورة جديدة', `تم إصدار الفاتورة رقم ${inv.invoiceNumber}`, 'success');
  };

  const updateInvoice = (updated: Invoice) => {
    setInvoices(prev => prev.map(inv => inv.id === updated.id ? updated : inv));
  };

  const deleteInvoice = (id: string) => {
    setInvoices(prev => prev.filter(inv => inv.id !== id));
    pushNotification('حذف فاتورة', 'تم حذف الفاتورة بنجاح', 'warning');
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col md:flex-row font-['Tajawal']" dir="rtl">
        <div className="hidden md:flex md:w-1/2 bg-slate-900 p-20 flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-full h-full opacity-20">
             <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-blue-600 rounded-full blur-[120px]"></div>
             <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-emerald-600 rounded-full blur-[120px]"></div>
          </div>
          <div className="relative z-10">
             <div className="flex items-center gap-4 mb-12">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-900 shadow-2xl shadow-blue-500/20">
                   <Building2 size={32} />
                </div>
                <h1 className="text-3xl font-black text-white tracking-tight">STRUCTON</h1>
             </div>
             <h2 className="text-5xl font-black text-white leading-tight mb-8">نظام إدارة المؤسسة الذكي - Binaa ERP</h2>
             <p className="text-slate-400 text-xl font-bold max-w-lg leading-relaxed">أتمتة العمليات المالية، الموارد البشرية، والتدقيق الآلي في منصة واحدة موحدة.</p>
          </div>
        </div>

        <div className="flex-1 p-10 md:p-24 flex flex-col justify-center bg-white">
          <div className="max-w-md mx-auto w-full">
            <div className="mb-12 text-right">
              <h3 className="text-3xl font-black text-slate-900 mb-2">مرحباً بك مجدداً</h3>
              <p className="text-slate-500 font-bold">الرجاء إدخال بيانات الاعتماد للوصول إلى لوحة التحكم</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6 text-right">
              {loginError && (
                <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 font-bold text-sm">
                  <X size={18} /> {loginError}
                </div>
              )}
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">البريد الإلكتروني</label>
                <div className="relative">
                  <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                    type="text" 
                    required 
                    placeholder="name@company.com"
                    className="w-full pr-12 pl-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-right"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">كلمة المرور</label>
                <div className="relative">
                  <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    required 
                    placeholder="••••••••"
                    className="w-full pr-12 pl-14 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-right"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
              <button 
                type="submit" 
                className="w-full py-5 bg-slate-900 text-white rounded-[1.5rem] font-black text-lg shadow-2xl hover:bg-black transition-all transform active:scale-95"
              >
                تسجيل الدخول
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] font-['Tajawal'] flex" dir="rtl">
      <aside className={`${isSidebarCollapsed ? 'w-24' : 'w-72'} bg-slate-900 text-white flex flex-col transition-all duration-300 relative z-50 overflow-hidden`}>
         <div className="p-8 flex items-center gap-4 mb-8">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-900 shrink-0">
               <Building2 size={24} />
            </div>
            {!isSidebarCollapsed && <span className="text-xl font-black tracking-tighter">STRUCTON</span>}
         </div>

         <nav className="flex-1 px-4 space-y-2">
            {NAVIGATION.map((item) => (
               <button 
                 key={item.id}
                 onClick={() => setActiveTab(item.id)}
                 className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-4 px-6'} py-4 rounded-2xl transition-all font-black text-sm ${
                   activeTab === item.id 
                   ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' 
                   : 'text-slate-400 hover:bg-white/5 hover:text-white'
                 }`}
               >
                 {item.icon}
                 {!isSidebarCollapsed && <span>{item.label}</span>}
               </button>
            ))}
         </nav>

         <div className="p-4 border-t border-white/5 space-y-2">
            <button 
               onClick={handleLogout}
               className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-4 px-6'} py-4 rounded-2xl text-rose-400 hover:bg-rose-500/10 transition-all font-black text-sm`}
            >
               <LogOut size={20} />
               {!isSidebarCollapsed && <span>تسجيل الخروج</span>}
            </button>
            <button 
               onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
               className="w-full flex items-center justify-center py-4 text-slate-500 hover:text-white transition-colors"
            >
               {isSidebarCollapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
            </button>
         </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
         <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-10 shrink-0">
            <h2 className="text-lg font-black text-slate-900">
               {NAVIGATION.find(n => n.id === activeTab)?.label || 'لوحة القيادة'}
            </h2>
            <div className="flex items-center gap-6">
               <button className="relative text-slate-400 hover:text-slate-900 transition-colors">
                  <Bell size={20} />
                  {notifications.some(n => !n.isRead) && (
                     <span className="absolute -top-1 -right-1 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
                  )}
               </button>
               <div className="h-8 w-px bg-slate-100"></div>
               <div className="flex items-center gap-3">
                  <div className="text-left">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">المستخدم الحالي</p>
                     <p className="text-xs font-black text-slate-900 leading-none">{loggedInUser?.name}</p>
                  </div>
                  <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                     <Settings size={20} />
                  </div>
               </div>
            </div>
         </header>

         <div className="flex-1 overflow-y-auto p-10 bg-[#f8fafc]">
            {activeTab === 'dashboard' && <Dashboard projects={projects} transactions={transactions} />}
            {activeTab === 'projects' && (
               <ProjectGrid 
                 projects={projects} 
                 transactions={transactions} 
                 invoices={invoices}
                 onAddProject={addProject}
                 onUpdateProject={updateProject}
                 onDeleteProject={deleteProject}
                 onAddTransaction={addTransaction}
                 onDeleteTransaction={deleteTransaction}
                 onUpdateTransaction={updateTransaction}
               />
            )}
            {activeTab === 'transactions' && (
               <TransactionGrid 
                 transactions={transactions} 
                 projects={projects} 
                 onAddTransaction={addTransaction} 
                 onDeleteTransaction={deleteTransaction} 
                 onUpdateTransaction={updateTransaction} 
               />
            )}
            {activeTab === 'invoices' && (
               <InvoiceSection 
                 projects={projects} 
                 transactions={transactions} 
                 invoices={invoices}
                 companySettings={companySettings}
                 onAddInvoice={addInvoice}
                 onDeleteInvoice={deleteInvoice}
                 onUpdateInvoice={updateInvoice}
                 onAddTransaction={addTransaction}
                 onDeleteTransaction={deleteTransaction}
                 onUpdateTransaction={updateTransaction}
               />
            )}
            {activeTab === 'analysis' && <Analysis projects={projects} transactions={transactions} invoices={invoices} />}
            {activeTab === 'hr' && <HRModule />}
         </div>
      </main>
    </div>
  );
};

export default App;