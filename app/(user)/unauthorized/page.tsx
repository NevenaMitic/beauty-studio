import { SignOutButton } from "@clerk/nextjs";

export default function UnauthorizedPage() {
  return (
    <div className="flex h-screen items-center justify-center bg-white dark:bg-black">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-bold">Pristup odbijen</h1>

        <p className="text-muted-foreground">
          Prijavljeni ste sa nalogom koji nema administratorska prava.
        </p>

        <SignOutButton>
          <button className="px-4 py-2 bg-black text-white rounded dark:bg-white dark:text-black">
            Odjavite se i prijavite sa drugim nalogom
          </button>
        </SignOutButton>
      </div>
    </div>
  );
}