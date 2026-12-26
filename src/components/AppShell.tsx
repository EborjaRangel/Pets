import { auth, signOut } from "@/lib/auth";
import { AppChrome } from "@/components/AppChrome";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const role = session?.user?.role;

  return (
    <AppChrome
      signedIn={Boolean(session?.user)}
      name={session?.user?.name}
      role={role}
      signOut={
        session?.user ? (
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button className="underline" type="submit">
              Salir
            </button>
          </form>
        ) : null
      }
    >
      {children}
    </AppChrome>
  );
}
