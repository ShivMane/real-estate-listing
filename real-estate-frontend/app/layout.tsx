import './globals.css'

export const metadata = {
  title: 'Real Estate - Find Your Dream Property',
  description: 'Browse luxury properties and find your perfect home',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}