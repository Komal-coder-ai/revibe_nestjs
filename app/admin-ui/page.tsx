"use client";
import dynamic from 'next/dynamic';
const AdminLogin = dynamic(() => import('./pages/login/AdminLogin'), { ssr: false });
const AdminLayout = dynamic(() => import('./components/AdminLayout'), { ssr: false });
// Correct import path for AdminDashboard component
const AdminDashboard = dynamic(() => import('../admin-ui/pages/dashboard/AdminDashboard'), { ssr: false });

export default function AdminHomePage() {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('adminAccessToken');
    if (token) {
      return (
        <AdminLayout>
          <AdminDashboard />
        </AdminLayout>
      );
    }
  }
  return <AdminLogin />;
}

