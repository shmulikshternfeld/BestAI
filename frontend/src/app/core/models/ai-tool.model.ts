export interface AiTool {
    id: string;
    name: string;
    slug: string;
    shortDescription: string;
    fullReview: string;
    globalRating: number;
    hebrewSupportRating: number;
    pricingModel: 'Free' | 'Freemium' | 'Paid' | 'Trial';
    category: 'Chat' | 'Image' | 'Video' | 'Coding' | 'Productivity' | 'Marketing' | 'Design' | 'Other';
    usageGuide: string;
    youTubeVideoUrl?: string;
    affiliateUrl?: string;
    imageUrl?: string;
    isRecommended: boolean;
    price?: number;
    currency?: string;
    createdAt: string;
}
