"use client";
import AdminLayout from '../admin-ui/components/AdminLayout';
import UserList from '../admin-ui/pages/user/UserList';

export default function UserListPage() {
  return (
    <AdminLayout>
      <UserList />
    </AdminLayout>
  );
}
