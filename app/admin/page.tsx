import { notFound } from "next/navigation";
import AdminPanel from "./admin-panel";

export default function AdminPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <AdminPanel />;
}
