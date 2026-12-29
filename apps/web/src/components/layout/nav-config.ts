import { PERMISSIONS, type PermissionKey } from '@expotrims/shared-types';
import {
  Boxes,
  Building2,
  FileSpreadsheet,
  FlaskConical,
  Layers,
  LayoutDashboard,
  ScrollText,
  Settings,
  ShoppingBag,
  UserCog,
  Users,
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
    title: 'Master Catalogues',
    items: [
      {
        label: 'Item Catalogue',
        href: '/item-catalogue',
        icon: Layers,
        keywords: ['trims', 'drawstring', 'elastic', 'label', 'hangtag'],
      },
      {
        label: 'Raw Materials',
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
