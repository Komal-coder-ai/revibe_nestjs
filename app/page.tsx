

"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const AdminLogin = dynamic(() => import("./admin-ui/pages/login/AdminLogin"));
const AdminProfile = dynamic(() => import("./admin-ui/pages/profile/AdminProfile"));
const AdminLayout = dynamic(() => import("./admin-ui/components/AdminLayout"));
  
export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState<null | boolean>(null);

  useEffect(() => {
    const token = localStorage.getItem("adminAccessToken");
    setIsLoggedIn(!!token);
  }, []);

  if (isLoggedIn === null) {
    // Optionally, show a loading spinner here
    return null;
  }

  if (isLoggedIn) {
    return (
      <AdminLayout>
        <AdminProfile />
      </AdminLayout>
    );
  }

  return <AdminLogin />;
}
