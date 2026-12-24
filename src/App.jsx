import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Outlet,
} from "react-router-dom";
import { I18nProvider } from "./lib/i18n";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Features } from "./components/Features";
import { HowItWorks } from "./components/HowItWorks";
import { OrderForm } from "./components/OrderForm";
import { Footer } from "./components/Footer";
import { FAQ } from "./components/FAQ";
import { About } from "./components/About";

import UserPage from "./site/UserPage";
import CompanyPage from "./site/CompanyPage";
import AdminLogin from "./site/AdminLogin";
import AdminDashboard from "./site/AdminDashboard";
import AdminRoute from "./components/AdminRoute";

// App pages (mobile app only)
import AppLogin from "./app/AppLogin";
import AppRegister from "./app/AppRegister";
import AppHome from "./app/AppHome";
import AppClaim from "./app/AppClaim";
import AppEdit from "./app/AppEdit";
import AppFavorites from "./app/AppFavorites";
import RequireAppAuth from "./components/RequireAppAuth";
import ToastHost from "./components/ToastHost";

// استيراد الراوتس بتاعة المطاعم
import { restaurantRoutes } from "./features/restaurant-system/RestaurantRoutes";
import { RestaurantAuthProvider } from "./features/restaurant-system/context/RestaurantAuthContext";

function Layout() {
  return (
    <>
      <Nav />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <About />
      <OrderForm />
      <FAQ />
    </>
  );
}

function NotFound() {
  return (
    <div className="notfound-page">
      <h1 className="notfound-code">404</h1>
      <p className="notfound-text">Page not found</p>
      <Link to="/" className="notfound-btn">
        ← Back to Home
      </Link>
    </div>
  );
}

export default function App() {
  // تسجيل الـ Service Worker (PWA)
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      const onLoad = () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      };
      if (document.readyState === "complete") onLoad();
      else window.addEventListener("load", onLoad);

      return () => window.removeEventListener("load", onLoad);
    }
  }, []);

  return (
    <I18nProvider>
      <BrowserRouter>
      <ToastHost />
        <RestaurantAuthProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<HomePage />} />
            </Route>

            <Route path="/user/:id" element={<UserPage />} />
            <Route path="/company/:id" element={<CompanyPage />} />

            {/* Mobile App Auth (بدون Nav/Footer) */}
            <Route path="/app/login" element={<AppLogin />} />
            <Route path="/app/register" element={<AppRegister />} />

            <Route
              path="/app"
              element={
                <RequireAppAuth>
                  <AppHome />
                </RequireAppAuth>
              }
            />

            <Route
              path="/app/claim"
              element={
                <RequireAppAuth>
                  <AppClaim />
                </RequireAppAuth>
              }
            />

            <Route
              path="/app/edit/:id"
              element={
                <RequireAppAuth>
                  <AppEdit />
                </RequireAppAuth>
              }
            />

            <Route
              path="/app/favorites"
              element={
                <RequireAppAuth>
                  <AppFavorites />
                </RequireAppAuth>
              }
            />

            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />

            {restaurantRoutes.map((route) => (
              <Route
                key={route.path}
                path={route.path}
                element={route.element}
              />
            ))}

            <Route path="*" element={<NotFound />} />
          </Routes>
        </RestaurantAuthProvider>
      </BrowserRouter>
    </I18nProvider>
  );
}