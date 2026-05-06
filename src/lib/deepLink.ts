// Deep Link 配置 — Universal Link + URL Scheme
import type { DeepLinkAction } from '../types';

const APP_SCHEME = 'baguaoracle';
const APP_DOMAIN = 'baguaoracle.app';

export const DEEP_LINK_CONFIG = {
  scheme: APP_SCHEME,
  domain: APP_DOMAIN,
  baseURL: `https://${APP_DOMAIN}`,
};

/**
 * 生成邀请链接
 */
export function buildInviteLink(referralCode: string): string {
  return `${DEEP_LINK_CONFIG.baseURL}/invite?code=${encodeURIComponent(referralCode)}`;
}

/**
 * 生成对比问卦挑战链接（question + 发起者的卦象 ID 编入 URL）
 */
export function buildCompareLink(question: string, hexagramId: number): string {
  const q = encodeURIComponent(question);
  return `${DEEP_LINK_CONFIG.baseURL}/compare?q=${q}&h=${hexagramId}`;
}

/**
 * 生成通用 scheme URL（用于二维码）
 */
export function buildInviteSchemeURL(referralCode: string): string {
  return `${APP_SCHEME}://invite?code=${encodeURIComponent(referralCode)}`;
}

/**
 * 解析传入的 deep link URL
 */
export function parseDeepLink(url: string): DeepLinkAction | null {
  let path: string;
  let params: URLSearchParams;

  // 处理 scheme URL: baguaoracle://invite?code=XXX
  if (url.startsWith(`${APP_SCHEME}://`)) {
    const noScheme = url.slice(`${APP_SCHEME}://`.length);
    const questionIndex = noScheme.indexOf('?');
    path = questionIndex >= 0 ? noScheme.slice(0, questionIndex) : noScheme;
    params = new URLSearchParams(questionIndex >= 0 ? noScheme.slice(questionIndex) : '');
  // 处理 universal link: https://baguaoracle.app/invite?code=XXX
  } else if (url.startsWith('https://') || url.startsWith('http://')) {
    try {
      const parsed = new URL(url);
      path = parsed.pathname.replace(/^\//, '');
      params = parsed.searchParams;
    } catch {
      return null;
    }
  } else {
    return null;
  }

  if (path === 'invite' && params.has('code')) {
    return {
      type: 'invite',
      payload: { code: params.get('code')! },
    };
  }

  if (path === 'share' && params.has('h')) {
    return {
      type: 'share',
      payload: { h: params.get('h')! },
    };
  }

  if (path === 'daily') {
    return { type: 'daily_oracle', payload: {} };
  }

  if (path === 'compare' && params.has('q') && params.has('h')) {
    return {
      type: 'compare',
      payload: { q: params.get('q')!, h: params.get('h')! },
    };
  }

  return null;
}

/**
 * 构建 Expo Linking 配置对象
 */
export function getLinkingConfig() {
  return {
    prefixes: [
      `${APP_SCHEME}://`,
      `https://${APP_DOMAIN}`,
      `https://www.${APP_DOMAIN}`,
    ],
    config: {
      screens: {
        Main: {
          screens: {
            Home: '',
          },
        },
      },
    },
  };
}
