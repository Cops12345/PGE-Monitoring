import './globals.css';

export const metadata = {
  title: 'PGE Smart Dashboard',
  description: 'Pertamina Geothermal Energy Dashboard',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
