import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();

  // ako nije loginovan
  if (!user) {
    redirect("/login");
  }

  const email = user.emailAddresses[0]?.emailAddress;

  // ako nije vlasnik
  if (email !== ADMIN_EMAIL) {
    redirect("/unauthorized");
  }

  return (
    <div>
      {children}
    </div>
  );
}