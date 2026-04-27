// RevenueCat IAP 集成 - App Store 单次购买
// 注意：RevenueCat 需要在 app.json 配置原生插件，EAS Build 才能生效
// 开发环境下使用模拟模式
import Purchases, {
  LOG_LEVEL,
  type PurchasesPackage,
  type CustomerInfo,
} from 'react-native-purchases';
import { Platform } from 'react-native';

const REVENUECAT_API_KEY_IOS = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';
const READING_ENTITLEMENT = 'single_reading';
const READING_PACKAGE_ID = 'single_reading_199'; // 在 RevenueCat 控制台定义

let isConfigured = false;

export async function configureRevenueCat(): Promise<void> {
  if (isConfigured || !REVENUECAT_API_KEY_IOS) return;

  try {
    Purchases.setLogLevel(LOG_LEVEL.WARN);

    if (Platform.OS === 'ios') {
      await Purchases.configure({ apiKey: REVENUECAT_API_KEY_IOS });
      isConfigured = true;
    }
  } catch (err) {
    console.warn('RevenueCat 配置失败:', err);
  }
}

export async function getReadingPackage(): Promise<PurchasesPackage | null> {
  try {
    const offerings = await Purchases.getOfferings();
    const pkg = offerings.current?.availablePackages.find(
      (p) => p.identifier === READING_PACKAGE_ID
    );
    return pkg ?? offerings.current?.availablePackages[0] ?? null;
  } catch {
    return null;
  }
}

export async function purchaseReading(): Promise<{
  success: boolean;
  token?: string;
  error?: string;
}> {
  // 开发/模拟器环境：跳过真实购买
  if (!REVENUECAT_API_KEY_IOS || __DEV__) {
    return { success: true, token: 'dev_token_' + Date.now() };
  }

  try {
    const pkg = await getReadingPackage();
    if (!pkg) {
      return { success: false, error: '未找到购买选项，请稍后再试' };
    }

    const { customerInfo } = await Purchases.purchasePackage(pkg);
    const entitlement = customerInfo.entitlements.active[READING_ENTITLEMENT];

    if (entitlement) {
      // 使用 productIdentifier + 时间戳作为令牌
      const token = `iap_${entitlement.productIdentifier}_${Date.now()}`;
      return { success: true, token };
    }

    return { success: false, error: '购买未确认，请联系客服' };
  } catch (err: any) {
    if (err?.userCancelled) {
      return { success: false, error: 'USER_CANCELLED' };
    }
    return { success: false, error: err?.message ?? '购买失败，请重试' };
  }
}

export async function restorePurchases(): Promise<CustomerInfo | null> {
  try {
    const customerInfo = await Purchases.restorePurchases();
    return customerInfo;
  } catch {
    return null;
  }
}
