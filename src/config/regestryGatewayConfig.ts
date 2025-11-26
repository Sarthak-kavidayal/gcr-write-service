export const config = {
  gateway: {
    STAGING: process.env.GATEWAY_STAGING || 'https://staging.gateway.proteantech.in/',
    PREPROD: process.env.GATEWAY_PREPROD || 'https://preprod.gateway.ondc.org/',
    PROD: process.env.GATEWAY_PROD || 'https://prod.gateway.ondc.org/'
  },
  registry: {
    STAGING: process.env.REGISTRY_STAGING || 'https://staging.registry.ondc.org/v2.0/',
    PREPROD: process.env.REGISTRY_PREPROD || 'https://preprod.registry.ondc.org/v2.0/',
    PROD: process.env.REGISTRY_PROD || 'https://prod.registry.ondc.org/'
  }
} as const;

export type GatewayEnv = keyof typeof config.gateway;

