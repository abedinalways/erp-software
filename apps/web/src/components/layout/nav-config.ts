import { PERMISSIONS, type PermissionKey } from '@expotrims/shared-types';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  BarChart3,
  Boxes,
  Briefcase,
  Building2,
  Calculator,
  ClipboardCheck,
  Factory,
  FileSpreadsheet,
  FlaskConical,
  GitBranch,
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
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Tablet,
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
    title: 'Sales',
    items: [
      {
        label: 'Factories',
        href: '/companies',
        icon: Building2,
        permission: PERMISSIONS.COMPANIES_VIEW,
        keywords: ['factories', 'companies', 'buyers', 'garments', 'crm'],
      },
      {
        label: 'Buying houses',
        href: '/buying-houses',
        icon: Briefcase,
        permission: PERMISSIONS.COMPANIES_VIEW,
        keywords: ['buying house', 'agent', 'merchandiser'],
      },
      {
        label: 'Samples',
        href: '/samples',
        icon: FlaskConical,
        permission: PERMISSIONS.SAMPLES_VIEW,
        keywords: ['sample', 'costing', 'quotation', 'margin'],
      },
      {
        label: 'Orders',
        href: '/orders',
        icon: ShoppingBag,
        permission: PERMISSIONS.ORDERS_VIEW,
        keywords: ['order', 'work order', 'po', 'style', 'draft'],
      },
      {
        label: 'PI',
        href: '/pi',
        icon: FileSpreadsheet,
        permission: PERMISSIONS.PI_VIEW,
        keywords: ['pi', 'proforma', 'consolidated'],
      },
    ],
  },
  {
    title: 'Production',
    items: [
      {
        label: 'Processing',
        href: '/processing',
        icon: GitBranch,
        permission: PERMISSIONS.PROCESSING_VIEW,
        keywords: ['processing', 'routing', 'allocate', 'production', 'purchase'],
      },
      {
        label: 'Production orders',
        href: '/production',
        icon: Factory,
        permission: PERMISSIONS.PRODUCTION_VIEW,
        keywords: ['production', 'job card', 'qc', 'machine'],
      },
      {
        label: 'Shop-floor mode',
        href: '/shop-floor',
        icon: Tablet,
        permission: PERMISSIONS.PRODUCTION_VIEW,
        keywords: ['tablet', 'shop floor', 'savar', 'supervisor', 'qc'],
      },
      {
        label: 'BOM & Consumption',
        href: '/bom',
        icon: Calculator,
        permission: PERMISSIONS.PRODUCTION_VIEW,
        keywords: ['bom', 'recipe', 'consumption', 'yarn', 'wastage'],
      },
      {
        label: 'Lab-Dip & Compliance',
        href: '/lab-compliance',
        icon: Award,
        permission: PERMISSIONS.SAMPLES_VIEW,
        keywords: ['lab dip', 'shade', 'dyeing', 'oeko-tex', 'fsc', 'certificate'],
      },
      {
        label: 'Delivery',
        href: '/delivery',
        icon: Send,
        permission: PERMISSIONS.DELIVERY_VIEW,
        keywords: ['delivery', 'challan', 'gate pass', 'dispatch'],
      },
    ],
  },
  {
    title: 'Stock',
    items: [
      {
        label: 'Inventory',
        href: '/inventory',
        icon: Package,
        permission: PERMISSIONS.INVENTORY_VIEW,
        keywords: ['inventory', 'finished', 'stock'],
      },
      {
        label: 'Raw materials',
        href: '/raw-materials',
        icon: Boxes,
        permission: PERMISSIONS.RAW_MATERIALS_VIEW,
        keywords: ['yarn', 'lot', 'shade', 'color', 'store'],
      },
      {
        label: 'Wastage',
        href: '/wastage',
        icon: Recycle,
        permission: PERMISSIONS.WASTAGE_VIEW,
        keywords: ['wastage', 'jhut', 'scrap', 'sales'],
      },
      {
        label: 'Purchase',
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
    title: 'Commercial',
    items: [
      {
        label: 'PI statement',
        href: '/pi-status',
        icon: ClipboardCheck,
        permission: PERMISSIONS.PI_VIEW,
        keywords: ['pi statement', 'pi status', 'commercial', 'tracking'],
      },
      {
        label: 'LC statement',
        href: '/lc',
        icon: Landmark,
        permission: PERMISSIONS.LC_VIEW,
        keywords: ['lc', 'letter of credit', 'b2b', 'negotiation'],
      },
      {
        label: 'Bills',
        href: '/bills',
        icon: ReceiptText,
        permission: PERMISSIONS.BILLS_VIEW,
        keywords: ['bill', 'invoice', 'commercial', 'challan'],
      },
      {
        label: 'Bank accounts',
        href: '/banking',
        icon: Wallet,
        permission: PERMISSIONS.BANK_ACCOUNTS_VIEW,
        keywords: ['bank', 'mfs', 'bkash', 'nagad', 'cash', 'contra'],
      },
      {
        label: 'Bond register',
        href: '/bond-register',
        icon: ShieldCheck,
        permission: PERMISSIONS.REPORTS_VIEW,
        keywords: ['bond', 'customs', 'form-16', 'ud', 'sticker'],
      },
    ],
  },
  {
    title: 'Accounts',
    items: [
      {
        label: 'Receivables',
        href: '/receivables',
        icon: ArrowDownLeft,
        permission: PERMISSIONS.RECEIVABLES_VIEW,
        keywords: ['ar', 'receivable', 'aging', 'due'],
      },
      {
        label: 'Payables',
        href: '/payables',
        icon: ArrowUpRight,
        permission: PERMISSIONS.PAYABLES_VIEW,
        keywords: ['ap', 'payable', 'grn', 'vendor'],
      },
      {
        label: 'Supplier bills',
        href: '/supplier-bills',
        icon: ReceiptText,
        permission: PERMISSIONS.SUPPLIER_BILLS_VIEW,
        keywords: ['supplier bill', 'grn billing', 'ap'],
      },
      {
        label: 'Expenses',
        href: '/expenses',
        icon: PieChart,
        permission: PERMISSIONS.EXPENSES_VIEW,
        keywords: ['expense', 'rent', 'salary', 'utility'],
      },
      {
        label: 'Reports',
        href: '/reports',
        icon: BarChart3,
        permission: PERMISSIONS.REPORTS_VIEW,
        keywords: ['mis', 'analytics', 'profitability', 'excel', 'csv'],
      },
    ],
  },
  {
    title: 'Admin',
    items: [
      {
        label: 'Item catalogue',
        href: '/item-catalogue',
        icon: Layers,
        keywords: ['trims', 'drawstring', 'elastic', 'label'],
      },
      {
        label: 'RM catalogue',
        href: '/rm-catalogue',
        icon: Boxes,
        keywords: ['yarn', 'polyester', 'cotton', 'rubber'],
      },
      {
        label: 'Employees',
        href: '/employees',
        icon: Users,
        permission: PERMISSIONS.EMPLOYEES_VIEW,
        keywords: ['staff', 'users', 'roles', 'permissions'],
      },
      {
        label: 'Audit logs',
        href: '/audit-logs',
        icon: ScrollText,
        permission: PERMISSIONS.AUDIT_LOGS_VIEW,
        keywords: ['history', 'security', 'activity'],
      },
      {
        label: 'Settings',
        href: '/settings',
        icon: Settings,
        keywords: ['company', 'letterhead', 'prefix', 'theme'],
      },
      {
        label: 'Account',
        href: '/profile',
        icon: UserCog,
        keywords: ['password', 'profile', 'sessions'],
      },
    ],
  },
];

export const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/companies': 'Factories',
  '/buying-houses': 'Buying houses',
  '/samples': 'Samples & Costing',
  '/orders': 'Orders',
  '/orders/new': 'New Order',
  '/pi': 'Proforma Invoices (PI)',
  '/pi-status': 'PI statement',
  '/processing': 'Processing',
  '/production': 'Production orders',
  '/shop-floor': 'Savar Factory Shop-Floor Mode',
  '/bom': 'BOM & Consumption Calculator',
  '/lab-compliance': 'Lab-Dip & Compliance Certificates',
  '/delivery': 'Delivery',
  '/inventory': 'Inventory',
  '/raw-materials': 'Raw materials',
  '/wastage': 'Wastage',
  '/purchase': 'Purchase',
  '/suppliers': 'Suppliers',
  '/lc': 'LC statement',
  '/bills': 'Bills',
  '/banking': 'Bank accounts',
  '/bond-register': 'Customs Bond Register',
  '/receivables': 'Receivables',
  '/payables': 'Payables',
  '/supplier-bills': 'Supplier bills',
  '/expenses': 'Expenses',
  '/expenses/conveyance': 'Conveyance Claim Form',
  '/reports': 'Executive MIS Reports',
  '/item-catalogue': 'Item catalogue',
  '/rm-catalogue': 'RM catalogue',
  '/employees': 'Employees',
  '/audit-logs': 'Audit logs',
  '/settings': 'Settings',
  '/profile': 'Account & Security',
};

export const ALL_NAV_ITEMS: readonly NavItem[] = ERP_NAV_GROUPS.flatMap(
  (group) => group.items,
);
