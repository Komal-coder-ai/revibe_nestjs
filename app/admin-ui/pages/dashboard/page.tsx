"use client";
import React from 'react';
import AdminDashboard from './AdminDashboard';
import AdminLayout from '../../components/AdminLayout';

export default function DashboardPage() {
  return (
    <AdminLayout>
      <AdminDashboard />
    </AdminLayout>
  );
}
