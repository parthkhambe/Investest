import { Link } from 'react-router-dom'
import PageWrapper from '../components/layout/PageWrapper'
import Button from '../components/ui/Button'

export default function NotFound() {
  return (
    <PageWrapper className="flex items-center justify-center">
      <div className="text-center max-w-sm mx-auto py-16">
        <div className="text-6xl mb-6" aria-hidden="true">📉</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-3">404 — Page not found</h1>
        <p className="text-sm text-gray-700 leading-relaxed mb-8">
          Looks like this page took a bigger drawdown than the 2008 crisis. Let's get
          you back to somewhere useful.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button variant="primary" as={Link} to="/">
            Back to Home
          </Button>
          <Button variant="secondary" as={Link} to="/portfolio-lab">
            Try Portfolio Lab
          </Button>
        </div>
      </div>
    </PageWrapper>
  )
}
