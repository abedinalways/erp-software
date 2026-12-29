import { PERMISSIONS, type PermissionKey } from '@expotrims/shared-types';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  Boxes,
  Building2,
  Factory,
  FileSpreadsheet,
  FlaskConical,
  Landmark,
  Layers,
  LayoutDashboard,
  Package,
  PieChart,
  ReceiptText,
  Recycle,
  ScrollText,
  Send,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Truck,
  UserCog,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: PermissionKey;
  keywords?: string[];
}

export interface NavGroup {
  title: string;
  items: readonly NavItem[];
}

export const ERP_NAV_GROUPS: readonly NavGroup[] = [
  {
    title: 'Overview',
    items: [
      {
        label: 'Dashboard',
        href: '/',
        icon: LayoutDashboard,
        keywords: ['home', 'overview', 'workspace'],
      },
    ],
  },
  {
    title: 'Sales & Marketing',
    items: [
      {
        label: 'Buyer Companies',
        href: '/companies',
        icon: Building2,
        permission: PERMISSIONS.COMPANIES_VIEW,
        keywords: ['buyers', 'garments', 'factories', 'merchandisers', 'crm'],
      },
      {
        label: 'Samples & Costing',
        href: '/samples',
        icon: FlaskConical,
        permission: PERMISSIONS.SAMPLES_VIEW,
        keywords: ['sample', 'costing', 'quotation', 'margin', 'marketing'],
      },
      {
        label: 'Sales Orders',
        href: '/orders',
        icon: ShoppingBag,
        permission: PERMISSIONS.ORDERS_VIEW,
        keywords: ['order', 'work order', 'po', 'style', 'draft'],
      },
      {
        label: 'Proforma Invoices',
        href: '/pi',
        icon: FileSpreadsheet,
        permission: PERMISSIONS.PI_VIEW,
        keywords: ['pi', 'proforma', 'consolidated', 'lc', 'commercial'],
      },
    ],
  },
  {
    title: 'Production & Delivery',
    items: [
      {
        label: 'Production & QC',
        href: '/production',
        icon: Factory,
        permission: PERMISSIONS.PRODUCTION_VIEW,
        keywords: ['production', 'job card', 'qc', 'machine', 'factory'],
      },
      {
        label: 'Delivery & Challans',
        href: '/delivery',
        icon: Send,
        permission: PERMISSIONS.DELIVERY_VIEW,
        keywords: ['delivery', 'challan', 'gate pass', 'shipment'],
      },
    ],
  },
  {
    title: 'Commercial & Banking',
    items: [
      {
        label: 'L/C Management',
        href: '/lc',
        icon: Landmark,
        permission: PERMISSIONS.LC_VIEW,
        keywords: ['lc', 'letter of credit', 'b2b', 'negotiation', 'amendment'],
      },
      {
        label: 'Buyer Bills',
        href: '/bills',
        icon: ReceiptText,
        permission: PERMISSIONS.BILLS_VIEW,
        keywords: ['bill', 'invoice', 'commercial', 'challan', 'payment'],
      },
      {
        label: 'Bank & Cash Accounts',
        href: '/banking',
        icon: Wallet,
        permission: PERMISSIONS.BANK_ACCOUNTS_VIEW,
        keywords: ['bank', 'mfs', 'bkash', 'nagad', 'cash', 'contra', 'transfer'],
      },
    ],
  },
  {
    title: 'Accounts & Finance',
    items: [
      {
        label: 'Buyer Receivables',
        href: '/receivables',
        icon: ArrowDownLeft,
        permission: PERMISSIONS.RECEIVABLES_VIEW,
        keywords: ['ar', 'receivable', 'aging', 'due', 'buyer'],
      },
      {
        label: 'Supplier Payables',
        href: '/payables',
        icon: ArrowUpRight,
        permission: PERMISSIONS.PAYABLES_VIEW,
        keywords: ['ap', 'payable', 'supplier bill', 'grn', 'vendor'],
      },
      {
        label: 'Monthly Expenses',
        href: '/expenses',
        icon: PieChart,
        permission: PERMISSIONS.EXPENSES_VIEW,
        keywords: ['expense', 'rent', 'salary', 'utility', 'overhead'],
      },
      {
        label: 'MIS Reports & Export',
        href: '/reports',
        icon: BarChart3,
        permission: PERMISSIONS.REPORTS_VIEW,
        keywords: ['mis', 'analytics', 'profitability', 'excel', 'csv', 'export'],
      },
    ],
  },
  {
    title: 'Stock & Procurement',
    items: [
      {
        label: 'Raw Material Stock',
        href: '/raw-materials',
        icon: Boxes,
        permission: PERMISSIONS.RAW_MATERIALS_VIEW,
        keywords: ['yarn', 'lot', 'shade', 'color', 'store'],
      },
      {
        label: 'Finished Goods',
        href: '/inventory',
        icon: Package,
        permission: PERMISSIONS.INVENTORY_VIEW,
        keywords: ['inventory', 'finished', 'stock'],
      },
      {
        label: 'Wastage & Scrap',
        href: '/wastage',
        icon: Recycle,
        permission: PERMISSIONS.WASTAGE_VIEW,
        keywords: ['wastage', 'jhut', 'scrap', 'sales'],
      },
      {
        label: 'Purchases & GRN',
        href: '/purchase',
        icon: ShoppingCart,
        permission: PERMISSIONS.PURCHASE_VIEW,
        keywords: ['po', 'grn', 'procurement', 'receive'],
      },
      {
        label: 'Suppliers',
        href: '/suppliers',
        icon: Truck,
        permission: PERMISSIONS.SUPPLIERS_VIEW,
        keywords: ['vendors', 'yarn supplier'],
      },
    ],
  },
  {
    title: 'Master Catalogues',
    items: [
      {
        label: 'Item Catalogue',
        href: '/item-catalogue',
        icon: Layers,
        keywords: ['trims', 'drawstring', 'elastic', 'label', 'hangtag'],
      },
      {
        label: 'RM Catalogue',
        href: '/rm-catalogue',
        icon: Boxes,
        keywords: ['yarn', 'polyester', 'cotton', 'rubber', 'rm'],
      },
    ],
  },
  {
    title: 'Administration',
    items: [
      {
        label: 'Employees & RBAC',
        href: '/employees',
        icon: Users,
        permission: PERMISSIONS.EMPLOYEES_VIEW,
        keywords: ['staff', 'users', 'roles', 'permissions'],
      },
      {
        label: 'Audit Logs',
        href: '/audit-logs',
        icon: ScrollText,
        permission: PERMISSIONS.AUDIT_LOGS_VIEW,
        keywords: ['history', 'security', 'activity'],
      },
      {
        label: 'Organization Settings',
        href: '/settings',
        icon: Settings,
        keywords: ['company', 'letterhead', 'prefix', 'theme', 'skin'],
      },
      {
        label: 'Account & Security',
        href: '/profile',
        icon: UserCog,
        keywords: ['password', 'profile', 'sessions'],
      },
    ],
  },
];

export const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/companies': 'Buyer Companies',
  '/samples': 'Samples & Costing',
  '/orders': 'Sales Orders',
  '/orders/new': 'New Sales Order',
  '/pi': 'Proforma Invoices',
  '/production': 'Production & QC',
  '/delivery': 'Delivery & Challans',
  '/lc': 'Commercial L/C Management',
  '/bills': 'Buyer Bills & Payments',
  '/banking': 'Bank, MFS & Cash Accounts',
  '/receivables': 'Buyer Receivables & Aging',
  '/payables': 'Supplier Payables & Bills',
  '/expenses': 'Monthly Expenses & Analytics',
  '/reports': 'Executive MIS Reports & Export',
  '/raw-materials': 'Raw Material Stock',
  '/inventory': 'Finished Goods Inventory',
  '/wastage': 'Wastage & Scrap Sales',
  '/purchase': 'Purchases & GRN',
  '/suppliers': 'Suppliers',
  '/item-catalogue': 'Item Catalogue',
  '/rm-catalogue': 'Raw Material Catalogue',
  '/employees': 'Employees & RBAC',
  '/audit-logs': 'Audit Logs',
  '/settings': 'Organization Settings',
  '/profile': 'Account & Security',
};

export const ALL_NAV_ITEMS: readonly NavItem[] = ERP_NAV_GROUPS.flatMap(
  (group) => group.items,
);
