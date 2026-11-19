// Đọc cấu hình từ biến môi trường Vite (xuất từ scripts/deploy_and_test.ps1 trong backend-config/deployed_env.env)
// Hỗ trợ cấu hình nóng (hot-config) lưu trong localStorage hoặc dán trực tiếp nội dung deployed_env.json / deployed_env.env.

const STORAGE_CONFIG_KEY = 'securetable_runtime_aws_config_v1';

// Truy cập tường minh import.meta.env.VITE_* để Vite thay thế tĩnh khi chạy `npm run build`.
// Khi đóng gói bản standalone (dist/index.html không dùng bundler), build_standalone.py sẽ chuyển các dòng này sang window.__VITE_ENV__.
const VITE_STATIC_ENV = {
  VITE_AWS_REGION: (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_AWS_REGION) || '',
  VITE_API_GATEWAY_URL: (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_GATEWAY_URL) || '',
  VITE_COGNITO_USER_POOL_ID: (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_COGNITO_USER_POOL_ID) || '',
  VITE_COGNITO_CLIENT_ID: (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_COGNITO_CLIENT_ID) || '',
  VITE_CLOUDFRONT_DOMAIN: (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_CLOUDFRONT_DOMAIN) || '',
};

export const DEFAULT_AWS_CONFIG = {
  awsRegion: String(VITE_STATIC_ENV.VITE_AWS_REGION || 'ap-southeast-1').trim(),
  apiGatewayUrl: String(VITE_STATIC_ENV.VITE_API_GATEWAY_URL || '').trim().replace(/\/+$/, ''),
  cognitoUserPoolId: String(VITE_STATIC_ENV.VITE_COGNITO_USER_POOL_ID || '').trim(),
  cognitoClientId: String(VITE_STATIC_ENV.VITE_COGNITO_CLIENT_ID || '').trim(),
  cloudfrontDomain: String(VITE_STATIC_ENV.VITE_CLOUDFRONT_DOMAIN || '').trim().replace(/\/+$/, ''),
};

export function loadAwsConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (!raw) return { ...DEFAULT_AWS_CONFIG };
    const parsed = JSON.parse(raw);
    return {
      awsRegion: parsed.awsRegion || DEFAULT_AWS_CONFIG.awsRegion,
      apiGatewayUrl: parsed.apiGatewayUrl !== undefined ? parsed.apiGatewayUrl : DEFAULT_AWS_CONFIG.apiGatewayUrl,
      cognitoUserPoolId:
        parsed.cognitoUserPoolId !== undefined ? parsed.cognitoUserPoolId : DEFAULT_AWS_CONFIG.cognitoUserPoolId,
      cognitoClientId:
        parsed.cognitoClientId !== undefined ? parsed.cognitoClientId : DEFAULT_AWS_CONFIG.cognitoClientId,
      cloudfrontDomain:
        parsed.cloudfrontDomain !== undefined ? parsed.cloudfrontDomain : DEFAULT_AWS_CONFIG.cloudfrontDomain,
    };
  } catch {
    return { ...DEFAULT_AWS_CONFIG };
  }
}

export function saveAwsConfig(nextConfig) {
  const clean = {
    awsRegion: (nextConfig.awsRegion || 'ap-southeast-1').trim(),
    apiGatewayUrl: (nextConfig.apiGatewayUrl || '').trim().replace(/\/+$/, ''),
    cognitoUserPoolId: (nextConfig.cognitoUserPoolId || '').trim(),
    cognitoClientId: (nextConfig.cognitoClientId || '').trim(),
    cloudfrontDomain: (nextConfig.cloudfrontDomain || '').trim().replace(/\/+$/, ''),
  };
  localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(clean));
  return clean;
}

// Parse nhanh nội dung file backend-config/deployed_env.json hoặc backend-config/deployed_env.env
export function parseDeployedEnvText(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return null;
  if (text.startsWith('{')) {
    const json = JSON.parse(text);
    return {
      awsRegion: json.aws_region || 'ap-southeast-1',
      apiGatewayUrl: json.api_gateway_url || '',
      cognitoUserPoolId: json.cognito_user_pool_id || '',
      cognitoClientId: json.cognito_web_client_id || '',
      cloudfrontDomain: json.cloudfront_domain ? `https://${String(json.cloudfront_domain).replace(/^https?:\/\//, '')}` : '',
    };
  }
  const map = {};
  for (const line of text.splitlines ? text.splitlines() : text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const idx = trimmed.indexOf('=');
    const k = trimmed.slice(0, idx).trim();
    const v = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    map[k] = v;
  }
  return {
    awsRegion: map.VITE_AWS_REGION || 'ap-southeast-1',
    apiGatewayUrl: map.VITE_API_GATEWAY_URL || '',
    cognitoUserPoolId: map.VITE_COGNITO_USER_POOL_ID || '',
    cognitoClientId: map.VITE_COGNITO_CLIENT_ID || '',
    cloudfrontDomain: map.VITE_CLOUDFRONT_DOMAIN || '',
  };
}

export function isLiveAwsConfigured(cfg = loadAwsConfig()) {
  return Boolean(cfg.apiGatewayUrl && /^https?:\/\//i.test(cfg.apiGatewayUrl));
}
