import React, { Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { isLoggedIn } from "../lib/auth";
import AppShell from "../components/layout/AppShell";
import { ThemeProvider } from "../features/theme/ThemeProvider";
import BootGate from "./BootGate";

// ---------- lazy helper ----------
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

// ---------- COMMON / AUTH / DASHBOARD ----------
const Login           = safeLazy(() => import("../features/auth/pages/Login"));
const Logout          = safeLazy(() => import("../features/auth/pages/Logout"));
const Overview        = safeLazy(() => import("../features/dashboard/pages/Overview"));
const ChangePassword  = safeLazy(() => import("../features/account/pages/ChangePassword"));

// ---------- Admin → Roles ----------
const RolesList = safeLazy(() => import("../features/roles/pages/ListRoles"));
const NewRole   = safeLazy(() => import("../features/roles/pages/NewRole"));
const EditRole  = safeLazy(() => import("../features/roles/pages/EditRole"));
const RoleClientFieldsPage = safeLazy(() => import("../features/clients/pages/RoleClientFieldsPage"));

// ---------- Admin → Users ----------
const UsersList      = safeLazy(() => import("../features/users/pages/ListUsers"));
const NewUser        = safeLazy(() => import("../features/users/pages/NewUser"));
const EditUser       = safeLazy(() => import("../features/users/pages/EditUser"));
const ViewUser       = safeLazy(() => import("../features/users/pages/ViewUser"));
const SetUserPassword= safeLazy(() => import("../features/users/pages/SetUserPassword"));
const AssignTenant   = safeLazy(() => import("../features/users/pages/AssignTenant"));

// ---------- Admin → Tenants ----------
const TenantsList = safeLazy(() => import("../features/tenants/pages/ListTenants"));
const NewTenant   = safeLazy(() => import("../features/tenants/pages/NewTenant"));
const EditTenant  = safeLazy(() => import("../features/tenants/pages/EditTenant"));

// ---------- Branches ----------
const BranchesList = safeLazy(() => import("../features/branches/pages/ListBranches"));
const NewBranch    = safeLazy(() => import("../features/branches/pages/NewBranch"));
const ViewBranch   = safeLazy(() => import("../features/branches/pages/ViewBranch"));
const EditBranch   = safeLazy(() => import("../features/branches/pages/EditBranch"));

// ---------- Products → Loan Products (+ fees, penalties) ----------
const LoanProductsList     = safeLazy(() => import("../features/products/loanProducts/pages/ListLoanProducts"));
const NewLoanProduct       = safeLazy(() => import("../features/products/loanProducts/pages/NewLoanProduct"));
const EditLoanProduct      = safeLazy(() => import("../features/products/loanProducts/pages/EditLoanProduct"));
const PreviewLoanProduct   = safeLazy(() => import("../features/products/loanProducts/pages/PreviewLoanProduct"));
const ProductFeesList      = safeLazy(() => import("../features/products/productFees/pages/ListProductFees"));
const NewProductFee        = safeLazy(() => import("../features/products/productFees/pages/NewProductFee"));
const EditProductFee       = safeLazy(() => import("../features/products/productFees/pages/EditProductFee"));
const ProductPenaltiesList = safeLazy(() => import("../features/products/productPenalties/pages/ListProductPenalties"));
const NewProductPenalty    = safeLazy(() => import("../features/products/productPenalties/pages/NewProductPenalty"));
const EditProductPenalty   = safeLazy(() => import("../features/products/productPenalties/pages/EditProductPenalty"));

// ---------- Products → Holidays ----------
const HolidaysList = safeLazy(() => import("../features/products/holidays/pages/ListHolidays"));
const NewHoliday   = safeLazy(() => import("../features/products/holidays/pages/NewHoliday"));
const EditHoliday  = safeLazy(() => import("../features/products/holidays/pages/EditHoliday"));

// ---------- Loans ----------
const ListLoans = safeLazy(() => import("../features/loans/pages/ListLoans"));
const NewLoan   = safeLazy(() => import("../features/loans/pages/NewLoan"));
const ViewLoan  = safeLazy(() => import("../features/loans/pages/ViewLoan"));
const EditLoan  = safeLazy(() => import("../features/loans/pages/EditLoan"));

// ---------- Accounting ----------
const GLAccountsList = safeLazy(() => import("../features/accounting/accounts/pages/ListGLAccounts"));
const NewGLAccount   = safeLazy(() => import("../features/accounting/accounts/pages/NewGLAccount"));
const EditGLAccount  = safeLazy(() => import("../features/accounting/accounts/pages/EditGLAccount"));
const JournalsList   = safeLazy(() => import("../features/accounting/journals/pages/ListJournals"));
const ViewJournal    = safeLazy(() => import("../features/accounting/journals/pages/ViewJournal"));
const TrialBalance   = safeLazy(() => import("../features/accounting/trialBalance/pages/TrialBalance"));

// ---------- Clients ----------
const ClientsList = safeLazy(() => import("../features/clients/pages/ListClients"));
const NewClient   = safeLazy(() => import("../features/clients/pages/NewClient"));
const ClientKYC   = safeLazy(() => import("../features/clients/pages/ClientKYC"));
const EditClient  = safeLazy(() => import("../features/clients/pages/EditClient"));
const ViewClient  = safeLazy(() => import("../features/clients/pages/ViewClient"));

// ---------- Groups ----------
const ListGroups = safeLazy(() => import("../features/groups/pages/ListGroups"));
const NewGroup   = safeLazy(() => import("../features/groups/pages/NewGroup"));
const EditGroup  = safeLazy(() => import("../features/groups/pages/EditGroup"));
const ViewGroup  = safeLazy(() => import("../features/groups/pages/ViewGroup"));

// ---------- Group Memberships ----------
const ListGroupMemberships = safeLazy(() => import("../features/groupMemberships/pages/ListGroupMemberships"));
const NewGroupMembership   = safeLazy(() => import("../features/groupMemberships/pages/NewGroupMembership"));
const EditGroupMembership  = safeLazy(() => import("../features/groupMemberships/pages/EditGroupMembership"));

// ---------- Meetings ----------
const ListMeetings = safeLazy(() => import("../features/meetings/pages/ListMeetings"));
const NewMeeting   = safeLazy(() => import("../features/meetings/pages/NewMeeting"));
const EditMeeting  = safeLazy(() => import("../features/meetings/pages/EditMeeting"));

// ---------- Collections ----------
const CollectionsDue = safeLazy(() => import("../features/collections/pages/Due"));
const ListPTP        = safeLazy(() => import("../features/collections/ptp/pages/ListPTP"));
const NewPTP         = safeLazy(() => import("../features/collections/ptp/pages/NewPTP"));
const EditPTP        = safeLazy(() => import("../features/collections/ptp/pages/EditPTP"));
const ListWriteOffs  = safeLazy(() => import("../features/collections/writeoff/pages/ListWriteOffs"));

// ---------- Compliance → CRB Batches ----------
const ListCRBBatches = safeLazy(() => import("../features/compliance/crb/pages/ListCRBBatches"));
const NewCRBBatch    = safeLazy(() => import("../features/compliance/crb/pages/NewCRBBatch"));
const ViewCRBBatch   = safeLazy(() => import("../features/compliance/crb/pages/ViewCRBBatch"));

// ---------- Notifications ----------
const NewSend       = safeLazy(() => import("../features/notifications/pages/NewSend"));
const TemplatesList = safeLazy(() => import("../features/notifications/pages/ListTemplates"));
const NewTemplate   = safeLazy(() => import("../features/notifications/pages/NewTemplate"));
const EditTemplate  = safeLazy(() => import("../features/notifications/pages/EditTemplate"));
const OutboxList    = safeLazy(() => import("../features/notifications/pages/ListOutbox"));
const ViewMessage   = safeLazy(() => import("../features/notifications/pages/ViewMessage"));
const OTPRequestPage= safeLazy(() => import("../features/notifications/pages/OTPRequest"));
const OTPVerifyPage = safeLazy(() => import("../features/notifications/pages/OTPVerify"));

// ---------- Exports ----------
const ExportFull   = safeLazy(() => import("../features/exports/pages/ExportFull"));
const ExportTenant = safeLazy(() => import("../features/exports/pages/ExportTenant"));
const ExportGroup  = safeLazy(() => import("../features/exports/pages/ExportGroup"));
const ExportClient = safeLazy(() => import("../features/exports/pages/ExportClient"));
const ImportData   = safeLazy(() => import("../features/exports/pages/ImportData"));

// ---------- Reports ----------
const CollectionsReport   = safeLazy(() => import("../features/reports/pages/CollectionsReport"));
const DisbursementsReport = safeLazy(() => import("../features/reports/pages/DisbursementsReport"));
const PARReport           = safeLazy(() => import("../features/reports/pages/PARReport"));
const VintageReport       = safeLazy(() => import("../features/reports/pages/VintageReport"));

// ---------- BRANDING / PROFILES ----------
const CompanyProfile   = safeLazy(() => import("../features/company/pages/Profile"));
const CompanyDetails   = safeLazy(() => import("../features/company/pages/Details"));
const PlatformBranding = safeLazy(() => import("../features/company/pages/PlatformBranding"));
const UserProfile      = safeLazy(() => import("../features/account/pages/Profile"));

// ---------- Guards ----------
function Protected({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  if (!isLoggedIn()) {
    return <Navigate to={`/auth/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  }
  return <>{children}</>;
}
function LandingRedirect() {
  return <Navigate to={isLoggedIn() ? "/overview" : "/auth/login"} replace />;
}
function LoginRouteGuard({ children }: { children: React.ReactNode }) {
  const loc = useLocation();
  if (isLoggedIn()) {
    return <Navigate to="/overview" state={{ from: loc }} replace />;
  }
  return <>{children}</>;
}
function NotFoundSmart() {
  return <Navigate to={isLoggedIn() ? "/overview" : "/auth/login"} replace />;
}

// ---------- Inner router ----------
function AppRouterInner() {
  return (
    <Suspense fallback={<div className="p-6">Loading…</div>}>
      <Routes>
        {/* Auth-first */}
        <Route
          path="/auth/login"
          element={
            <LoginRouteGuard>
              <Login />
            </LoginRouteGuard>
          }
        />
        <Route path="/auth/logout" element={<Logout />} />

        {/* Root → smart redirect */}
        <Route path="/" element={<LandingRedirect />} />

        {/* Protected app */}
        <Route
          path="/"
          element={
            <Protected>
              <ThemeProvider>
                <BootGate>
                  <AppShell />
                </BootGate>
              </ThemeProvider>
            </Protected>
          }
        >
          <Route path="overview" element={<Overview />} />

          {/* COMPANY / ACCOUNT */}
          <Route path="company/profile" element={<CompanyProfile />} />
          <Route path="company/details" element={<CompanyDetails />} />
          <Route path="company/branches" element={<BranchesList />} />
          <Route path="platform/branding" element={<PlatformBranding />} />
          <Route path="account/profile" element={<UserProfile />} />
          <Route path="account/password" element={<ChangePassword />} />
          <Route path="form-roles" element={<RoleClientFieldsPage />} />

          {/* ADMIN */}
          <Route path="admin/roles">
            <Route index element={<RolesList />} />
            <Route path="new" element={<NewRole />} />
            <Route path=":id" element={<EditRole />} />
            
          </Route>
          <Route path="admin/users">
            <Route index element={<UsersList />} />
            <Route path="new" element={<NewUser />} />
            <Route path=":id" element={<EditUser />} />
            <Route path=":id/view" element={<ViewUser />} />
            <Route path=":id/tenant" element={<AssignTenant />} />
            <Route path=":id/password" element={<SetUserPassword />} />
          </Route>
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

          {/* CLIENTS */}
          <Route path="clients">
            <Route index element={<ClientsList />} />
            <Route path="new" element={<NewClient />} />
            <Route path=":id" element={<ViewClient />} />
            <Route path=":id/edit" element={<EditClient />} />
            <Route path=":id/kyc" element={<ClientKYC />} />
          </Route>

          {/* GROUPS & MEMBERSHIPS */}
          <Route path="groups">
            <Route index element={<ListGroups />} />
            <Route path="new" element={<NewGroup />} />
            <Route path=":id" element={<ViewGroup />} />
            <Route path=":id/edit" element={<EditGroup />} />
          </Route>
          <Route path="group-memberships">
            <Route index element={<ListGroupMemberships />} />
            <Route path="new" element={<NewGroupMembership />} />
            <Route path=":id/edit" element={<EditGroupMembership />} />
          </Route>

          {/* MEETINGS */}
          <Route path="meetings">
            <Route index element={<ListMeetings />} />
            <Route path="new" element={<NewMeeting />} />
            <Route path=":id/edit" element={<EditMeeting />} />
          </Route>

          {/* COLLECTIONS */}
          <Route path="collections">
            <Route path="due" element={<CollectionsDue />} />
            <Route path="ptp">
              <Route index element={<ListPTP />} />
              <Route path="new" element={<NewPTP />} />
              <Route path=":id/edit" element={<EditPTP />} />
            </Route>
            <Route path="writeoffs" element={<ListWriteOffs />} />
          </Route>

          {/* PRODUCTS */}
          <Route path="products">
            <Route path="loan-products">
              <Route index element={<LoanProductsList />} />
              <Route path="new" element={<NewLoanProduct />} />
              <Route path=":id/edit" element={<EditLoanProduct />} />
              <Route path=":id/preview" element={<PreviewLoanProduct />} />
              <Route path=":productId/fees">
                <Route index element={<ProductFeesList />} />
                <Route path="new" element={<NewProductFee />} />
                <Route path=":id/edit" element={<EditProductFee />} />
              </Route>
              <Route path=":productId/penalties">
                <Route index element={<ProductPenaltiesList />} />
                <Route path="new" element={<NewProductPenalty />} />
                <Route path=":id/edit" element={<EditProductPenalty />} />
              </Route>
            </Route>

            <Route path="holidays">
              <Route index element={<HolidaysList />} />
              <Route path="new" element={<NewHoliday />} />
              <Route path=":id/edit" element={<EditHoliday />} />
            </Route>
          </Route>

          {/* ACCOUNTING */}
          <Route path="accounting">
            <Route path="gl-accounts">
              <Route index element={<GLAccountsList />} />
              <Route path="new" element={<NewGLAccount />} />
              <Route path=":id/edit" element={<EditGLAccount />} />
            </Route>
            <Route path="journals">
              <Route index element={<JournalsList />} />
              <Route path=":id" element={<ViewJournal />} />
            </Route>
            <Route path="trial-balance" element={<TrialBalance />} />
          </Route>

          {/* COMPLIANCE */}
          <Route path="compliance">
            <Route path="crb">
              <Route index element={<ListCRBBatches />} />
              <Route path="new" element={<NewCRBBatch />} />
              <Route path=":id" element={<ViewCRBBatch />} />
            </Route>
          </Route>

          {/* LOANS */}
          <Route path="loans">
            <Route index element={<ListLoans />} />
            <Route path="new" element={<NewLoan />} />
            <Route path=":id" element={<ViewLoan />} />
            <Route path=":id/edit" element={<EditLoan />} />
          </Route>

          {/* NOTIFICATIONS */}
          <Route path="notifications">
            <Route path="send" element={<NewSend />} />
            <Route path="templates">
              <Route index element={<TemplatesList />} />
              <Route path="new" element={<NewTemplate />} />
              <Route path=":id/edit" element={<EditTemplate />} />
            </Route>
            <Route path="outbox">
              <Route index element={<OutboxList />} />
              <Route path=":id" element={<ViewMessage />} />
            </Route>
            <Route path="otp">
              <Route path="request" element={<OTPRequestPage />} />
              <Route path="verify" element={<OTPVerifyPage />} />
            </Route>
          </Route>

          {/* EXPORTS */}
          <Route path="exports">
            <Route path="full" element={<ExportFull />} />
            <Route path="tenant" element={<ExportTenant />} />
            <Route path="group" element={<ExportGroup />} />
            <Route path="client" element={<ExportClient />} />
            <Route path="import" element={<ImportData />} />
          </Route>

          {/* REPORTS */}
          <Route path="reports">
            <Route path="collections" element={<CollectionsReport />} />
            <Route path="disbursements" element={<DisbursementsReport />} />
            <Route path="par" element={<PARReport />} />
            <Route path="vintage" element={<VintageReport />} />
          </Route>
        </Route>

        {/* Smart 404 */}
        <Route path="*" element={<NotFoundSmart />} />
      </Routes>
    </Suspense>
  );
}

// ---------- Export root router ----------
export default function AppRouter() {
  return (
    <BrowserRouter>
      <AppRouterInner />
    </BrowserRouter>
  );
}
