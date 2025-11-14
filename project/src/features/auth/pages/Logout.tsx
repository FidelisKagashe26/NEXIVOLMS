import React from "react";
import { useLogoutAction } from "@/features/auth/actions/useLogoutAction";

export default function Logout() {
  const logoutNow = useLogoutAction();
  React.useEffect(() => { void logoutNow(); }, [logoutNow]);
  return null;
}
