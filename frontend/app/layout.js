import ChatWidget from "../components/ChatWidget";
import Nav from "../components/Nav";
import "./globals.css";

export const metadata = {
  title: "Email Analyzer",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen">
          <Nav />
          <main className="mx-auto max-w-6xl px-6 py-6">{children}</main>
        </div>
        <ChatWidget />
      </body>
    </html>
  );
}
