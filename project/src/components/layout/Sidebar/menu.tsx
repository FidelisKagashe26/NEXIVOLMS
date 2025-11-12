import React from "react";
import type { MenuItem } from "./types";
import {
  LayoutDashboard,
  Building2,
  Users,
  UserSquare2,
  CalendarClock,
  Blocks,
  AlarmClock,
  FileBox,
  BadgePercent,
  Bell,
  Inbox,
  MessageSquareText,
  ShieldAlert,
  BarChart3,
  LineChart,
  PiggyBank,
  BookOpenText,
  ShieldCheck,
  Settings2,
} from "lucide-react";

const menu: MenuItem[] = [
  { label: "Dashboard", i18nKey: "dashboard", to: "/", icon: <LayoutDashboard size={16} /> },

  {
    label: "Company",
    i18nKey: "company",
    icon: <Building2 size={16} />,
    children: [
      { label: "Company Profile", i18nKey: "company_profile", to: "/company/profile", icon: <Settings2 size={14} />, perm: "tenants.change_tenant_details" },
      { label: "Company Details", i18nKey: "company_details", to: "/company/details", icon: <Settings2 size={14} />, perm: "tenants.view_tenants_details" },
      { label: "Platfrom Branding", i18nKey: "platform_profile", to: "/platform/branding", icon: <Settings2 size={14} />, perm: "tenants.view_tenant" },
    ],
  },

  {
    label: "Clients & Groups",
    i18nKey: "clients_groups",
    icon: <Users size={16} />,
    children: [
      { label: "Clients", i18nKey: "clients", to: "/clients", icon: <UserSquare2 size={14} />, perm: "clients.view_client" },
      { label: "Groups", i18nKey: "groups", to: "/groups", icon: <Blocks size={14} />, perm: "groupsapp.view_group" },
      { label: "Group Memberships", i18nKey: "group_memberships", to: "/group-memberships", icon: <Users size={14} />, perm: "groupsapp.view_groupmembership" },
      { label: "Meetings", i18nKey: "meetings", to: "/meetings", icon: <CalendarClock size={14} />, perm: "groupsapp.view_meeting" },
    ],
  },

  {
    label: "Loans",
    i18nKey: "loans",
    icon: <PiggyBank size={16} />,
    children: [
      { label: "All Loans", i18nKey: "all_loans", to: "/loans", icon: <FileBox size={14} />, perm: "loans.view_loan" },
      { label: "Arrears", i18nKey: "arrears", to: "/loans/arrears", icon: <AlarmClock size={14} />, perm: "loans.view_arrears" },
    ],
  },

  {
    label: "Collections",
    i18nKey: "collections",
    icon: <Inbox size={16} />,
    children: [
      { label: "Due Today", i18nKey: "due_today", to: "/collections/due", icon: <AlarmClock size={14} />, perm: "loans.view_arrears" },
      { label: "Promise To Pay (PTP)", i18nKey: "ptp", to: "/collections/ptp", icon: <MessageSquareText size={14} />, perm: "collectionsapp.view_promisetopay" },
      { label: "Write-offs", i18nKey: "write_offs", to: "/collections/writeoffs", icon: <ShieldAlert size={14} />, perm: "collectionsapp.view_writeoff" },
    ],
  },

  {
    label: "Products",
    i18nKey: "products",
    icon: <BadgePercent size={16} />,
    children: [
      { label: "Loan Products", i18nKey: "loan_products", to: "/products/loan-products", icon: <BadgePercent size={14} />, perm: "products.view_loanproduct" },
      { label: "Product Fees", i18nKey: "product_fees", to: "/products/loan-products/:productId/fees", icon: <BadgePercent size={14} />, perm: "products.view_productfee" },
      { label: "Penalties", i18nKey: "penalties", to: "/products/loan-products/:productId/penalties", icon: <ShieldAlert size={14} />, perm: "products.view_productpenalty" },
      { label: "Holidays", i18nKey: "holidays", to: "/products/holidays", icon: <CalendarClock size={14} />, perm: "products.view_holiday" },
    ],
  },

  {
    label: "Notifications",
    i18nKey: "notifications",
    icon: <Bell size={16} />,
    children: [
      { label: "Send Message", i18nKey: "send_message", to: "/notifications/send", icon: <MessageSquareText size={14} />, perm: "notifications.add_outboundmessage" },
      { label: "Templates", i18nKey: "templates", to: "/notifications/templates", icon: <Inbox size={14} />, perm: "notifications.view_notificationtemplate" },
      { label: "Outbox", i18nKey: "outbox", to: "/notifications/outbox", icon: <Inbox size={14} />, perm: "notifications.view_outboundmessage" },
      { label: "OTP Request", i18nKey: "otp_request", to: "/notifications/otp/request", icon: <Inbox size={14} />, perm: "notifications.add_otpcode" },
      { label: "OTP Verify", i18nKey: "otp_verify", to: "/notifications/otp/verify", icon: <Inbox size={14} />, perm: "notifications.view_otpcode" },
    ],
  },

  {
    label: "Reports",
    i18nKey: "reports",
    icon: <BarChart3 size={16} />,
    children: [
      { label: "Collections", i18nKey: "rpt_collections", to: "/reports/collections", icon: <LineChart size={14} />, perm: "loans.view_loan" },
      { label: "Disbursements", i18nKey: "disbursements", to: "/reports/disbursements", icon: <LineChart size={14} />, perm: "loans.view_disbursement" },
      { label: "Portfolio at Risk", i18nKey: "par", to: "/reports/par", icon: <LineChart size={14} />, perm: "loans.view_loan" },
      { label: "Vintage", i18nKey: "vintage", to: "/reports/vintage", icon: <LineChart size={14} />, perm: "loans.view_loan" },
    ],
  },

  {
    label: "Accounting",
    i18nKey: "accounting",
    icon: <BookOpenText size={16} />,
    children: [
      { label: "GL Accounts", i18nKey: "gl_accounts", to: "/accounting/gl-accounts", icon: <BookOpenText size={14} />, perm: "accounting.view_glaccount" },
      { label: "Journals", i18nKey: "journals", to: "/accounting/journals", icon: <BookOpenText size={14} />, perm: "accounting.view_journalentry" },
      { label: "Trial Balance", i18nKey: "trial_balance", to: "/accounting/trial-balance", icon: <BookOpenText size={14} />, perm: "accounting.view_trialbalance" },
    ],
  },

  {
    label: "Compliance",
    i18nKey: "compliance",
    icon: <ShieldCheck size={16} />,
    children: [
      { label: "CRB Batches", i18nKey: "crb_batches", to: "/compliance/crb", icon: <ShieldCheck size={14} />, perm: "compliance.view_crbbatch" },
    ],
  },

  {
    label: "Administration",
    i18nKey: "administration",
    icon: <Settings2 size={16} />,
    children: [
      { label: "Roles", i18nKey: "roles", to: "/admin/roles", icon: <Settings2 size={14} />, perm: "users.view_role" },
      { label: "Users", i18nKey: "users", to: "/admin/users", icon: <Users size={14} />, perm: "users.view_user" },
      { label: "Tenants", i18nKey: "tenants", to: "/admin/tenants", icon: <Building2 size={14} />, perm: "tenants.view_tenant" },
      {
        label: "Exports",
        i18nKey: "exports",
        children: [
          { label: "Export — Full", i18nKey: "export_full", to: "/exports/full", icon: <FileBox size={14} />, perm: "tenants.view_tenant" },
          { label: "Export — Tenant", i18nKey: "export_tenant", to: "/exports/tenant", icon: <FileBox size={14} />, perm: "tenants.view_tenant" },
          { label: "Export — Group", i18nKey: "export_group", to: "/exports/group", icon: <FileBox size={14} />, perm: "groupsapp.view_group" },
          { label: "Export — Client", i18nKey: "export_client", to: "/exports/client", icon: <FileBox size={14} />, perm: "clients.view_client" },
          { label: "Import Data", i18nKey: "import_data", to: "/exports/import", icon: <FileBox size={14} />, perm: "tenants.view_tenant" },
        ],
      },
      // Platform branding (superuser only) — route guarded
      {
        label: "Platform Branding",
        to: "/admin/platform-branding",
        icon: <Settings2 size={14} />,
        perm: "tenants.view_tenant",
      },
    ],
  },
];

export default menu;
