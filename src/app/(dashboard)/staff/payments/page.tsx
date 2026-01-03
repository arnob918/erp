import { getStaffPayments, getStaff } from "@/actions/staff";
import { StaffPaymentsClient } from "./StaffPaymentsClient";

export default async function StaffPaymentsPage() {
  const [payments, staff] = await Promise.all([getStaffPayments(), getStaff()]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <StaffPaymentsClient payments={payments as any} staff={staff as any} />;
}
