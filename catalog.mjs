 // NexaCare Support: demonstration customer-support knowledge base.

export const SUPPORT_ARTICLES = [
  {
    id: 'services',
    title: 'Company services',
    category: 'general',
    keywords: ['services', 'products', 'offerings', 'company'],
    content: 'NexaCare is a fictional demonstration company providing account assistance, billing guidance, subscription support, and general customer enquiries.'
  },
  {
    id: 'account',
    title: 'Account and login assistance',
    category: 'account',
    keywords: ['account', 'login', 'password', 'sign in', 'access'],
    content: 'If you cannot access your account, check your email address and password. Use the password reset option if you have forgotten your password. Contact support if the problem continues.'
  },
  {
    id: 'billing',
    title: 'Billing and payment enquiries',
    category: 'billing',
    keywords: ['billing', 'payment', 'charge', 'invoice', 'transaction'],
    content: 'For billing enquiries, review your transaction history and payment confirmation. If a payment fails but money was deducted, keep the transaction reference and contact support for investigation.'
  },
  {
    id: 'refunds',
    title: 'Refund enquiries',
    category: 'billing',
    keywords: ['refund', 'money back', 'reimbursement', 'return'],
    content: 'NexaCare has no confirmed refund timeframe in this demonstration. Customers should provide their transaction reference and reason for requesting a refund. A support representative must review the case.'
  },
  {
    id: 'subscriptions',
    title: 'Subscription and cancellation',
    category: 'subscriptions',
    keywords: ['subscription', 'cancel', 'renewal', 'plan'],
    content: 'Customers with subscription questions should provide their account email and subscription reference to support. The assistant must not claim that a subscription has been cancelled.'
  },
  {
    id: 'contact',
    title: 'Contacting customer support',
    category: 'general',
    keywords: ['contact', 'email', 'phone', 'human', 'representative'],
    content: 'This demonstration does not have a real customer-service phone number or email address. Contact the organisation through its official support channel when one is provided.'
  },
  {
    id: 'security',
    title: 'Account security',
    category: 'account',
    keywords: ['security', 'fraud', 'suspicious', 'password', 'privacy'],
    content: 'Never share your password or one-time verification code. If you notice suspicious account activity, secure your account and contact the support team.'
  },
  {
    id: 'escalation',
    title: 'Escalating unresolved problems',
    category: 'general',
    keywords: ['escalate', 'complaint', 'unresolved', 'human support', 'agent'],
    content: 'If an enquiry cannot be resolved using available information, refer it to a human support representative. Customers should provide a brief description and any relevant reference number.'
  }
];

export const SUPPORT_CATEGORIES = [
  'account',
  'billing',
  'general',
  'subscriptions'
];

export const SEARCH_SUPPORT = 'search_support_knowledge';

export const SUPPORT_TOOLS = [
  {
    name: SEARCH_SUPPORT,
    description: 'Search the NexaCare customer-support knowledge base.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'The customer question or search terms.'
        },
        category: {
          type: 'string',
          enum: SUPPORT_CATEGORIES,
          description: 'Optional category to narrow the search.'
        }
      },
      required: ['query']
    },
    annotations: { readOnlyHint: true }
  }
];

export function searchSupport(args = {}) {
  const query = typeof args.query === 'string'
    ? args.query.trim().toLowerCase()
    : '';

  if (!query) {
    return { error: 'Please provide a question or search term.' };
  }

  const category = typeof args.category === 'string'
    ? args.category.toLowerCase()
    : null;if (category && !SUPPORT_CATEGORIES.includes(category)) {
    return { error: 'The requested support category is not available.' };
  }

  const words = query.split(/\s+/).filter((word) => word.length > 1);

  const matches = SUPPORT_ARTICLES
    .filter((article) => !category || article.category === category)
    .map((article) => {
      const searchable = [
        article.title,
        article.category,
        article.content,
        ...article.keywords
      ].join(' ').toLowerCase();

      const score = words.reduce((total, word) => {
        return total + (searchable.includes(word) ? 1 : 0);
      }, 0);

      return { article, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item) => item.article);

  return { articles: matches };
}