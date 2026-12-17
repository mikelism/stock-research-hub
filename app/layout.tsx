import "@fontsource-variable/inter";
import "./globals.css";
export const metadata = { title: "Signal · Stock Research Hub" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nb">
      <body>{children}</body>
    </html>
  );
}
