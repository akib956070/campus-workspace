import { Outlet } from "react-router-dom";
import Navbar from "@/components/Navbar";

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="container flex-1 py-8 md:py-12">
        <Outlet />
      </main>
      <footer className="border-t py-6">
        <p className="container text-sm text-muted-foreground">
          Campus Workspace. Sign-in is limited to verified institutional (@ac.bd) email addresses.
        </p>
      </footer>
    </div>
  );
}
