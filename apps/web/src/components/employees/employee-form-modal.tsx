'use client';

import { useEffect, useState, type FormEvent } from 'react';
import {
  SYSTEM_ROLE_PRESETS,
  type EmployeeItem,
  type PermissionKey,
  type SystemRolePreset,
} from '@expotrims/shared-types';
import { Button } from '@/components/ui/button';
import { InputField } from '@/components/ui/input-field';
import { Modal } from '@/components/ui/modal';
import { SelectField } from '@/components/ui/select-field';
import { extractApiErrorMessage } from '@/lib/api-error';
import {
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
} from '@/store/api/employees.api';
import { PermissionMatrix } from './permission-matrix';

interface EmployeeFormModalProps {
  open: boolean;
  editing: EmployeeItem | null;
  onClose: () => void;
}

const ROLE_OPTIONS = SYSTEM_ROLE_PRESETS.map((role) => ({
  value: role,
  label: role.replace(/_/g, ' '),
}));

export function EmployeeFormModal({
  open,
  editing,
  onClose,
}: EmployeeFormModalProps) {
  const [createEmployee, { isLoading: isCreating }] = useCreateEmployeeMutation();
  const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [designation, setDesignation] = useState('');
  const [rolePreset, setRolePreset] = useState<SystemRolePreset>('MARKETING');
  const [customPermissions, setCustomPermissions] = useState<PermissionKey[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setErrorMessage(null);
    if (editing) {
      setFullName(editing.fullName);
      setEmail(editing.email);
      setPassword('');
      setPhone(editing.phone ?? '');
      setDepartment(editing.department ?? '');
      setDesignation(editing.designation ?? '');
      setRolePreset(editing.rolePreset);
      setCustomPermissions(editing.customPermissions);
    } else {
      setFullName('');
      setEmail('');
      setPassword('');
      setPhone('');
      setDepartment('');
      setDesignation('');
      setRolePreset('MARKETING');
      setCustomPermissions([]);
    }
  }, [editing, open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    try {
      if (editing) {
        await updateEmployee({
          id: editing.id,
          body: {
            fullName: fullName.trim(),
            phone: phone.trim() || null,
            department: department.trim() || null,
            designation: designation.trim() || null,
            rolePreset,
            customPermissions,
          },
        }).unwrap();
      } else {
        await createEmployee({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          phone: phone.trim() || null,
          department: department.trim() || null,
          designation: designation.trim() || null,
          rolePreset,
          customPermissions,
        }).unwrap();
      }
      onClose();
    } catch (error: unknown) {
      setErrorMessage(extractApiErrorMessage(error, 'Could not save employee.'));
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={editing ? `Edit ${editing.fullName}` : 'Add New Employee'}
      description="Assign a role preset and optional extra permissions."
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        {errorMessage && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <InputField
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <InputField
            label="Work Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={Boolean(editing)}
            required
          />
          {!editing && (
            <InputField
              label="Initial Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              hint="Min 8 chars, 1 uppercase, 1 lowercase, 1 number."
              required
            />
          )}
          <InputField
            label="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <InputField
            label="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
          <InputField
            label="Designation"
            value={designation}
            onChange={(e) => setDesignation(e.target.value)}
          />
          <SelectField
            label="Role Preset"
            options={ROLE_OPTIONS}
            value={rolePreset}
            onChange={(e) => setRolePreset(e.target.value as SystemRolePreset)}
          />
        </div>

        <PermissionMatrix
          rolePreset={rolePreset}
          customPermissions={customPermissions}
          onChange={setCustomPermissions}
        />

        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isCreating || isUpdating}>
            {editing ? 'Save Changes' : 'Create Employee'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
