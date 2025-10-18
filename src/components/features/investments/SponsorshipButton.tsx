'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { Heart, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SponsorshipForm } from './SponsorshipForm';
import { Modal } from '@/components/ui/Modal';

interface SponsorshipButtonProps {
  appId: string;
  appTitle: string;
  totalSponsorship?: number;
  sponsorCount?: number;
  className?: string;
}

export function SponsorshipButton({
  appId,
  appTitle,
  totalSponsorship = 0,
  sponsorCount = 0,
  className = ''
}: SponsorshipButtonProps) {
  const { data: session } = useSession();
  const [showSponsorshipForm, setShowSponsorshipForm] = useState(false);

  const handleSponsorClick = () => {
    if (!session) {
      // Redirect to login or show login modal
      window.location.href = '/auth/signin';
      return;
    }
    setShowSponsorshipForm(true);
  };

  const handleSponsorshipSuccess = () => {
    setShowSponsorshipForm(false);
    // Refresh the page or update the sponsorship data
    window.location.reload();
  };

  return (
    <>
      <div className={`flex items-center space-x-3 ${className}`}>
        <Button
          onClick={handleSponsorClick}
          className="flex items-center space-x-2 bg-pink-600 hover:bg-pink-700 text-white"
        >
          <Heart className="w-4 h-4" />
          <span>Sponsor</span>
        </Button>

        {(totalSponsorship > 0 || sponsorCount > 0) && (
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <DollarSign className="w-4 h-4" />
            <span>
              ${totalSponsorship.toLocaleString()} from {sponsorCount} sponsor{sponsorCount !== 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

      <Modal
        isOpen={showSponsorshipForm}
        onClose={() => setShowSponsorshipForm(false)}
        title="Sponsor App"
      >
        <SponsorshipForm
          appId={appId}
          appTitle={appTitle}
          onSuccess={handleSponsorshipSuccess}
          onCancel={() => setShowSponsorshipForm(false)}
        />
      </Modal>
    </>
  );
}