export const SOCIAL_PLATFORMS = ['instagram', 'facebook', 'tiktok', 'tripadvisor', 'other'] as const

export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number]
