import "./globals.css";

export const metadata = {
  title: "AI Clinical Hub",
  description: "AI-Powered Doctors & Patient Management System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
