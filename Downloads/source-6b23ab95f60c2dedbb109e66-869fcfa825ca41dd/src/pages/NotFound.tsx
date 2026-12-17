import { Link } from 'react-router-dom'
import { Logo } from '@/components/Logo'
import { buttonVariants } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <Logo />
      <div>
        <h1 className="text-lg font-semibold">Page not found</h1>
        <p className="mt-1 text-ink-2">The page you requested does not exist.</p>
      </div>
      <div className="flex gap-2">
        <Link to="/" className={buttonVariants({ variant: 'secondary' })}>Website</Link>
        <Link to="/app/dashboard" className={buttonVariants({ variant: 'primary' })}>Open workspace</Link>
      </div>
    </div>
  )
}
