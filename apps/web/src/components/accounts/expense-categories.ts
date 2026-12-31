import type { ExpenseCategory } from '@expotrims/shared-types';

export const EXPENSE_CATEGORY_OPTIONS: readonly {
  value: ExpenseCategory;
  label: string;
}[] = [
  { value: 'CONVEYANCE', label: 'Conveyance' },
  { value: 'ENTERTAINMENT', label: 'Entertainment' },
  { value: 'UTILITIES', label: 'Utility (Electricity / Gas / Water)' },
  { value: 'FACTORY_RENT', label: 'Office & Factory Rent' },
  { value: 'OFFICE_SUPPLIES', label: 'Office Supplies' },
  { value: 'TELEPHONE_INTERNET', label: 'Telephone & Internet' },
  { value: 'MAINTENANCE', label: 'Maintenance & Repair' },
  { value: 'PRINTING_STATIONERY', label: 'Printing & Stationery' },
  { value: 'SECURITY', label: 'Security' },
  { value: 'STAFF_WELFARE', label: 'Staff Welfare' },
  { value: 'MARKETING_PROMOTION', label: 'Marketing & Promotion' },
  { value: 'SALARIES', label: 'Staff Salaries & Wages' },
  { value: 'TRANSPORT', label: 'Transport & Freight' },
  { value: 'BANK_CHARGES', label: 'Bank & L/C Charges' },
  { value: 'OFFICE_ADMIN', label: 'Office & Admin' },
  { value: 'OTHER', label: 'Miscellaneous' },
];

export const EXPENSE_CATEGORY_LABEL: Record<ExpenseCategory, string> =
  EXPENSE_CATEGORY_OPTIONS.reduce(
    (acc, item) => {
      acc[item.value] = item.label;
      return acc;
    },
    {} as Record<ExpenseCategory, string>,
  );
