import "./globals.css";

export const metadata = {
  title: "Rizqi — Freelance Vibe Engineer",
  description: "Just Do It. Rizqi's portfolio, presented as a macOS desktop in your browser.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
