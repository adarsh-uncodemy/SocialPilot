import { Twitter, Facebook, Instagram, Linkedin } from 'lucide-react';

export const PLATFORMS = {
  twitter: { label: 'X (Twitter)', short: 'X', color: '#14171A', limit: 280, Icon: Twitter },
  facebook: { label: 'Facebook', short: 'Facebook', color: '#1877F2', limit: 5000, Icon: Facebook },
  instagram: { label: 'Instagram', short: 'Instagram', color: '#D6249F', limit: 2200, Icon: Instagram },
  linkedin: { label: 'LinkedIn', short: 'LinkedIn', color: '#0A66C2', limit: 3000, Icon: Linkedin },
};

export const STATUS_LABEL = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  publishing: 'Publishing',
  published: 'Published',
  failed: 'Failed',
};

export const fmt = (n) => new Intl.NumberFormat('en', { notation: n >= 10000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(n || 0);
