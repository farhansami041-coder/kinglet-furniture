import React, { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useLocation, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  FolderTree,
  SlidersHorizontal,
  Sparkles,
  Package,
  ClipboardList,
  ArrowLeftRight,
  ShoppingCart,
  Users,
  Ticket,
  Globe,
  HelpCircle,
  Newspaper,
  FileText,
  Mail,
  UserCog,
  DatabaseBackup,
  RotateCcw,
  ExternalLink,
  Bell,
  Menu,
  X,
  LogOut,
  ChevronDown,
  ChevronRight,
  Search,
  CheckCircle2,
  BookOpen,
} from "lucide-react";
import { adminAuthService } from "../../utils/adminAuthService";

export default function AdminLayout() {
  const [user] = useState(() => {
    if (typeof window !== "undefined" && adminAuthService.isAuthenticated()) {
      const activeAdmin = adminAuthService.getUser();
      if (activeAdmin) {
        if (!activeAdmin.fullName) activeAdmin.fullName = "Farhan";
        localStorage.setItem("kinglet_admin_user", JSON.stringify(activeAdmin));
      }
      return activeAdmin;
    }
    return null;
  });
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 1024 : false
  );
  const [menuQuery, setMenuQuery] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const routeKey = `${location.pathname}${location.search}`;
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey);
  if (routeKey !== prevRouteKey) {
    setPrevRouteKey(routeKey);
    if (isMobile) setSidebarOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  };

  const loadAdminNotifications = async () => {
    if (!adminAuthService.isAuthenticated()) return;
    try {
      const res = await adminAuthService.fetch("/api/v1/admin/notifications?limit=15");
      if (res?.success && res?.data) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(Number(res.data.unreadCount || 0));
      }
    } catch {
      // Non-blocking poll
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => loadAdminNotifications());
    const timer = setInterval(loadAdminNotifications, 30000);
    return () => clearInterval(timer);
  }, [location.pathname]);

  const handleMarkNotificationsRead = async (id = null) => {
    try {
      await adminAuthService.fetch("/api/v1/admin/notifications/read", {
        method: "PATCH",
        body: JSON.stringify(id ? { id } : {}),
      });
      loadAdminNotifications();
    } catch {}
  };

  useEffect(() => {
    if (!adminAuthService.isAuthenticated()) {
      navigate("/admin/login", { replace: true });
      return;
    }

    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
    };
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, [navigate]);

  const menuItems = useMemo(
    () => [
      { label: "Dashboard", path: "/admin", Icon: LayoutDashboard },
      {
        label: "Manage Categories",
        Icon: FolderTree,
        children: [
          { label: "Categories", path: "/admin/categories" },
          { label: "Sub Categories", path: "/admin/categories?tab=sub" },
        ],
      },
      { label: "Manage Attribute", path: "/admin/products?tab=attributes", Icon: SlidersHorizontal },
      { label: "Manage Features", path: "/admin/content?tab=features", Icon: Sparkles },
      {
        label: "Manage Products",
        Icon: Package,
        children: [
          { label: "All Products", path: "/admin/products" },
          { label: "Inventory Stock", path: "/admin/inventory" },
        ],
      },
      {
        label: "Manage Orders",
        Icon: ClipboardList,
        children: [
          { label: "All Orders", path: "/admin/orders" },
          { label: "Pending Orders", path: "/admin/orders?status=PENDING" },
          { label: "Payment Verification", path: "/admin/orders?status=PAYMENT_VERIFICATION" },
          { label: "On Hold Orders", path: "/admin/orders?status=ON_HOLD" },
          { label: "Delivered Orders", path: "/admin/orders?status=DELIVERED" },
          { label: "Canceled Orders", path: "/admin/orders?status=CANCELLED" },
        ],
      },
      { label: "Transactions", path: "/admin/orders?tab=transactions", Icon: ArrowLeftRight },
      {
        label: "Ecommerce",
        Icon: ShoppingCart,
        children: [
          { label: "Coupons", path: "/admin/coupons" },
          { label: "Shipping Methods", path: "/admin/content?tab=shipping" },
        ],
      },
      { label: "Customer List", path: "/admin/orders?tab=customers", Icon: Users },
      { label: "Manage Tickets", path: "/admin/orders?filter=tickets", Icon: Ticket },
      {
        label: "Manage Site",
        Icon: Globe,
        children: [
          { label: "General Settings", path: "/admin/content?tab=general_settings" },
          { label: "Home Notice Scroller", path: "/admin/content?tab=notice_scroller" },
          { label: "Menu Builder", path: "/admin/content?tab=menu_builder" },
          { label: "Home Page", path: "/admin/content?tab=home_page" },
          { label: "Bridal & Packages Page", path: "/admin/content?tab=packages" },
          { label: "Sliders", path: "/admin/content?tab=sliders" },
          { label: "Services", path: "/admin/content?tab=services" },
          { label: "Visibility", path: "/admin/content?tab=visibility" },
          { label: "Storage Settings", path: "/admin/content?tab=storage_settings" },
          { label: "Social Login", path: "/admin/content?tab=social_login" },
          { label: "Email Settings", path: "/admin/content?tab=email_settings" },
          { label: "SMS Settings", path: "/admin/content?tab=sms_settings" },
          { label: "Announcement", path: "/admin/content?tab=announcement" },
          { label: "Cookies Alert", path: "/admin/content?tab=cookies_alert" },
          { label: "Maintenance Mode", path: "/admin/content?tab=maintainance" },
          { label: "Sitemap", path: "/admin/content?tab=sitemap" },
          { label: "Schema", path: "/admin/content?tab=schema" },
          { label: "Robots.txt", path: "/admin/content?tab=robots_txt" },
          { label: "Language", path: "/admin/content?tab=language" },
        ],
      },
      { label: "Manage FAQs", path: "/admin/content?tab=faqs", Icon: HelpCircle },
      { label: "Manage Blogs", path: "/admin/content?tab=blogs", Icon: Newspaper },
      { label: "Manage Pages", path: "/admin/content?tab=pages", Icon: FileText },
      { label: "Subscribers List", path: "/admin/content?tab=subscribers", Icon: Mail },
      { label: "System Users", path: "/admin/orders?tab=users", Icon: UserCog },
      { label: "System Backup", path: "/admin/content?tab=backup", Icon: DatabaseBackup },
      { label: "Cache Clear", action: "cache_clear", Icon: RotateCcw },
    ],
    []
  );

  const filteredMenuItems = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    if (!q) return menuItems;
    return menuItems
      .map((item) => {
        if (item.label.toLowerCase().includes(q)) return item;
        if (item.children) {
          const matchedChildren = item.children.filter((c) => c.label.toLowerCase().includes(q));
          if (matchedChildren.length > 0) return { ...item, children: matchedChildren };
        }
        return null;
      })
      .filter(Boolean);
  }, [menuItems, menuQuery]);

  const currentSectionTitle = useMemo(() => {
    const p = location.pathname;
    if (p === "/admin" || p === "/admin/") return "Dashboard Overview";
    if (p.includes("/products")) return "Catalog & Products";
    if (p.includes("/inventory")) return "Factory Inventory";
    if (p.includes("/orders")) return "Orders & Fulfillment";
    if (p.includes("/categories")) return "Category Architecture";
    if (p.includes("/coupons")) return "Promotions & Coupons";
    if (p.includes("/seo")) return "SEO & Sitemap Matrix";
    if (p.includes("/content")) return "Site & CMS Control";
    return "Admin ERP";
  }, [location.pathname]);

  if (!user) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#0b1120", color: "#e2e8f0", padding: "24px", textAlign: "center" }}>
        <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "linear-gradient(135deg, #ec2226, #991b1b)", display: "flex", alignItems: "center", justifyContent: "center", color: "#ffffff", fontWeight: 900, fontSize: "22px", margin: "0 auto 16px" }}>
          K
        </div>
        <div style={{ width: "34px", height: "34px", border: "3px solid #ec2226", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.9s linear infinite", margin: "0 auto 16px" }} />
        <h3 style={{ fontSize: "16px", fontWeight: 700, margin: "0 0 8px", color: "#f8fafc" }}>
          Authenticating Kinglet Administrator...
        </h3>
        <p style={{ fontSize: "13px", color: "#94a3b8", maxWidth: "360px", margin: "0 0 16px" }}>
          Redirecting to Admin Login Portal. Click below if not redirected automatically.
        </p>
        <Link
          to="/admin/login"
          style={{ background: "#ec2226", color: "#ffffff", padding: "9px 18px", borderRadius: "8px", textDecoration: "none", fontSize: "13px", fontWeight: 700 }}
        >
          Sign In to Admin Portal →
        </Link>
      </div>
    );
  }

  const handleAction = async (action) => {
    if (action === "cache_clear") {
      try {
        localStorage.removeItem("kinglet_site_settings");
      } catch {}
      try {
        const res = await adminAuthService.fetch("/api/v1/admin/cache/clear", { method: "POST" });
        window.dispatchEvent(new CustomEvent("kinglet:products-updated"));
        showToast(res.message || "Server & application cache cleared successfully!");
      } catch {
        showToast("Browser settings cache cleared cleanly!");
      }
    }
  };

  const handleLogout = () => {
    adminAuthService.logout();
  };

  const roleBadge = (user?.role || user?.roles?.[0] || "ADMIN").replace(/_/g, " ");

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Inter', 'Segoe UI', Roboto, Helvetica, Arial, sans-serif", color: "#0f172a" }}>
      {/* Live Toast Notification */}
      {toastMsg && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            zIndex: 9999,
            background: "#0f172a",
            color: "#ffffff",
            padding: "12px 18px",
            borderRadius: "10px",
            boxShadow: "0 14px 30px rgba(15,23,42,0.28)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "13px",
            fontWeight: 600,
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <CheckCircle2 size={17} color="#22c55e" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Sleek Top Sticky Header Bar */}
      <header
        style={{
          height: "60px",
          background: "#0b1120",
          borderBottom: "1px solid #1e293b",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 20px 0 14px",
          position: "sticky",
          top: 0,
          zIndex: 200,
          boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
        }}
      >
        {/* Left: Brand Logo + Sidebar Toggle + Current Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle Sidebar"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#e2e8f0",
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {sidebarOpen && isMobile ? <X size={18} /> : <Menu size={18} />}
          </button>

          <Link to="/admin" style={{ display: "flex", alignItems: "center", gap: "10px", textDecoration: "none" }}>
            <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "linear-gradient(135deg, #ec2226 0%, #b91c1c 100%)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 900, fontSize: "16px", boxShadow: "0 2px 8px rgba(236,34,38,0.4)" }}>
              K
            </div>
            <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
              <span style={{ color: "#ffffff", fontWeight: 800, fontSize: "14.5px", letterSpacing: "0.3px" }}>
                Kinglet <span style={{ color: "#94a3b8", fontWeight: 500, fontSize: "12px" }}>ERP</span>
              </span>
              <span style={{ color: "#f87171", fontSize: "9.5px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.7px" }}>
                Furniture & Interior
              </span>
            </div>
          </Link>

          {!isMobile && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginLeft: "12px", paddingLeft: "14px", borderLeft: "1px solid #1e293b", fontSize: "12.5px", color: "#94a3b8" }}>
              <span>Admin</span>
              <ChevronRight size={14} />
              <span style={{ color: "#f8fafc", fontWeight: 600 }}>{currentSectionTitle}</span>
            </div>
          )}
        </div>

        {/* Right: Quick Store Link + API Docs + Notifications + Profile Dropdown */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {!isMobile && (
            <a
              href="/api/docs"
              target="_blank"
              rel="noreferrer"
              style={{
                background: "rgba(255,255,255,0.07)",
                color: "#cbd5e1",
                border: "1px solid rgba(255,255,255,0.12)",
                fontSize: "12px",
                fontWeight: 600,
                padding: "7px 12px",
                borderRadius: "7px",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
              title="Open Backend Swagger API Docs"
            >
              <BookOpen size={14} />
              <span>API Docs</span>
            </a>
          )}

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            style={{
              background: "#2563eb",
              color: "#ffffff",
              fontSize: "12px",
              fontWeight: 600,
              padding: "7px 13px",
              borderRadius: "7px",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              boxShadow: "0 2px 6px rgba(37,99,235,0.35)",
            }}
          >
            <ExternalLink size={14} />
            <span>View Store</span>
          </a>

          {/* Live Notification Bell */}
          <div style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              style={{
                position: "relative",
                cursor: "pointer",
                color: "#e2e8f0",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                width: "36px",
                height: "36px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Order & Payment Notifications"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-5px",
                    right: "-5px",
                    background: "#ec2226",
                    color: "#fff",
                    fontSize: "10px",
                    fontWeight: 800,
                    borderRadius: "10px",
                    padding: "1px 5px",
                    minWidth: "16px",
                    textAlign: "center",
                    border: "2px solid #0b1120",
                  }}
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "44px",
                  width: isMobile ? "290px" : "350px",
                  maxHeight: "420px",
                  overflowY: "auto",
                  background: "#ffffff",
                  borderRadius: "12px",
                  boxShadow: "0 20px 45px rgba(15,23,42,0.28)",
                  border: "1px solid #e2e8f0",
                  zIndex: 300,
                }}
              >
                <div style={{ padding: "12px 14px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <strong style={{ fontSize: "13px", color: "#0f172a" }}>Notifications ({unreadCount} unread)</strong>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => handleMarkNotificationsRead()}
                      style={{ background: "transparent", border: "none", color: "#2563eb", fontSize: "11.5px", fontWeight: 700, cursor: "pointer" }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div style={{ padding: "24px", textAlign: "center", fontSize: "12.5px", color: "#64748b" }}>No notifications recorded yet.</div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        if (!n.isRead) handleMarkNotificationsRead(n.id);
                        setNotifOpen(false);
                        if (n.orderId) navigate(`/admin/orders?openId=${encodeURIComponent(n.orderId)}`);
                      }}
                      style={{
                        padding: "11px 14px",
                        borderBottom: "1px solid #f1f5f9",
                        background: n.isRead ? "#ffffff" : "#fef2f2",
                        cursor: "pointer",
                      }}
                    >
                      <div style={{ fontSize: "12.5px", fontWeight: 700, color: "#0f172a" }}>{n.title || n.event}</div>
                      <div style={{ fontSize: "11.5px", color: "#475569", marginTop: "2px", lineHeight: 1.4 }}>{n.body}</div>
                      <div style={{ fontSize: "10px", color: "#94a3b8", marginTop: "4px" }}>
                        {new Date(n.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Profile Menu Pill */}
          <div style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "999px",
                padding: "3px 10px 3px 4px",
                cursor: "pointer",
                color: "#f8fafc",
              }}
            >
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "50%",
                  background: "#ec2226",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#ffffff",
                  fontWeight: 800,
                  fontSize: "12px",
                }}
              >
                {(user?.fullName || "F").charAt(0).toUpperCase()}
              </div>
              {!isMobile && (
                <div style={{ textAlign: "left", lineHeight: 1.15 }}>
                  <div style={{ fontSize: "12px", fontWeight: 700 }}>{user?.fullName || "Farhan"}</div>
                  <div style={{ fontSize: "9.5px", color: "#94a3b8", fontWeight: 600 }}>{roleBadge}</div>
                </div>
              )}
              <ChevronDown size={13} color="#94a3b8" />
            </button>

            {profileOpen && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "44px",
                  width: "210px",
                  background: "#ffffff",
                  borderRadius: "10px",
                  boxShadow: "0 16px 40px rgba(15,23,42,0.22)",
                  border: "1px solid #e2e8f0",
                  zIndex: 300,
                  overflow: "hidden",
                }}
              >
                <div style={{ padding: "12px 14px", borderBottom: "1px solid #f1f5f9", background: "#f8fafc" }}>
                  <div style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>{user?.fullName || "Farhan"}</div>
                  <div style={{ fontSize: "11px", color: "#64748b" }}>{roleBadge}</div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    background: "transparent",
                    border: "none",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "12.5px",
                    fontWeight: 700,
                    color: "#dc2626",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Body Layout */}
      <div style={{ display: "flex", flexGrow: 1, position: "relative" }}>
        {/* Mobile Backdrop */}
        {isMobile && sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            style={{
              position: "fixed",
              top: "60px",
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(15,23,42,0.55)",
              backdropFilter: "blur(2px)",
              zIndex: 150,
            }}
          />
        )}

        {/* Sidebar Navigation */}
        <aside
          style={{
            width: sidebarOpen ? "248px" : "0px",
            background: "#0b1120",
            color: "#ffffff",
            transition: "width 0.22s ease, transform 0.22s ease",
            overflow: "hidden",
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            borderRight: "1px solid #1e293b",
            ...(isMobile
              ? {
                  position: "fixed",
                  top: "60px",
                  bottom: 0,
                  left: 0,
                  zIndex: 180,
                  width: "256px",
                  transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
                }
              : {
                  position: "sticky",
                  top: "60px",
                  height: "calc(100vh - 60px)",
                }),
          }}
        >
          <div style={{ width: isMobile ? "256px" : "248px", display: "flex", flexDirection: "column", height: "100%" }}>
            {/* Quick Menu Search Filter */}
            <div style={{ padding: "12px 14px", borderBottom: "1px solid #1e293b" }}>
              <div style={{ position: "relative" }}>
                <Search size={14} color="#64748b" style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)" }} />
                <input
                  type="text"
                  placeholder="Quick jump menu..."
                  value={menuQuery}
                  onChange={(e) => setMenuQuery(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "7px 26px 7px 30px",
                    borderRadius: "7px",
                    border: "1px solid #1e293b",
                    background: "#131c31",
                    color: "#f8fafc",
                    fontSize: "12px",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
                {menuQuery && (
                  <button
                    type="button"
                    onClick={() => setMenuQuery("")}
                    style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: "11px" }}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Menu Items */}
            <nav style={{ padding: "10px 8px", flexGrow: 1, overflowY: "auto" }}>
              {filteredMenuItems.map((item, idx) => {
                const IconComp = item.Icon;
                const hasChildren = Boolean(item.children);
                const currentFullPath = location.pathname + location.search;
                let isActive = false;
                if (item.path) {
                  isActive = item.path.includes("?")
                    ? currentFullPath === item.path
                    : location.pathname === item.path && !location.search;
                }

                if (item.action) {
                  return (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => handleAction(item.action)}
                      style={{
                        width: "100%",
                        padding: "9px 12px",
                        borderRadius: "7px",
                        fontSize: "13px",
                        fontWeight: 500,
                        color: "#94a3b8",
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        textAlign: "left",
                        marginBottom: "2px",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = "#ffffff";
                        e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = "#94a3b8";
                        e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <IconComp size={16} strokeWidth={2} />
                      <span>{item.label}</span>
                    </button>
                  );
                }

                if (hasChildren) {
                  const childActive = item.children.some((c) =>
                    c.path.includes("?") ? currentFullPath === c.path : location.pathname === c.path.split("?")[0]
                  );
                  const isDropdownOpen =
                    Boolean(menuQuery.trim()) ||
                    openSubmenu === item.label ||
                    (openSubmenu === null && childActive);

                  return (
                    <div key={idx} style={{ marginBottom: "2px" }}>
                      <button
                        type="button"
                        onClick={() => setOpenSubmenu(isDropdownOpen ? "NONE" : item.label)}
                        style={{
                          width: "100%",
                          padding: "9px 12px",
                          borderRadius: "7px",
                          fontSize: "13px",
                          color: isDropdownOpen || childActive ? "#ffffff" : "#94a3b8",
                          background: childActive ? "rgba(236, 34, 38, 0.14)" : "transparent",
                          border: "none",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          fontWeight: childActive ? 700 : 500,
                          textAlign: "left",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                          <IconComp size={16} strokeWidth={childActive ? 2.3 : 2} color={childActive ? "#f87171" : "currentColor"} />
                          <span>{item.label}</span>
                        </div>
                        {isDropdownOpen ? <ChevronDown size={14} color="#64748b" /> : <ChevronRight size={14} color="#64748b" />}
                      </button>

                      {isDropdownOpen && (
                        <div style={{ margin: "4px 0 6px 20px", paddingLeft: "10px", borderLeft: "1px solid #1e293b", display: "flex", flexDirection: "column", gap: "2px" }}>
                          {item.children.map((child, cIdx) => {
                            const isSubActive = child.path.includes("?")
                              ? currentFullPath === child.path
                              : location.pathname === child.path && !location.search;
                            return (
                              <Link
                                key={cIdx}
                                to={child.path}
                                style={{
                                  display: "block",
                                  padding: "6px 10px",
                                  borderRadius: "6px",
                                  fontSize: "12.5px",
                                  color: isSubActive ? "#ffffff" : "#94a3b8",
                                  background: isSubActive ? "#ec2226" : "transparent",
                                  fontWeight: isSubActive ? 700 : 500,
                                  textDecoration: "none",
                                }}
                              >
                                {child.label}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={idx}
                    to={item.path}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "9px 12px",
                      borderRadius: "7px",
                      fontSize: "13px",
                      color: isActive ? "#ffffff" : "#94a3b8",
                      background: isActive ? "linear-gradient(90deg, rgba(236, 34, 38, 0.28) 0%, rgba(236, 34, 38, 0.08) 100%)" : "transparent",
                      borderLeft: isActive ? "3px solid #ec2226" : "3px solid transparent",
                      fontWeight: isActive ? 700 : 500,
                      textDecoration: "none",
                      marginBottom: "2px",
                    }}
                  >
                    <IconComp size={16} strokeWidth={isActive ? 2.3 : 2} color={isActive ? "#f87171" : "currentColor"} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Sidebar Footer */}
            <div style={{ padding: "12px 14px", borderTop: "1px solid #1e293b", display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "11px", color: "#64748b" }}>
              <span>Kinglet ERP</span>
              <span style={{ color: "#3b82f6", fontWeight: 700 }}>v6.5 Live</span>
            </div>
          </div>
        </aside>

        {/* Main Content Body */}
        <main style={{ flexGrow: 1, minWidth: 0, padding: isMobile ? "16px" : "24px 28px", overflowX: "hidden" }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
