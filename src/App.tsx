import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { RootLayout } from "@/layouts/RootLayout";
import { RouteError } from "@/pages/RouteError";
import HomePage from "@/pages/HomePage";

/* Pages are code-split; the home page loads eagerly for a fast first paint. */
const ShopPage = lazy(() => import("@/pages/ShopPage"));
const CategoryPage = lazy(() => import("@/pages/CategoryPage"));
const ProductDetailPage = lazy(() => import("@/pages/ProductDetailPage"));
const CartPage = lazy(() => import("@/pages/CartPage"));
const WishlistPage = lazy(() => import("@/pages/WishlistPage"));
const CheckoutPage = lazy(() => import("@/pages/CheckoutPage"));
const CustomOrdersPage = lazy(() => import("@/pages/CustomOrdersPage"));
const WorkshopsPage = lazy(() => import("@/pages/WorkshopsPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const FaqPage = lazy(() => import("@/pages/FaqPage"));
const PolicyPage = lazy(() => import("@/pages/PolicyPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));
const AdminApp = lazy(() => import("@/pages/admin/AdminApp"));
const OrdersPanel = lazy(() => import("@/pages/admin/OrdersPanel"));
const ProductsPanel = lazy(() => import("@/pages/admin/ProductsPanel"));
const ProductEditor = lazy(() => import("@/pages/admin/ProductsPanel").then((m) => ({ default: m.ProductEditor })));
const WorkshopsPanel = lazy(() => import("@/pages/admin/WorkshopsPanel"));
const WorkshopEditor = lazy(() => import("@/pages/admin/WorkshopsPanel").then((m) => ({ default: m.WorkshopEditor })));
const InboxPanel = lazy(() => import("@/pages/admin/InboxPanel"));
const SettingsPanel = lazy(() => import("@/pages/admin/SettingsPanel"));

function PageLoader() {
  return (
    <div className="grid min-h-[60vh] place-items-center" role="status" aria-label="Loading page">
      <div className="size-10 animate-spin rounded-full border-2 border-blush border-t-cocoa" />
    </div>
  );
}

const page = (el: ReactNode) => <Suspense fallback={<PageLoader />}>{el}</Suspense>;

const router = createBrowserRouter([
  {
    path: "/admin",
    element: page(<AdminApp />),
    errorElement: <RouteError />,
    children: [
      { index: true, element: <OrdersPanel /> },
      { path: "products", element: <ProductsPanel /> },
      { path: "products/:id", element: <ProductEditor /> },
      { path: "workshops", element: <WorkshopsPanel /> },
      { path: "workshops/:id", element: <WorkshopEditor /> },
      { path: "inbox/:type", element: <InboxPanel /> },
      { path: "settings", element: <SettingsPanel /> },
    ],
  },
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/shop", element: page(<ShopPage />) },
      { path: "/category/:slug", element: page(<CategoryPage />) },
      { path: "/product/:id", element: page(<ProductDetailPage />) },
      { path: "/cart", element: page(<CartPage />) },
      { path: "/wishlist", element: page(<WishlistPage />) },
      { path: "/checkout", element: page(<CheckoutPage />) },
      { path: "/custom-orders", element: page(<CustomOrdersPage />) },
      { path: "/workshops", element: page(<WorkshopsPage />) },
      { path: "/about", element: page(<AboutPage />) },
      { path: "/contact", element: page(<ContactPage />) },
      { path: "/faq", element: page(<FaqPage />) },
      { path: "/shipping-policy", element: page(<PolicyPage slug="shipping-policy" />) },
      { path: "/return-policy", element: page(<PolicyPage slug="return-policy" />) },
      { path: "/privacy-policy", element: page(<PolicyPage slug="privacy-policy" />) },
      { path: "/terms", element: page(<PolicyPage slug="terms" />) },
      { path: "*", element: page(<NotFoundPage />) },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
