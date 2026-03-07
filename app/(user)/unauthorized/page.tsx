import { SignOutButton } from "@clerk/nextjs";
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-bold">Access denied</h1>

        <p className="text-gray-500">
          You are logged in with an account that does not have admin access.
        </p>

        <SignOutButton>
          <button className="px-4 py-2 bg-black text-white rounded">
            Sign out and login with another account
          </button>
        </SignOutButton>
      </div>
    </div>
  );
}