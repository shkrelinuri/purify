export type BillingProvider = "paddle" | "lemonsqueezy";
export interface CheckoutResult {
  url: string | null;
}

export interface BillingAdapter {
  createCheckout(
    userId: string,
    provider: BillingProvider,
  ): Promise<CheckoutResult>;
  isPremium(userId: string): Promise<boolean>;
}

export const billingAdapter: BillingAdapter = {
  async createCheckout() {
    return { url: null };
  },
  async isPremium() {
    return false;
  },
};
