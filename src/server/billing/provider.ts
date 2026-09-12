export interface BillingCustomer {
  id: string;
  name: string;
  email?: string;
  organizationId: string;
}

export interface CheckoutSessionOptions {
  organizationId: string;
  planId: string;
  successUrl: string;
  cancelUrl: string;
}

export interface BillingProvider {
  name: string;
  createCustomer(org: { id: string; name: string; email?: string }): Promise<{ customerId: string }>;
  createCheckoutSession(options: CheckoutSessionOptions): Promise<{ url: string; sessionId: string }>;
  cancelSubscription(providerSubscriptionId: string): Promise<{ status: string }>;
  getSubscription(providerSubscriptionId: string): Promise<{ status: string; currentPeriodEnd: Date } | null>;
  verifyWebhookSignature(payload: string, signature: string, secret?: string): Promise<boolean>;
}

export class ManualBillingProvider implements BillingProvider {
  name = "manual";

  async createCustomer(org: { id: string; name: string; email?: string }): Promise<{ customerId: string }> {
    return { customerId: `cus_manual_${org.id}` };
  }

  async createCheckoutSession(options: CheckoutSessionOptions): Promise<{ url: string; sessionId: string }> {
    return {
      url: `/app/settings/billing?session_id=sess_${options.organizationId}&plan=${options.planId}`,
      sessionId: `sess_${Date.now()}_${options.organizationId}`,
    };
  }

  async cancelSubscription(_providerSubscriptionId: string): Promise<{ status: string }> {
    void _providerSubscriptionId;
    return { status: "canceled" };
  }

  async getSubscription(_providerSubscriptionId: string): Promise<{ status: string; currentPeriodEnd: Date } | null> {
    void _providerSubscriptionId;
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    return { status: "active", currentPeriodEnd: nextMonth };
  }

  async verifyWebhookSignature(_payload: string, signature: string): Promise<boolean> {
    void _payload;
    // Verified if signature is present and not empty in manual/testing mode
    return Boolean(signature && signature.length > 0);
  }
}

let activeProvider: BillingProvider = new ManualBillingProvider();

export function getBillingProvider(): BillingProvider {
  return activeProvider;
}

export function setBillingProvider(provider: BillingProvider): void {
  activeProvider = provider;
}
