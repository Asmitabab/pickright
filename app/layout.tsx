import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/app/context/AuthContext"; // Import the provider

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Talentex HR Dashboard",
  description: "Find the best talent",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider> {/* Wrap your entire app */}
          <main className="bg-gray-100 min-h-screen font-sans">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
