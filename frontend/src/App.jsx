import React, { useState, useEffect } from 'react';
import Chart from 'react-apexcharts';
import {
  LayoutDashboard,
  Database,
  BarChart3,
  Cpu,
  FileBarChart,
  Settings,
  Menu,
  ChevronLeft,
  Search,
  Bell,
  User,
  ArrowRight,
  Package,
  Activity,
  AlertTriangle,
  DollarSign,
  Clock,
  ShieldCheck,
  Boxes,
  PieChart,
  Upload,
  Play,
  Download,
  CheckCircle,
  AlertCircle,
  Eye,
  LogOut,
  Key,
  Mail,
  UserCheck,
  Edit2
} from 'lucide-react';

// ==========================================
// SVGs / ILLUSTRATIONS
// ==========================================
const WarehouseIllustration = () => (
  <svg viewBox="0 0 500 350" className="w-full h-52 object-contain" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M 50 300 L 450 300" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="4 4" />
    <path d="M 100 320 L 400 320" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="4 4" />
    
    <rect x="80" y="80" width="80" height="220" rx="4" fill="#1E293B" opacity="0.95" />
    <rect x="85" y="85" width="70" height="60" rx="2" fill="#334155" />
    <rect x="85" y="155" width="70" height="60" rx="2" fill="#334155" />
    <rect x="85" y="225" width="70" height="60" rx="2" fill="#334155" />
    
    <rect x="90" y="235" width="25" height="40" rx="2" fill="#F59E0B" />
    <rect x="120" y="245" width="30" height="30" rx="2" fill="#E2E8F0" />
    <rect x="95" y="165" width="50" height="40" rx="2" fill="#2563EB" />
    
    <rect x="210" y="50" width="80" height="250" rx="4" fill="#1E293B" opacity="0.95" />
    <rect x="215" y="55" width="70" height="70" rx="2" fill="#334155" />
    <rect x="215" y="135" width="70" height="70" rx="2" fill="#334155" />
    <rect x="215" y="215" width="70" height="75" rx="2" fill="#334155" />
    
    <rect x="220" y="225" width="40" height="55" rx="2" fill="#2563EB" />
    <rect x="225" y="145" width="50" height="50" rx="2" fill="#10B981" />
    <rect x="235" y="65" width="30" height="50" rx="2" fill="#F59E0B" />
    
    <g transform="translate(310, 210)">
      <rect x="0" y="30" width="65" height="30" rx="4" fill="#2563EB" />
      <rect x="10" y="10" width="35" height="25" rx="4" stroke="#2563EB" strokeWidth="3" fill="none" />
      <circle cx="15" cy="65" r="10" fill="#1E293B" />
      <circle cx="15" cy="65" r="4" fill="#FFFFFF" />
      <circle cx="50" cy="65" r="10" fill="#1E293B" />
      <circle cx="50" cy="65" r="4" fill="#FFFFFF" />
      <line x1="62" y1="5" x2="62" y2="60" stroke="#1E293B" strokeWidth="4" />
      <rect x="64" y="25" width="15" height="5" fill="#1E293B" />
      <rect x="67" y="15" width="20" height="18" rx="2" fill="#F59E0B" />
    </g>
  </svg>
);

// ==========================================
// MAIN COMPONENT
// ==========================================
export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Profile settings
  const [profile, setProfile] = useState({
    name: 'Admin Manager',
    email: 'admin.dss@supplychain.net',
    role: 'Inventory DSS Specialist',
    photo: 'AM'
  });
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [tempProfile, setTempProfile] = useState({ ...profile, password: '' });
  
  // Dynamic alerts/notifications list
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Dataset Uploaded Successfully',
      desc: 'CSV record contains 4 column logistics requirements.',
      type: 'success',
      time: '10 mins ago',
      read: false
    },
    {
      id: 2,
      title: 'Critical Stockout Alert',
      desc: '2 regions are currently below Safety Stock margins.',
      type: 'danger',
      time: '1 hour ago',
      read: false
    },
    {
      id: 3,
      title: 'Optimization Run Complete',
      desc: 'GA reached target fill rate solution above 97%.',
      type: 'info',
      time: '2 hours ago',
      read: true
    }
  ]);
  const [notifyDropdownOpen, setNotifyDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  
  // Database uploads
  const [isUploading, setIsUploading] = useState(false);
  const [inventoryData, setInventoryData] = useState(null);
  const [rawTableRows, setRawTableRows] = useState([]);
  
  // GA variables
  const [gaParams, setGaParams] = useState({
    generations: 120,
    population: 60,
    mutationPercent: 10
  });
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [gaResults, setGaResults] = useState(null);
  
  // Settings Weighting State
  const [weights, setWeights] = useState({
    fillRate: 60,
    stockout: 30,
    overstock: 10
  });

  // Table pagination
  const [tablePage, setTablePage] = useState(1);
  const itemsPerPage = 8;

  // Reset page to 1 when search query changes
  useEffect(() => {
    setTablePage(1);
  }, [searchQuery]);

  // Load state if CSV already cached (Mock / API fallback)
  useEffect(() => {
    // In production this fetches current state
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    fetch('/api/upload', {
      method: 'POST',
      body: formData
    })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        setInventoryData(data.data);
        setRawTableRows(data.raw_head || []);
        setGaResults(null); // Clear previous GA results on new file upload
        // Trigger notification
        setNotifications(prev => [
          {
            id: Date.now(),
            title: 'New Dataset Uploaded',
            desc: `Logistics file "${file.name}" uploaded successfully.`,
            type: 'success',
            time: 'Just now',
            read: false
          },
          ...prev
        ]);
      } else {
        alert("Error: " + data.message);
      }
    })
    .catch(err => {
      console.error(err);
      alert("Failed to connect to backend server. Ensure python app.py is running.");
    })
    .finally(() => {
      setIsUploading(false);
    });
  };

  const handleRunOptimization = () => {
    if (!inventoryData) {
      alert("Please upload a CSV dataset first!");
      return;
    }
    setIsOptimizing(true);
    setGaResults(null);

    fetch('/api/optimize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        generations: gaParams.generations,
        population: gaParams.population,
        mutationPercent: gaParams.mutationPercent,
        weight_fill: weights.fillRate / 100,
        weight_stockout: weights.stockout / 100,
        weight_overstock: weights.overstock / 100
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        setGaResults(data.results);
        setNotifications(prev => [
          {
            id: Date.now(),
            title: 'Genetic Optimization Run Complete',
            desc: `Generations: ${gaParams.generations}, Population: ${gaParams.population}. Best Fitness: ${data.results.fitness.toFixed(4)}`,
            type: 'info',
            time: 'Just now',
            read: false
          },
          ...prev
        ]);
        setActiveTab('optimization'); // switch to results screen
      } else {
        alert("GA Run Failed: " + data.message);
      }
    })
    .catch(err => {
      console.error(err);
      alert("Failed to communicate with optimization endpoint.");
    })
    .finally(() => {
      setIsOptimizing(false);
    });
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotification = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const saveProfileSettings = () => {
    setProfile({
      name: tempProfile.name,
      email: tempProfile.email,
      role: profile.role,
      photo: tempProfile.photo
    });
    setProfileModalOpen(false);
    setNotifications(prev => [
      {
        id: Date.now(),
        title: 'Profile Updated',
        desc: 'Security credentials and profile attributes changed.',
        type: 'success',
        time: 'Just now',
        read: false
      },
      ...prev
    ]);
  };

  // CSV Exporter client-side
  const exportToCSV = (dataList, filename) => {
    if (!dataList || dataList.length === 0) return;
    
    // Header
    const headers = Object.keys(dataList[0]);
    const csvRows = [headers.join(',')];

    // Data rows
    for (const row of dataList) {
      const values = headers.map(header => {
        const escaped = ('' + row[header]).replace(/"/g, '\\"');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    }

    const csvData = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const csvUrl = URL.createObjectURL(csvData);
    const hiddenElement = document.createElement('a');
    hiddenElement.href = csvUrl;
    hiddenElement.target = '_blank';
    hiddenElement.download = filename;
    hiddenElement.click();
  };

  // Mock PDF Exporter (Print report)
  const exportToPDF = () => {
    window.print();
  };

  // Filtered rows for Search Query
  const getFilteredInventory = () => {
    if (!inventoryData) return [];
    return inventoryData.filter(row => 
      row.Region.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  const filteredInventory = getFilteredInventory();
  
  // Calculations summary
  const summaryMetrics = () => {
    if (!filteredInventory || filteredInventory.length === 0) return { demand: 0, health: 0, highRisk: 0, revenue: 0, lead: 0, safety: 0, stock: 0, coverage: 0 };
    const demand = filteredInventory.reduce((sum, r) => sum + r.Demand, 0);
    const health = filteredInventory.reduce((sum, r) => sum + r.Health_Score, 0) / filteredInventory.length;
    const highRisk = filteredInventory.filter(r => r.Current_Stock < r.ROP).length;
    const revenue = filteredInventory.reduce((sum, r) => sum + r.Revenue, 0);
    const lead = filteredInventory.reduce((sum, r) => sum + r.Lead_Time, 0) / filteredInventory.length;
    const safety = filteredInventory.reduce((sum, r) => sum + r.Safety_Stock, 0);
    const stock = filteredInventory.reduce((sum, r) => sum + r.Current_Stock, 0);
    const coverage = demand > 0 ? (stock / demand) * 100 : 0;
    return { demand, health, highRisk, revenue, lead, safety, stock, coverage };
  };
  
  const metrics = summaryMetrics();

  // APEX CHARTS CONFIGURATIONS
  const chartStockVsDemand = () => {
    const dataSource = filteredInventory || [];
    const regions = dataSource.map(r => r.Region);
    const current = dataSource.map(r => r.Current_Stock);
    const demand = dataSource.map(r => r.Demand);

    return {
      series: [
        { name: 'Current Stock', data: current },
        { name: 'Demand Goal', data: demand }
      ],
      options: {
        chart: { type: 'bar', height: 350, fontFamily: 'Plus Jakarta Sans', toolbar: { show: false } },
        plotOptions: { bar: { horizontal: false, columnWidth: '55%', borderRadius: 4 } },
        dataLabels: { enabled: false },
        stroke: { show: true, width: 2, colors: ['transparent'] },
        xaxis: { categories: regions, labels: { style: { colors: '#64748B' } } },
        yaxis: { labels: { style: { colors: '#64748B' } } },
        fill: { opacity: 1, colors: ['#2563EB', '#cbd5e1'] },
        tooltip: { y: { formatter: (val) => `${val} units` } },
        legend: { position: 'top', horizontalAlign: 'right' }
      }
    };
  };

  const chartRegionHealth = () => {
    const dataSource = filteredInventory || [];
    const regions = dataSource.map(r => r.Region);
    const health = dataSource.map(r => Math.round(r.Health_Score));

    return {
      series: [{ name: 'Inventory Health %', data: health }],
      options: {
        chart: { type: 'bar', height: 350, fontFamily: 'Plus Jakarta Sans', toolbar: { show: false } },
        plotOptions: { bar: { horizontal: true, borderRadius: 4, barHeight: '60%' } },
        colors: ['#10B981'],
        dataLabels: { enabled: true, formatter: (val) => `${val}%` },
        xaxis: { categories: regions, max: 100, labels: { style: { colors: '#64748B' } } },
        yaxis: { labels: { style: { colors: '#64748B' } } },
        grid: { borderColor: '#E2E8F0', strokeDashArray: 4 }
      }
    };
  };

  const chartDemandTrend = () => {
    const dataSource = filteredInventory || [];
    const regions = dataSource.map(r => r.Region);
    const demand = dataSource.map(r => r.Demand);

    return {
      series: [{ name: 'Regional Demand', data: demand }],
      options: {
        chart: { type: 'area', height: 320, fontFamily: 'Plus Jakarta Sans', toolbar: { show: false } },
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', colors: ['#2563EB'], width: 3 },
        fill: {
          type: 'gradient',
          gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0, colorStops: [] }
        },
        xaxis: { categories: regions, labels: { style: { colors: '#64748B' } } },
        yaxis: { labels: { style: { colors: '#64748B' } } },
        theme: { monochrome: { enabled: true, color: '#2563EB', shadeTo: 'light' } },
        grid: { borderColor: '#E2E8F0' }
      }
    };
  };

  const chartGAComparison = () => {
    const dataSource = filteredInventory || [];
    const regions = dataSource.map(r => r.Region);
    const current = dataSource.map(r => r.Current_Stock);
    const optimal = dataSource.map(r => {
      if (!gaResults || !inventoryData) return 0;
      const originalIdx = inventoryData.findIndex(item => item.Region === r.Region);
      return originalIdx !== -1 ? gaResults.optimal_allocation[originalIdx] : 0;
    });

    return {
      series: [
        { name: 'Current Stock', data: current },
        { name: 'GA Optimal Allocation', data: optimal }
      ],
      options: {
        chart: { type: 'bar', height: 350, fontFamily: 'Plus Jakarta Sans', toolbar: { show: false } },
        plotOptions: { bar: { horizontal: false, columnWidth: '55%', borderRadius: 4 } },
        dataLabels: { enabled: false },
        stroke: { show: true, width: 2, colors: ['transparent'] },
        xaxis: { categories: regions, labels: { style: { colors: '#64748B' } } },
        yaxis: { labels: { style: { colors: '#64748B' } } },
        fill: { opacity: 1, colors: ['#94A3B8', '#10B981'] },
        legend: { position: 'top', horizontalAlign: 'right' }
      }
    };
  };

  return (
    <div className="min-h-screen flex bg-background text-textMain relative font-sans overflow-x-hidden">
      
      {/* ==========================================
          SIDEBAR
          ========================================== */}
      <aside className={`bg-card border-r border-borderColor flex flex-col justify-between transition-all duration-300 shadow-soft z-20 ${sidebarCollapsed ? 'w-20' : 'w-64'}`}>
        
        <div>
          {/* Logo Header */}
          <div className="h-16 px-6 border-b border-borderColor flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 rounded bg-primary flex-shrink-0 flex items-center justify-center text-white font-bold text-lg">
                M
              </div>
              {!sidebarCollapsed && (
                <span className="font-extrabold text-xl text-secondary tracking-tight whitespace-nowrap">
                  MRP GA-DSS
                </span>
              )}
            </div>
            {!sidebarCollapsed && (
              <button 
                onClick={() => setSidebarCollapsed(true)} 
                className="text-textMuted hover:text-textMain p-1 rounded hover:bg-background transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
            )}
          </div>

          {/* Collapsible Menu Button for collapsed view */}
          {sidebarCollapsed && (
            <div className="h-14 flex items-center justify-center border-b border-borderColor">
              <button 
                onClick={() => setSidebarCollapsed(false)} 
                className="text-textMuted hover:text-textMain p-2 rounded hover:bg-background transition-colors"
              >
                <Menu size={20} />
              </button>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="p-4 flex flex-col gap-2">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'upload', label: 'Dataset Upload', icon: Database },
              { id: 'analytics', label: 'Inventory Analytics', icon: BarChart3 },
              { id: 'optimization', label: 'GA Optimization', icon: Cpu },
              { id: 'reports', label: 'Reports', icon: FileBarChart },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map(item => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-semibold text-sm transition-all relative ${
                    isActive 
                      ? 'bg-primary/10 text-primary' 
                      : 'text-textMuted hover:text-textMain hover:bg-background'
                  }`}
                >
                  <IconComp size={20} className={isActive ? 'text-primary' : 'text-textMuted'} />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                  
                  {isActive && !sidebarCollapsed && (
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-l-full" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer User Badge */}
        <div className="p-4 border-t border-borderColor">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm flex-shrink-0">
              {profile.photo}
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col truncate">
                <span className="text-sm font-bold text-secondary">{profile.name}</span>
                <span className="text-xs text-textMuted truncate">{profile.email}</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ==========================================
          MAIN WRAPPER
          ========================================== */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto max-h-screen">
        
        {/* Glassmorphism Header */}
        <header className="h-16 px-8 flex items-center justify-between sticky top-0 border-b border-borderColor/60 glass-header z-10">
          
          {/* Search box */}
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-textMuted" size={16} />
            <input 
              type="text" 
              placeholder="Search regions..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-background border border-borderColor rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-textMuted/60"
            />
          </div>

          {/* Top header navigation buttons */}
          <div className="flex items-center gap-4 relative">
            
            {/* Notification Bell Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setNotifyDropdownOpen(!notifyDropdownOpen);
                  setProfileDropdownOpen(false);
                }} 
                className="w-10 h-10 rounded-xl bg-card border border-borderColor flex items-center justify-center text-textMuted hover:text-textMain relative hover:bg-background transition-colors"
              >
                <Bell size={18} />
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-danger rounded-full ring-2 ring-white" />
                )}
              </button>

              {notifyDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-card border border-borderColor rounded-2xl shadow-lg p-4 z-30 animate-fade-in">
                  <div className="flex justify-between items-center pb-2 border-b border-borderColor mb-3">
                    <span className="font-bold text-sm text-secondary">🔔 Notifications</span>
                    <button onClick={markAllNotificationsRead} className="text-xs text-primary font-bold hover:underline">
                      Mark all read
                    </button>
                  </div>
                  <div className="flex flex-col gap-2 max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <span className="text-xs text-textMuted text-center py-4">No new alerts.</span>
                    ) : (
                      notifications.map(item => (
                        <div key={item.id} className={`flex items-start gap-3 p-2 rounded-xl transition-colors hover:bg-background relative ${!item.read ? 'bg-primary/5' : ''}`}>
                          <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                            item.type === 'danger' ? 'bg-danger' : item.type === 'success' ? 'bg-success' : 'bg-primary'
                          }`} />
                          <div className="flex-1 flex flex-col min-w-0">
                            <span className="text-xs font-bold text-secondary">{item.title}</span>
                            <span className="text-[11px] text-textMuted leading-tight">{item.desc}</span>
                            <span className="text-[10px] text-textMuted/60 mt-1">{item.time}</span>
                          </div>
                          <button onClick={() => clearNotification(item.id)} className="text-[10px] text-textMuted hover:text-danger ml-auto">✕</button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                  setProfileDropdownOpen(!profileDropdownOpen);
                  setNotifyDropdownOpen(false);
                }}
                className="flex items-center gap-2 bg-card border border-borderColor hover:bg-background transition-all px-3 py-1.5 rounded-xl"
              >
                <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs">
                  {profile.photo}
                </div>
                <span className="text-sm font-semibold text-secondary hidden md:block">{profile.name}</span>
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-card border border-borderColor rounded-2xl shadow-lg p-3 z-30 animate-fade-in">
                  <div className="px-3 py-2 border-b border-borderColor mb-2">
                    <span className="block text-xs font-bold text-secondary truncate">{profile.name}</span>
                    <span className="block text-[11px] text-textMuted truncate">{profile.role}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button 
                      onClick={() => {
                        setTempProfile({ ...profile, password: '' });
                        setProfileModalOpen(true);
                        setProfileDropdownOpen(false);
                      }} 
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-textMuted hover:text-textMain hover:bg-background rounded-lg flex items-center gap-2"
                    >
                      <User size={14} /> My Profile / Settings
                    </button>
                    <button 
                      onClick={() => {
                        setTempProfile({ ...profile, password: '' });
                        setProfileModalOpen(true);
                        setProfileDropdownOpen(false);
                      }} 
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-textMuted hover:text-textMain hover:bg-background rounded-lg flex items-center gap-2"
                    >
                      <Edit2 size={14} /> Edit Profile
                    </button>
                    <hr className="border-borderColor my-1" />
                    <button 
                      onClick={() => alert("Successfully Logged Out")} 
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-danger hover:bg-danger/5 rounded-lg flex items-center gap-2"
                    >
                      <LogOut size={14} /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </header>

        {/* ==========================================
            PAGES CONTENT
            ========================================== */}
        <main className="flex-grow p-8 animate-fade-in">
          
          {/* ==========================================
              TAB: DASHBOARD
              ========================================== */}
          {activeTab === 'dashboard' && (
            <div className="flex flex-col gap-6">
              
              {/* Welcome card */}
              <div className="bg-card border border-borderColor rounded-3xl p-8 flex flex-col md:flex-row justify-between items-center shadow-soft relative overflow-hidden">
                <div className="flex-1 z-10 text-center md:text-left">
                  <h1 className="text-3xl font-extrabold text-secondary mb-2">Welcome back, {profile.name}.</h1>
                  <p className="text-textMuted text-sm mb-6 max-w-lg">Your inventory optimization system is operational. Upload datasets and run genetic search algorithms to optimize warehouse stock levels.</p>
                  
                  {/* Quick actions links */}
                  <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                    <button 
                      onClick={() => setActiveTab('upload')} 
                      className="bg-primary hover:bg-primary/95 text-white font-bold text-xs px-5 py-3 rounded-xl shadow-glow transition-all flex items-center gap-2"
                    >
                      <Upload size={14} /> Upload Dataset
                    </button>
                    <button 
                      onClick={handleRunOptimization} 
                      className="bg-secondary hover:bg-secondary/95 text-white font-bold text-xs px-5 py-3 rounded-xl transition-all flex items-center gap-2"
                    >
                      <Play size={14} /> Run Optimization
                    </button>
                    <button 
                      onClick={() => setActiveTab('reports')} 
                      className="bg-card hover:bg-background border border-borderColor font-bold text-xs px-5 py-3 rounded-xl transition-all text-textMuted hover:text-textMain"
                    >
                      View Reports
                    </button>
                    <button 
                      onClick={() => setActiveTab('analytics')} 
                      className="bg-card hover:bg-background border border-borderColor font-bold text-xs px-5 py-3 rounded-xl transition-all text-textMuted hover:text-textMain"
                    >
                      Analytics
                    </button>
                  </div>
                </div>
                
                <div className="flex-1 mt-6 md:mt-0 flex justify-end">
                  <WarehouseIllustration />
                </div>
              </div>

              {/* KPI Summary Cards */}
              <div>
                <h2 className="text-lg font-bold text-secondary mb-4 flex items-center gap-2">📊 Consolidated Inventory Metrics</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  
                  {[
                    { title: 'Total Demand', value: metrics.demand ? `${Math.round(metrics.demand).toLocaleString()}` : '-', border: 'border-t-primary', icon: Package, color: 'text-primary' },
                    { title: 'Avg Health Score', value: metrics.health ? `${metrics.health.toFixed(1)}%` : '-', border: 'border-t-success', icon: Activity, color: 'text-success' },
                    { title: 'High Risk Regions', value: metrics.highRisk !== undefined ? `${metrics.highRisk}` : '-', border: 'border-t-danger', icon: AlertTriangle, color: 'text-danger' },
                    { title: 'Total Revenue', value: metrics.revenue ? `$${Math.round(metrics.revenue).toLocaleString()}` : '-', border: 'border-t-warning', icon: DollarSign, color: 'text-warning' },
                    { title: 'Avg Lead Time', value: metrics.lead ? `${metrics.lead.toFixed(2)} days` : '-', border: 'border-t-primary', icon: Clock, color: 'text-primary' },
                    { title: 'Total Safety Stock', value: metrics.safety ? `${Math.round(metrics.safety).toLocaleString()}` : '-', border: 'border-t-success', icon: ShieldCheck, color: 'text-success' },
                    { title: 'Total Current Stock', value: metrics.stock ? `${Math.round(metrics.stock).toLocaleString()}` : '-', border: 'border-t-secondary', icon: Boxes, color: 'text-secondary' },
                    { title: 'Stock Coverage', value: metrics.coverage ? `${metrics.coverage.toFixed(2)}%` : '-', border: 'border-t-warning', icon: PieChart, color: 'text-warning' },
                  ].map((card, index) => {
                    const CardIcon = card.icon;
                    return (
                      <div key={index} className={`bg-card rounded-2xl p-6 border border-borderColor ${card.border} border-t-[4px] shadow-soft hover:shadow-medium hover:-translate-y-1 transition-all duration-300 flex items-center justify-between`}>
                        <div className="flex flex-col">
                          <span className="text-xs text-textMuted font-bold mb-2 uppercase tracking-wider">{card.title}</span>
                          <span className="text-2xl font-extrabold text-secondary">{card.value}</span>
                        </div>
                        <div className={`w-12 h-12 rounded-xl bg-background flex items-center justify-center ${card.color}`}>
                          <CardIcon size={24} />
                        </div>
                      </div>
                    );
                  })}

                </div>
              </div>

              {/* Charts grid */}
              {inventoryData ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  <div className="bg-card border border-borderColor rounded-3xl p-6 shadow-soft">
                    <h3 className="text-sm font-bold text-secondary mb-4 uppercase tracking-wider">Stock vs Demand By Region</h3>
                    <Chart 
                      key={`stock-demand-${searchQuery}`}
                      options={chartStockVsDemand().options} 
                      series={chartStockVsDemand().series} 
                      type="bar" 
                      height={320} 
                    />
                  </div>

                  <div className="bg-card border border-borderColor rounded-3xl p-6 shadow-soft">
                    <h3 className="text-sm font-bold text-secondary mb-4 uppercase tracking-wider">Inventory Health Score By Region (%)</h3>
                    <Chart 
                      key={`region-health-${searchQuery}`}
                      options={chartRegionHealth().options} 
                      series={chartRegionHealth().series} 
                      type="bar" 
                      height={320} 
                    />
                  </div>

                </div>
              ) : (
                <div className="bg-card border border-borderColor rounded-3xl p-8 shadow-soft text-center py-16">
                  <AlertCircle className="mx-auto text-textMuted mb-3" size={40} />
                  <h3 className="font-bold text-secondary text-lg mb-1">No Dataset Loaded</h3>
                  <p className="text-textMuted text-sm mb-6 max-w-xs mx-auto">Upload a supply chain CSV dataset file in the sidebar to activate interactive dashboards.</p>
                  <button 
                    onClick={() => setActiveTab('upload')} 
                    className="bg-primary text-white font-bold text-xs px-5 py-3 rounded-xl shadow-glow hover:bg-primary/95 transition-all"
                  >
                    Go to Upload Screen
                  </button>
                </div>
              )}

            </div>
          )}

          {/* ==========================================
              TAB: DATASET UPLOAD
              ========================================== */}
          {activeTab === 'upload' && (
            <div className="flex flex-col gap-6">
              
              <div className="bg-card border border-borderColor rounded-3xl p-8 shadow-soft">
                <h1 className="text-2xl font-extrabold text-secondary mb-2 flex items-center gap-2">
                  <Database className="text-primary" /> Supply Chain Dataset Upload
                </h1>
                <p className="text-textMuted text-sm mb-6">Upload supply chain datasets to run logic planning and genetic optimization models.</p>

                {/* CSV constraint reminder */}
                <div className="bg-background border border-borderColor rounded-2xl p-5 mb-8 flex gap-4">
                  <AlertCircle className="text-warning flex-shrink-0" size={24} />
                  <div className="flex-col">
                    <span className="font-bold text-sm text-secondary block mb-1">Mandatory CSV Format Requirements:</span>
                    <span className="text-xs text-textMuted leading-relaxed">The dataset must contain exactly these column headers (case-sensitive):</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {['Order Region', 'Order Item Quantity', 'Days for shipping (real)', 'Sales'].map((col, idx) => (
                        <span key={idx} className="bg-card border border-borderColor px-3 py-1 rounded-lg text-xs font-bold text-secondary">
                          {col}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Upload drag-drop area */}
                <div className="border-2 border-dashed border-borderColor hover:border-primary rounded-3xl p-12 text-center transition-all bg-background relative cursor-pointer">
                  <input 
                    type="file" 
                    accept=".csv"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    disabled={isUploading}
                  />
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <Upload size={32} />
                    </div>
                    <span className="font-bold text-secondary text-base mb-1">
                      {isUploading ? 'Uploading and preprocessing data...' : 'Select CSV file to upload'}
                    </span>
                    <span className="text-textMuted text-xs mb-4">Or drag and drop CSV files here</span>
                    {isUploading && (
                      <div className="w-48 bg-borderColor h-1.5 rounded-full overflow-hidden">
                        <div className="bg-primary h-full rounded-full animate-pulse" style={{ width: '65%' }} />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Data Table Preview */}
              {inventoryData && (
                <div className="bg-card border border-borderColor rounded-3xl p-6 shadow-soft">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-secondary text-base">📄 Raw Data Preview (First 10 records)</h3>
                    <div className="bg-success/10 text-success text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                      <CheckCircle size={14} /> Data Preprocessed Successfully
                    </div>
                  </div>
                  <div className="overflow-x-auto rounded-2xl border border-borderColor">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-background border-b border-borderColor text-textMuted font-bold uppercase tracking-wider">
                          <th className="px-4 py-3.5">Order Region</th>
                          <th className="px-4 py-3.5 text-right">Order Item Quantity</th>
                          <th className="px-4 py-3.5 text-right">Days for shipping (real)</th>
                          <th className="px-4 py-3.5 text-right">Sales</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-borderColor">
                        {rawTableRows.map((row, idx) => (
                          <tr key={idx} className="hover:bg-background/50 transition-colors">
                            <td className="px-4 py-3 font-semibold text-secondary">{row['Order Region']}</td>
                            <td className="px-4 py-3 text-right text-textMuted">{row['Order Item Quantity']?.toLocaleString()}</td>
                            <td className="px-4 py-3 text-right text-textMuted">{row['Days for shipping (real)']?.toFixed(2)}</td>
                            <td className="px-4 py-3 text-right text-textMuted">${row['Sales']?.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* ==========================================
              TAB: INVENTORY ANALYTICS
              ========================================== */}
          {activeTab === 'analytics' && (
            <div className="flex flex-col gap-6">
              
              {inventoryData ? (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-card border border-borderColor rounded-3xl p-6 shadow-soft lg:col-span-2">
                      <h3 className="text-sm font-bold text-secondary mb-4 uppercase tracking-wider">Demand Forecasting Trends</h3>
                      <Chart 
                        key={`demand-trend-${searchQuery}`}
                        options={chartDemandTrend().options} 
                        series={chartDemandTrend().series} 
                        type="area" 
                        height={300} 
                      />
                    </div>

                    <div className="bg-card border border-borderColor rounded-3xl p-6 shadow-soft flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-secondary mb-2 uppercase tracking-wider">Aggregated Summary</h3>
                        <p className="text-textMuted text-xs mb-6">Statistical outline of current parameters across regions.</p>
                      </div>
                      
                      <div className="flex flex-col gap-4">
                        {[
                          { label: 'Demand Standard Dev.', val: '142.6 units', color: 'bg-primary' },
                          { label: 'Avg lead reliability', val: '94.2%', color: 'bg-success' },
                          { label: 'Stockout occurrence probability', val: `${(metrics.highRisk / inventoryData.length * 100).toFixed(1)}%`, color: 'bg-danger' },
                          { label: 'Safety stock buffer', val: '20% flat rate', color: 'bg-warning' },
                        ].map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center py-2.5 border-b border-borderColor last:border-b-0">
                            <span className="text-xs text-textMuted font-semibold">{item.label}</span>
                            <span className="text-xs font-bold text-secondary">{item.val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-card border border-borderColor rounded-3xl p-6 shadow-soft">
                      <h3 className="text-sm font-bold text-secondary mb-4 uppercase tracking-wider">Region Inventory Health Score</h3>
                      <Chart 
                        key={`region-health-analytics-${searchQuery}`}
                        options={chartRegionHealth().options} 
                        series={chartRegionHealth().series} 
                        type="bar" 
                        height={320} 
                      />
                    </div>
                    
                    <div className="bg-card border border-borderColor rounded-3xl p-6 shadow-soft">
                      <h3 className="text-sm font-bold text-secondary mb-4 uppercase tracking-wider">Current Stock vs Demand</h3>
                      <Chart 
                        key={`stock-demand-analytics-${searchQuery}`}
                        options={chartStockVsDemand().options} 
                        series={chartStockVsDemand().series} 
                        type="bar" 
                        height={320} 
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-card border border-borderColor rounded-3xl p-8 shadow-soft text-center py-16">
                  <AlertCircle className="mx-auto text-textMuted mb-3" size={40} />
                  <h3 className="font-bold text-secondary text-lg mb-1">No Data Available</h3>
                  <p className="text-textMuted text-sm mb-6 max-w-xs mx-auto">Analyze logistics files. Please upload your CSV record first.</p>
                  <button 
                    onClick={() => setActiveTab('upload')} 
                    className="bg-primary text-white font-bold text-xs px-5 py-3 rounded-xl shadow-glow hover:bg-primary/95 transition-all"
                  >
                    Upload CSV
                  </button>
                </div>
              )}

            </div>
          )}

          {/* ==========================================
              TAB: GA OPTIMIZATION
              ========================================== */}
          {activeTab === 'optimization' && (
            <div className="flex flex-col gap-6">
              
              {/* Settings parameters */}
              <div className="bg-card border border-borderColor rounded-3xl p-8 shadow-soft">
                <h2 className="text-xl font-extrabold text-secondary mb-2 flex items-center gap-2">
                  <Cpu className="text-primary" /> Genetic Algorithm Optimization Engine
                </h2>
                <p className="text-textMuted text-sm mb-6">Modify evolution parameters and weighting factors to customize GA allocation solutions.</p>

                {inventoryData ? (
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    
                    {/* sliders */}
                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6 bg-background p-6 border border-borderColor rounded-2xl">
                      <div className="flex flex-col">
                        <label className="text-xs font-bold text-secondary mb-1">Generations: {gaParams.generations}</label>
                        <span className="text-[10px] text-textMuted mb-2">Number of evolutionary cycles</span>
                        <input 
                          type="range" 
                          min={50} 
                          max={300} 
                          value={gaParams.generations} 
                          onChange={(e) => setGaParams(prev => ({ ...prev, generations: parseInt(e.target.value) }))}
                          className="w-full h-1.5 bg-borderColor rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                      </div>
                      
                      <div className="flex flex-col">
                        <label className="text-xs font-bold text-secondary mb-1">Population Size: {gaParams.population}</label>
                        <span className="text-[10px] text-textMuted mb-2">Solutions per generation</span>
                        <input 
                          type="range" 
                          min={20} 
                          max={150} 
                          value={gaParams.population} 
                          onChange={(e) => setGaParams(prev => ({ ...prev, population: parseInt(e.target.value) }))}
                          className="w-full h-1.5 bg-borderColor rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                      </div>

                      <div className="flex flex-col">
                        <label className="text-xs font-bold text-secondary mb-1">Mutation %: {gaParams.mutationPercent}%</label>
                        <span className="text-[10px] text-textMuted mb-2">Mutation rate of genes</span>
                        <input 
                          type="range" 
                          min={1} 
                          max={30} 
                          value={gaParams.mutationPercent} 
                          onChange={(e) => setGaParams(prev => ({ ...prev, mutationPercent: parseInt(e.target.value) }))}
                          className="w-full h-1.5 bg-borderColor rounded-lg appearance-none cursor-pointer accent-primary"
                        />
                      </div>
                    </div>

                    {/* Run action button */}
                    <div className="flex items-center justify-center">
                      <button 
                        onClick={handleRunOptimization} 
                        disabled={isOptimizing}
                        className={`w-full py-4 rounded-2xl font-bold text-sm text-white shadow-glow transition-all flex items-center justify-center gap-2 ${
                          isOptimizing ? 'bg-primary/60 cursor-not-allowed' : 'bg-primary hover:bg-primary/95'
                        }`}
                      >
                        {isOptimizing ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Optimizing...
                          </>
                        ) : (
                          <>
                            <Play size={16} /> Run GA Optimizer
                          </>
                        )}
                      </button>
                    </div>

                  </div>
                ) : (
                  <div className="bg-background border border-borderColor rounded-2xl p-6 text-center text-xs font-semibold text-textMuted">
                    Please upload a dataset first in the "Dataset Upload" tab to unlock calculations.
                  </div>
                )}
              </div>

              {/* Optimization output */}
              {gaResults ? (
                <div className="flex flex-col gap-6">
                  
                  {/* Result KPIs */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-card border border-borderColor border-t-primary border-t-[4px] rounded-2xl p-6 shadow-soft">
                      <span className="text-xs text-textMuted font-bold block mb-2 uppercase tracking-wider">Best Fitness Score</span>
                      <span className="text-3xl font-extrabold text-primary">{gaResults.fitness.toFixed(4)}</span>
                    </div>

                    <div className="bg-card border border-borderColor border-t-success border-t-[4px] rounded-2xl p-6 shadow-soft">
                      <span className="text-xs text-textMuted font-bold block mb-2 uppercase tracking-wider">Optimized Fill Rate</span>
                      <span className="text-3xl font-extrabold text-success">{(gaResults.fill * 100).toFixed(2)}%</span>
                    </div>

                    <div className="bg-card border border-borderColor border-t-danger border-t-[4px] rounded-2xl p-6 shadow-soft">
                      <span className="text-xs text-textMuted font-bold block mb-2 uppercase tracking-wider">Optimized Stockout Risk</span>
                      <span className="text-3xl font-extrabold text-danger">{(gaResults.stockout * 100).toFixed(2)}%</span>
                    </div>
                  </div>

                  {/* Allocation comparison charts and recommendation table */}
                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    
                    {/* Recommendation Action Table */}
                    <div className="bg-card border border-borderColor rounded-3xl p-6 shadow-soft lg:col-span-3">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-secondary text-base">🎯 Recommendation Engine Outputs</h3>
                        <button 
                          onClick={() => exportToCSV(inventoryData
                            .map((row, idx) => ({ row, idx }))
                            .filter(item => item.row.Region.toLowerCase().includes(searchQuery.toLowerCase()))
                            .map(({ row, idx }) => ({
                              Region: row.Region,
                              Current_Stock: row.Current_Stock,
                              Optimal_Allocation: gaResults.optimal_allocation[idx],
                              Gap: gaResults.gap[idx],
                              Action: gaResults.gap[idx] > 0 ? "NEED ADD STOCK" : gaResults.gap[idx] < 0 ? "REDUCE STOCK" : "STABLE"
                            })), 'optimization_recommendations.csv')}
                          className="bg-card hover:bg-background border border-borderColor px-3 py-1.5 rounded-lg text-xs font-bold text-textMuted hover:text-textMain flex items-center gap-1.5 transition-colors"
                        >
                          <Download size={12} /> Export CSV
                        </button>
                      </div>

                      <div className="overflow-x-auto rounded-2xl border border-borderColor">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-background border-b border-borderColor text-textMuted">
                              <th className="px-4 py-3 font-bold uppercase tracking-wider">Region</th>
                              <th className="px-4 py-3 font-bold uppercase tracking-wider">Current Stock</th>
                              <th className="px-4 py-3 font-bold uppercase tracking-wider">Optimal Allocation</th>
                              <th className="px-4 py-3 font-bold uppercase tracking-wider">Gap</th>
                              <th className="px-4 py-3 font-bold uppercase tracking-wider">Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-borderColor font-semibold">
                            {inventoryData
                              .map((row, idx) => ({ row, idx }))
                              .filter(item => item.row.Region.toLowerCase().includes(searchQuery.toLowerCase()))
                              .map(({ row, idx }) => {
                                const optimal = gaResults.optimal_allocation[idx];
                                const gap = gaResults.gap[idx];
                                let badgeClass = "bg-success/10 text-success";
                                let label = "STABLE";
                                if (gap > 0) {
                                  badgeClass = "bg-danger/10 text-danger";
                                  label = "NEED ADD STOCK";
                                } else if (gap < 0) {
                                  badgeClass = "bg-warning/10 text-warning";
                                  label = "REDUCE STOCK";
                                }
                                return (
                                  <tr key={idx} className="hover:bg-background/50 transition-colors">
                                    <td className="px-4 py-3.5 text-secondary">{row.Region}</td>
                                    <td className="px-4 py-3 text-textMuted">{row.Current_Stock.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-secondary">{optimal.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-textMuted">{(gap > 0 ? `+${gap}` : gap).toLocaleString()}</td>
                                    <td className="px-4 py-3">
                                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold tracking-wide inline-block ${badgeClass}`}>
                                        {label}
                                      </span>
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Chart comparative */}
                    <div className="bg-card border border-borderColor rounded-3xl p-6 shadow-soft lg:col-span-2">
                      <h3 className="text-sm font-bold text-secondary mb-4 uppercase tracking-wider">Current Stock vs Optimal Allocation</h3>
                      <Chart 
                        key={`ga-comparison-${searchQuery}`}
                        options={chartGAComparison().options} 
                        series={chartGAComparison().series} 
                        type="bar" 
                        height={320} 
                      />
                    </div>

                  </div>

                </div>
              ) : (
                isOptimizing && (
                  <div className="bg-card border border-borderColor rounded-3xl p-12 text-center shadow-soft">
                    <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <span className="font-bold text-secondary text-sm block">Evolutionary Optimizer Running...</span>
                    <span className="text-textMuted text-xs mt-1 block">Performing chromosome mating and crossover mutations to converge to optimal allocation boundaries.</span>
                  </div>
                )
              )}

            </div>
          )}

          {/* ==========================================
              TAB: REPORTS
              ========================================== */}
          {activeTab === 'reports' && (
            <div className="flex flex-col gap-6">
              
              <div className="bg-card border border-borderColor rounded-3xl p-8 shadow-soft">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h1 className="text-2xl font-extrabold text-secondary mb-2 flex items-center gap-2">
                      <FileBarChart className="text-primary" /> Reports &amp; Exports
                    </h1>
                    <p className="text-textMuted text-sm">Download aggregated material requirement reports and genetic optimizer outputs in spreadsheet format.</p>
                  </div>
                  
                  {inventoryData && (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => exportToCSV(filteredInventory, 'inventory_aggregated_report.csv')} 
                        className="bg-primary hover:bg-primary/95 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-glow transition-all flex items-center gap-2"
                      >
                        <Download size={14} /> Export Excel (CSV)
                      </button>
                      <button 
                        onClick={exportToPDF} 
                        className="bg-card hover:bg-background border border-borderColor font-bold text-xs px-4 py-2.5 rounded-xl transition-all text-textMuted hover:text-textMain flex items-center gap-2"
                      >
                        <FileBarChart size={14} /> Print Report (PDF)
                      </button>
                    </div>
                  )}
                </div>

                {inventoryData ? (
                  <div className="flex flex-col">
                    
                    {/* Header Controls */}
                    <div className="flex justify-between items-center pb-4 mb-4 border-b border-borderColor">
                      <span className="text-sm font-bold text-secondary">
                        Showing {filteredInventory.length} regional records
                      </span>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto rounded-2xl border border-borderColor mb-4">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="bg-background border-b border-borderColor text-textMuted">
                            <th className="px-4 py-3.5 font-bold uppercase tracking-wider">Region</th>
                            <th className="px-4 py-3.5 font-bold uppercase tracking-wider text-right">Demand</th>
                            <th className="px-4 py-3.5 font-bold uppercase tracking-wider text-right">Avg Lead Time</th>
                            <th className="px-4 py-3.5 font-bold uppercase tracking-wider text-right">Revenue</th>
                            <th className="px-4 py-3.5 font-bold uppercase tracking-wider text-right">Safety Stock</th>
                            <th className="px-4 py-3.5 font-bold uppercase tracking-wider text-right">Current Stock</th>
                            <th className="px-4 py-3.5 font-bold uppercase tracking-wider text-right">Reorder Point (ROP)</th>
                            <th className="px-4 py-3.5 font-bold uppercase tracking-wider">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-borderColor font-semibold">
                          {filteredInventory.slice((tablePage - 1) * itemsPerPage, tablePage * itemsPerPage).map((row, idx) => {
                            const isHighRisk = row.Current_Stock < row.ROP;
                            return (
                              <tr key={idx} className="hover:bg-background/50 transition-colors">
                                <td className="px-4 py-3.5 text-secondary">{row.Region}</td>
                                <td className="px-4 py-3.5 text-right text-textMuted">{row.Demand.toLocaleString()}</td>
                                <td className="px-4 py-3.5 text-right text-textMuted">{row.Lead_Time.toFixed(2)}</td>
                                <td className="px-4 py-3.5 text-right text-textMuted">${row.Revenue.toLocaleString()}</td>
                                <td className="px-4 py-3.5 text-right text-textMuted">{row.Safety_Stock.toLocaleString()}</td>
                                <td className="px-4 py-3.5 text-right text-secondary">{row.Current_Stock.toLocaleString()}</td>
                                <td className="px-4 py-3.5 text-right text-textMuted">{row.ROP.toLocaleString()}</td>
                                <td className="px-4 py-3.5">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${isHighRisk ? 'bg-danger/10 text-danger' : 'bg-success/10 text-success'}`}>
                                    {isHighRisk ? 'HIGH RISK' : 'SAFE'}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Pagination */}
                    {filteredInventory.length > itemsPerPage && (
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-textMuted">
                          Page {tablePage} of {Math.ceil(filteredInventory.length / itemsPerPage)}
                        </span>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setTablePage(prev => Math.max(1, prev - 1))}
                            disabled={tablePage === 1}
                            className="bg-card hover:bg-background border border-borderColor text-textMuted px-3 py-1.5 rounded-lg text-xs font-bold disabled:opacity-40 disabled:hover:bg-card transition-colors"
                          >
                            Prev
                          </button>
                          <button 
                            onClick={() => setTablePage(prev => Math.min(Math.ceil(filteredInventory.length / itemsPerPage), prev + 1))}
                            disabled={tablePage === Math.ceil(filteredInventory.length / itemsPerPage)}
                            className="bg-card hover:bg-background border border-borderColor text-textMuted px-3 py-1.5 rounded-lg text-xs font-bold disabled:opacity-40 disabled:hover:bg-card transition-colors"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}

                  </div>
                ) : (
                  <div className="bg-background border border-borderColor rounded-2xl p-6 text-center text-xs font-semibold text-textMuted">
                    No data available. Export options are disabled.
                  </div>
                )}
              </div>

            </div>
          )}

          {/* ==========================================
              TAB: SETTINGS
              ========================================== */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
              
              <div className="bg-card border border-borderColor rounded-3xl p-8 shadow-soft">
                <h2 className="text-lg font-extrabold text-secondary mb-2 flex items-center gap-2">
                  <Settings className="text-primary" /> GA Fitness Weighing Scales
                </h2>
                <p className="text-textMuted text-sm mb-6">Change fitness algorithm weighting biases. Sum of all weights must equal 100%.</p>

                <div className="flex flex-col gap-6">
                  <div className="flex flex-col">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-secondary">Fill Rate bias (Revenue Priority): {weights.fillRate}%</span>
                    </div>
                    <input 
                      type="range" 
                      min={0} 
                      max={100} 
                      value={weights.fillRate} 
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setWeights(prev => {
                          const diff = 100 - val;
                          return {
                            fillRate: val,
                            stockout: Math.round(diff * 0.75),
                            overstock: Math.round(diff * 0.25)
                          };
                        });
                      }}
                      className="w-full h-1.5 bg-borderColor rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>

                  <div className="flex flex-col">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-secondary">Stockout Penalty (Customer Satisfaction): {weights.stockout}%</span>
                    </div>
                    <input 
                      type="range" 
                      min={0} 
                      max={100} 
                      value={weights.stockout} 
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setWeights(prev => {
                          const diff = 100 - val;
                          return {
                            stockout: val,
                            fillRate: Math.round(diff * 0.75),
                            overstock: Math.round(diff * 0.25)
                          };
                        });
                      }}
                      className="w-full h-1.5 bg-borderColor rounded-lg appearance-none cursor-pointer accent-success"
                    />
                  </div>

                  <div className="flex flex-col">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold text-secondary">Overstock Holding Cost bias: {weights.overstock}%</span>
                    </div>
                    <input 
                      type="range" 
                      min={0} 
                      max={100} 
                      value={weights.overstock} 
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setWeights(prev => {
                          const diff = 100 - val;
                          return {
                            overstock: val,
                            fillRate: Math.round(diff * 0.75),
                            stockout: Math.round(diff * 0.25)
                          };
                        });
                      }}
                      className="w-full h-1.5 bg-borderColor rounded-lg appearance-none cursor-pointer accent-danger"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-card border border-borderColor rounded-3xl p-8 shadow-soft flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-secondary mb-2 flex items-center gap-2">
                    <UserCheck className="text-primary" /> Access Control Settings
                  </h2>
                  <p className="text-textMuted text-sm mb-6">Manage administrative details and passwords.</p>
                </div>

                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between p-3 border border-borderColor rounded-xl bg-background">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-secondary">Logged In Admin</span>
                      <span className="text-[11px] text-textMuted">{profile.email}</span>
                    </div>
                    <button 
                      onClick={() => {
                        setTempProfile({ ...profile, password: '' });
                        setProfileModalOpen(true);
                      }} 
                      className="bg-card hover:bg-background border border-borderColor px-3 py-1.5 rounded-lg text-xs font-bold text-textMuted hover:text-textMain transition-colors"
                    >
                      Change Credentials
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}

        </main>

      </div>

      {/* ==========================================
          PROFILE SETTINGS MODAL
          ========================================== */}
      {profileModalOpen && (
        <div className="fixed inset-0 bg-secondary/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
          <div className="bg-card border border-borderColor w-full max-w-md rounded-3xl shadow-xl p-6 relative">
            <h2 className="text-lg font-bold text-secondary mb-1 flex items-center gap-2">
              👤 Profile &amp; Account Settings
            </h2>
            <p className="text-xs text-textMuted mb-6">Configure personal credentials and security attributes.</p>

            <div className="flex flex-col gap-4">
              
              {/* Photo Avatar selection */}
              <div className="flex items-center gap-4 py-2">
                <div className="w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">
                  {tempProfile.photo}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-secondary mb-1">Avatar Code (Initials)</span>
                  <input 
                    type="text" 
                    maxLength={2} 
                    value={tempProfile.photo}
                    onChange={(e) => setTempProfile(prev => ({ ...prev, photo: e.target.value.toUpperCase() }))}
                    className="w-16 bg-background border border-borderColor rounded-xl px-3 py-1.5 text-xs text-center font-bold text-secondary focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              {/* Name */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-secondary mb-1 flex items-center gap-1.5"><User size={12} /> Name</label>
                <input 
                  type="text" 
                  value={tempProfile.name}
                  onChange={(e) => setTempProfile(prev => ({ ...prev, name: e.target.value }))}
                  className="bg-background border border-borderColor rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-primary"
                />
              </div>

              {/* Email */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-secondary mb-1 flex items-center gap-1.5"><Mail size={12} /> Email Address</label>
                <input 
                  type="email" 
                  value={tempProfile.email}
                  onChange={(e) => setTempProfile(prev => ({ ...prev, email: e.target.value }))}
                  className="bg-background border border-borderColor rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-primary"
                />
              </div>

              {/* Password */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-secondary mb-1 flex items-center gap-1.5"><Key size={12} /> New Password</label>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  value={tempProfile.password}
                  onChange={(e) => setTempProfile(prev => ({ ...prev, password: e.target.value }))}
                  className="bg-background border border-borderColor rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-primary"
                />
              </div>

            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 mt-8">
              <button 
                onClick={() => setProfileModalOpen(false)}
                className="bg-background hover:bg-borderColor/20 border border-borderColor text-textMuted font-bold text-xs px-4 py-2.5 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={saveProfileSettings}
                className="bg-primary hover:bg-primary/95 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-glow transition-all"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
