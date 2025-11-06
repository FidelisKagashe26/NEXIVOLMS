// src/app/router.tsx
import React, { Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { isLoggedIn } from "../lib/auth";
import AppShell from "../components/layout/AppShell";

type LazyModule = { default?: React.ComponentType } & Record<string, unknown>;
function pickDefault(mod: LazyModule): React.ComponentType {
  if (typeof mod.default === "function") return mod.default as React.ComponentType;
  const first = Object.values(mod).find((x) => typeof x === "function") as React.ComponentType | undefined;
  if (!first) throw new Error("Module has no React component export");
  return first;
}
function safeLazy<T extends LazyModule>(loader: () => Promise<T>) {
  return React.lazy(async () => {
    const m = await loader();
    return { default: pickDefault(m) };
  });
}

// PAGES
const Login     = safeLazy(() => import("../features/auth/pages/Login"));
const Overview  = safeLazy(() => import("../features/dashboard/pages/Overview"));
// Roles
const RolesList = safeLazy(() => import("../features/roles/pages/ListRoles"));
const NewRole   = safeLazy(() => import("../features/roles/pages/NewRole"));
const EditRole  = safeLazy(() => import("../features/roles/pages/EditRole"));
// Users
const UsersList = safeLazy(() => import("../features/users/pages/ListUsers"));
const NewUser   = safeLazy(() => import("../features/users/pages/NewUser"));
const EditUser  = safeLazy(() => import("../features/users/pages/EditUser"));
const ViewUser  = safeLazy(() => import("../features/users/pages/ViewUser"));
const SetUserPassword = safeLazy(() => import("../features/users/pages/SetUserPassword"));
const AssignTenant    = safeLazy(() => import("../features/users/pages/AssignTenant"));
// Tenants
const TenantsList = safeLazy(() => import("../features/tenants/pages/ListTenants"));
const NewTenant   = safeLazy(() => import("../features/tenants/pages/NewTenant"));
const EditTenant  = safeLazy(() => import("../features/tenants/pages/EditTenant"));

// Account
const ChangePassword = safeLazy(() => import("../features/account/pages/ChangePassword"));
const Logout         = safeLazy(() => import("../features/auth/pages/Logout"));

// Branches
const BranchesList = safeLazy(() => import("../features/branches/pages/ListBranches"));
const NewBranch    = safeLazy(() => import("../features/branches/pages/NewBranch"));
const ViewBranch   = safeLazy(() => import("../features/branches/pages/ViewBranch"));
const EditBranch   = safeLazy(() => import("../features/branches/pages/EditBranch"));

// Products → Loan Products
const LoanProductsList   = safeLazy(() => import("../features/products/loanProducts/pages/ListLoanProducts"));
const NewLoanProduct     = safeLazy(() => import("../features/products/loanProducts/pages/NewLoanProduct"));
const EditLoanProduct    = safeLazy(() => import("../features/products/loanProducts/pages/EditLoanProduct"));
const PreviewLoanProduct = safeLazy(() => import("../features/products/loanProducts/pages/PreviewLoanProduct"));

// Products → Fees
const ProductFeesList = safeLazy(() => import("../features/products/productFees/pages/ListProductFees"));
const NewProductFee   = safeLazy(() => import("../features/products/productFees/pages/NewProductFee"));
const EditProductFee  = safeLazy(() => import("../features/products/productFees/pages/EditProductFee"));

// Products → Penalties
const ProductPenaltiesList = safeLazy(() => import("../features/products/productPenalties/pages/ListProductPenalties"));
const NewProductPenalty    = safeLazy(() => import("../features/products/productPenalties/pages/NewProductPenalty"));
const EditProductPenalty   = safeLazy(() => import("../features/products/productPenalties/pages/EditProductPenalty"));

// Products → Holidays
const HolidaysList = safeLazy(() => import("../features/products/holidays/pages/ListHolidays"));
const NewHoliday   = safeLazy(() => import("../features/products/holidays/pages/NewHoliday"));
const EditHoliday  = safeLazy(() => import("../features/products/holidays/pages/EditHoliday"));

function Protected({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  if (!isLoggedIn()) {
    return <Navigate to={`/auth/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  }
  return <>{children}</>;
}

function AppRouterInner() {
  return (
    <Suspense fallback={<div className="p-6">Loading…</div>}>
      <Routes>
        <Route path="/auth/login" element={<Login />} />
        <Route path="/" element={<Protected><AppShell /></Protected>}>
          <Route index element={<Overview />} />

          {/* ROLES */}
          <Route path="admin/roles">
            <Route index element={<RolesList />} />
            <Route path="new" element={<NewRole />} />
            <Route path=":id" element={<EditRole />} />
          </Route>

          {/* USERS */}
          <Route path="admin/users">
            <Route index element={<UsersList />} />
            <Route path="new" element={<NewUser />} />
            <Route path=":id" element={<EditUser />} />
            <Route path=":id/view" element={<ViewUser />} />
            <Route path=":id/tenant" element={<AssignTenant />} />
            <Route path=":id/password" element={<SetUserPassword />} />
          </Route>

          {/* TENANTS */}
          <Route path="admin/tenants">
            <Route index element={<TenantsList />} />
            <Route path="new" element={<NewTenant />} />
            <Route path=":id" element={<EditTenant />} />
          </Route>

          {/* BRANCHES */}
          <Route path="branches">
            <Route index element={<BranchesList />} />
            <Route path="new" element={<NewBranch />} />
            <Route path=":id" element={<ViewBranch />} />
            <Route path=":id/edit" element={<EditBranch />} />
          </Route>

          {/* PRODUCTS */}
          <Route path="products">
            {/* Loan Products */}
            <Route path="loan-products">
              <Route index element={<LoanProductsList />} />
              <Route path="new" element={<NewLoanProduct />} />
              <Route path=":id/edit" element={<EditLoanProduct />} />
              <Route path=":id/preview" element={<PreviewLoanProduct />} />

              {/* Product Fees */}
              <Route path=":productId/fees">
                <Route index element={<ProductFeesList />} />
                <Route path="new" element={<NewProductFee />} />
                <Route path=":id/edit" element={<EditProductFee />} />
              </Route>

              {/* Product Penalties */}
              <Route path=":productId/penalties">
                <Route index element={<ProductPenaltiesList />} />
                <Route path="new" element={<NewProductPenalty />} />
                <Route path=":id/edit" element={<EditProductPenalty />} />
              </Route>
            </Route>

            {/* Holidays */}
            <Route path="holidays">
              <Route index element={<HolidaysList />} />
              <Route path="new" element={<NewHoliday />} />
              <Route path=":id/edit" element={<EditHoliday />} />
            </Route>
          </Route>

          {/* ACCOUNT */}
          <Route path="account/password" element={<ChangePassword />} />
          <Route path="auth/logout" element={<Logout />} />
        </Route>

        <Route path="*" element={<div className="p-6 text-sm">Page not found.</div>} />
      </Routes>
    </Suspense>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AppRouterInner />
    </BrowserRouter>
  );
}
