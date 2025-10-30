'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { MainLayout } from '@/components/layout'
import { Breadcrumb } from '@/components/layout/Breadcrumb'
import { AppDetailHeader } from '@/components/features/apps/AppDetailHeader'
import { AppMediaGallery } from '@/components/features/apps/AppMediaGallery'
import { AppDescription } from '@/components/features/apps/AppDescription'
import { AppTechSpecs } from '@/components/features/apps/AppTechSpecs'
import { AppReviews } from '@/components/features/apps/AppReviews'
import { AppRecommendations } from '@/components/features/apps/AppRecommendations'
import { InvestmentStats } from '@/components/features/investments/InvestmentStats'
import { InvestorWall } from '@/components/features/investments/InvestorWall'
import { SponsorshipForm } from '@/components/features/investments/SponsorshipForm'
import { InvestmentForm } from '@/components/features/investments/InvestmentForm'
import { LoadingSpinner } from '@/components/common'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Heart, TrendingUp } from 'lucide-react'
import { App, Review } from '@/types'
import { ApiResponse } from '@/types'
import { toast } from 'react-hot-toast'

export default function AppDetailPage() {
  const params = useParams()
  const appId = params.id as string
  const { data: session } = useSession()
  const router = useRouter()

  const [app, setApp] = useState<App | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showSponsorshipForm, setShowSponsorshipForm] = useState(false)
  const [showInvestmentForm, setShowInvestmentForm] = useState(false)

  useEffect(() => {
    const fetchAppDetails = async () => {
      try {
        setLoading(true)
        setError(null)

        // Fetch app details
        const appResponse = await fetch(`/api/apps/${appId}`)
        const appData: ApiResponse<App> = await appResponse.json()
        console.log("api appData ===========", appData);
        if (!appData.success || !appData.data?.app) {
          throw new Error(appData.error?.message || '應用程式不存在')
        }

        setApp(appData.data?.app)

        // Fetch reviews
        const reviewsResponse = await fetch(`/api/reviews?appId=${appId}&limit=10`)
        const reviewsData: ApiResponse<{ reviews: Review[] }> = await reviewsResponse.json()
        console.log("api reviewsData ===========", reviewsData);
        if (reviewsData.success && reviewsData.data) {
          setReviews(reviewsData.data.reviews)
        }

      } catch (err) {
        setError(err instanceof Error ? err.message : '載入失敗')
      } finally {
        setLoading(false)
      }
    }

    if (appId) {
      fetchAppDetails()
    }
  }, [appId])

  const handleSponsor = () => {
    if (!session) {
      toast.error('Please sign in to sponsor')
      router.push('/auth/signin')
      return
    }
    setShowSponsorshipForm(true)
  }

  const handleInvest = () => {
    if (!session) {
      toast.error('Please sign in to invest')
      router.push('/auth/signin')
      return
    }
    setShowInvestmentForm(true)
  }

  const handleFormSuccess = () => {
    setShowSponsorshipForm(false)
    setShowInvestmentForm(false)
    // Optionally refresh investment stats
  }

  const handleFormCancel = () => {
    setShowSponsorshipForm(false)
    setShowInvestmentForm(false)
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <LoadingSpinner size="lg" />
          </div>
        </div>
      </MainLayout>
    )
  }

  console.log("error 1111 ===========", error);
  console.log("app 2222 ===========", app);

  if (error || !app) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">載入失敗</h2>
            <p className="text-gray-600 mb-4">{error || '應用程式不存在'}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              重新載入
            </button>
          </div>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Breadcrumb
            type="app"
            data={{ title: app.title, category: app.category }}
          />
        </div>

        {/* App Header */}
        <AppDetailHeader app={app} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Media Gallery */}
            {/*  <AppMediaGallery media={app.media} title={app.title} />
 */}
            {/* Description */}
            {/*  <AppDescription
              description={app.longDescription}
              features={app.features}
            /> */}

            {/* Reviews */}
            {/*  <AppReviews
              appId={app._id.toString()}
              reviews={reviews}
              stats={app.stats}
            /> */}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Investment Stats */}
            {/*     <InvestmentStats
              appId={app._id.toString()}
              showRecentInvestors={true}
            /> */}

            {/* Support Actions */}
            {/*  <div className="space-y-3">
              <Button
                onClick={handleSponsor}
                className="w-full bg-pink-600 hover:bg-pink-700"
              >
                <Heart className="w-4 h-4 mr-2" />
                Sponsor this App
              </Button>
              <Button
                onClick={handleInvest}
                variant="outline"
                className="w-full border-green-600 text-green-700 hover:bg-green-50"
              >
                <TrendingUp className="w-4 h-4 mr-2" />
                Invest in this App
              </Button>
            </div> */}

            {/* Tech Specs */}
            {/*    <AppTechSpecs
              techStack={app.techStack}
              requirements={app.requirements}
              category={app.category}
              tags={app.tags}
            /> */}

            {/* Recommendations */}
            {/*    <AppRecommendations
              currentAppId={app._id.toString()}
              category={app.category}
              tags={app.tags}
            /> */}
          </div>
        </div>

        {/* Investor Wall */}
        {/*   <div className="mt-12">
          <InvestorWall
            appId={app._id.toString()}
            title={`${app.title} Supporters`}
            showTopInvestors={true}
            maxInvestors={50}
          />
        </div> */}
      </div>

      {/* Sponsorship Modal */}
      <Modal
        isOpen={showSponsorshipForm}
        onClose={handleFormCancel}
        title="Support with Sponsorship"
      >
        <SponsorshipForm
          appId={app._id.toString()}
          appTitle={app.title}
          onSuccess={handleFormSuccess}
          onCancel={handleFormCancel}
        />
      </Modal>

      {/* Investment Modal */}
      <Modal
        isOpen={showInvestmentForm}
        onClose={handleFormCancel}
        title="Make an Investment"
      >
        <InvestmentForm
          appId={app._id.toString()}
          appTitle={app.title}
          onSuccess={handleFormSuccess}
          onCancel={handleFormCancel}
        />
      </Modal>
    </MainLayout>
  )
}