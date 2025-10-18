'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Modal } from '@/components/ui'

interface AppMediaGalleryProps {
  media: {
    screenshots: string[]
    videos?: string[]
    logo: string
    banner?: string
  }
  title: string
}

export function AppMediaGallery({ media, title }: AppMediaGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)

  const allMedia = [
    ...(media.banner ? [media.banner] : []),
    ...media.screenshots,
    ...(media.videos || [])
  ]

  const handleImageClick = (src: string, index: number) => {
    setSelectedImage(src)
    setCurrentIndex(index)
  }

  const handlePrevious = () => {
    const newIndex = currentIndex > 0 ? currentIndex - 1 : allMedia.length - 1
    setCurrentIndex(newIndex)
    setSelectedImage(allMedia[newIndex])
  }

  const handleNext = () => {
    const newIndex = currentIndex < allMedia.length - 1 ? currentIndex + 1 : 0
    setCurrentIndex(newIndex)
    setSelectedImage(allMedia[newIndex])
  }

  const isVideo = (src: string) => {
    return src.includes('youtube.com') || src.includes('vimeo.com') || 
           src.endsWith('.mp4') || src.endsWith('.webm') || src.endsWith('.ogg')
  }

  const getVideoEmbedUrl = (url: string) => {
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1]?.split('&')[0]
      return `https://www.youtube.com/embed/${videoId}`
    }
    if (url.includes('vimeo.com/')) {
      const videoId = url.split('vimeo.com/')[1]
      return `https://player.vimeo.com/video/${videoId}`
    }
    return url
  }

  if (allMedia.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">媒體展示</h2>
        <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-500">
            <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p>暫無媒體內容</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">媒體展示</h2>
      
      {/* Main Display */}
      <div className="mb-4">
        <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden relative group cursor-pointer">
          {isVideo(allMedia[0]) ? (
            <iframe
              src={getVideoEmbedUrl(allMedia[0])}
              title={`${title} - 影片`}
              className="w-full h-full"
              allowFullScreen
            />
          ) : (
            <Image
              src={allMedia[0]}
              alt={`${title} - 主要截圖`}
              fill
              className="object-cover transition-transform group-hover:scale-105"
              onClick={() => handleImageClick(allMedia[0], 0)}
            />
          )}
          
          {/* Overlay for image count */}
          {allMedia.length > 1 && (
            <div className="absolute top-4 right-4 bg-black bg-opacity-60 text-white px-2 py-1 rounded text-sm">
              1 / {allMedia.length}
            </div>
          )}
        </div>
      </div>

      {/* Thumbnail Grid */}
      {allMedia.length > 1 && (
        <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
          {allMedia.map((src, index) => (
            <div
              key={index}
              className="aspect-video bg-gray-100 rounded overflow-hidden cursor-pointer relative group"
              onClick={() => handleImageClick(src, index)}
            >
              {isVideo(src) ? (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                </div>
              ) : (
                <Image
                  src={src}
                  alt={`${title} - 截圖 ${index + 1}`}
                  fill
                  className="object-cover transition-all group-hover:scale-110 group-hover:brightness-110"
                />
              )}
              
              {/* Selection indicator */}
              {index === 0 && (
                <div className="absolute inset-0 border-2 border-blue-500 rounded"></div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      <Modal
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        size="full"
      >
        <div className="relative w-full h-full bg-black flex items-center justify-center">
          {/* Close Button */}
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 z-10 text-white hover:text-gray-300 transition-colors"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Navigation Buttons */}
          {allMedia.length > 1 && (
            <>
              <button
                onClick={handlePrevious}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 transition-colors z-10"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              <button
                onClick={handleNext}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 transition-colors z-10"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}

          {/* Image/Video Display */}
          <div className="max-w-full max-h-full p-4">
            {selectedImage && isVideo(selectedImage) ? (
              <iframe
                src={getVideoEmbedUrl(selectedImage)}
                title={`${title} - 影片`}
                className="w-full h-full min-h-[60vh]"
                allowFullScreen
              />
            ) : selectedImage ? (
              <Image
                src={selectedImage}
                alt={`${title} - 截圖`}
                width={1200}
                height={800}
                className="max-w-full max-h-full object-contain"
              />
            ) : null}
          </div>

          {/* Image Counter */}
          {allMedia.length > 1 && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-60 text-white px-3 py-1 rounded">
              {currentIndex + 1} / {allMedia.length}
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}