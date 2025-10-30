import { Suspense } from 'react'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CreatorProfile from '@/components/features/creators/CreatorProfile'
import CreatorPortfolio from '@/components/features/creators/CreatorPortfolio'
import CreatorStats from '@/components/features/creators/CreatorStats'
import CreatorContact from '@/components/features/creators/CreatorContact'
import { LoadingSpinner } from '@/components/common/LoadingSpinner'
import { getCreatorByUserId } from '@/lib/api/creators'

interface CreatorPageProps {
    params: {
        id: string
    }
}

export async function generateMetadata({ params }: CreatorPageProps): Promise<Metadata> {
    try {
        const creator = await getCreatorByUserId((await params).id)

        console.log("creator ===============", creator);

        return {
            title: `${creator.displayName} - 創作者 - Vibe Coding Platform`,
            description: creator.profile.bio || `查看 ${creator.displayName} 的作品集和應用程式`,
            openGraph: {
                title: creator.displayName,
                description: creator.profile.bio || `查看 ${creator.displayName} 的作品集`,
                images: creator.avatar ? [creator.avatar] : [],
            },
        }
    } catch {
        return {
            title: '創作者未找到 - Vibe Coding Platform',
        }
    }
}

export default async function CreatorPage({ params }: CreatorPageProps) {
    let creator

    try {
        console.log("params ==============", (await params));
        creator = await getCreatorByUserId((await params).id)
        console.log("creator ===============", creator);
    } catch (error) {
        console.log("error ===============", error);
        notFound()
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Creator Header */}
            <div className="bg-white border-b">
                <div className="container mx-auto px-4 py-8">
                    <Suspense fallback={<LoadingSpinner />}>
                        <CreatorProfile creator={creator} />
                    </Suspense>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        <Suspense fallback={<LoadingSpinner />}>
                            <CreatorPortfolio creatorUsername={creator.username} />
                        </Suspense>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Suspense fallback={<LoadingSpinner />}>
                            <CreatorStats creator={creator} />
                        </Suspense>

                        <Suspense fallback={<LoadingSpinner />}>
                            <CreatorContact creator={creator} />
                        </Suspense>
                    </div>
                </div>
            </div>
        </div>
    )
}