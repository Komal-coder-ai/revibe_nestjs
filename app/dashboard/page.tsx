"use client";
import AdminLayout from '../admin-ui/components/AdminLayout';
import AdminDashboard from '../admin-ui/pages/dashboard/AdminDashboard'; // If this path is incorrect, update to '../../admin-ui/pages/dashboard/AdminDashboard' or the correct relative path

export default function DashboardPage() {
  return (
    <AdminLayout>
      <AdminDashboard />
    </AdminLayout>
  );
}