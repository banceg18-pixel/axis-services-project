// Généré par scripts/data.mjs depuis src/generated/pages/*.json (variante desktop). Ne pas éditer à la main : relancer le script.
// Contenu de démonstration du template Saro (`demo: true`) : à remplacer avant publication (voir npm run check:launch).

export const billing = {
  "options": [
    "Monthly",
    "Yearly"
  ],
  "discountPill": "Save 20%",
  "readableMode": "Yearly",
  "monthly": "à relever à l’interaction (autre session : clic sur le toggle Monthly)"
} as const;

export const plans = [
  {
    "name": "Starter",
    "badge": null,
    "price": "$0",
    "unit": "/user/mo",
    "note": "Free forever",
    "description": "Best for small teams getting their finances in one place.",
    "emailPlaceholder": "What’s your work email?",
    "cta": {
      "label": "Get started free",
      "href": "./pricing"
    },
    "groups": [
      {
        "title": "Payments",
        "items": [
          "Invoices and payment links",
          "40 local payment methods"
        ]
      },
      {
        "title": "Cards",
        "items": [
          "10 virtual cards",
          "Spend limits per card"
        ]
      },
      {
        "title": "Accounting",
        "items": [
          "Monthly exports",
          "Receipt capture"
        ]
      }
    ],
    "demo": true
  },
  {
    "name": "Growth",
    "badge": "Most popular",
    "price": "$15",
    "unit": "/user/mo",
    "note": "Billed yearly · save $36 per user",
    "description": "For teams that want to automate approvals, payouts and reporting.",
    "emailPlaceholder": "What’s your work email?",
    "cta": {
      "label": "Start 30-day trial",
      "href": "./pricing"
    },
    "groups": [
      {
        "title": "Everything in Starter, plus",
        "items": [
          "Unlimited virtual and metal cards",
          "128 payment methods",
          "Global payouts to 190 countries",
          "Approval rules and auto-sweep",
          "Saro AI and 4.2% Treasury"
        ]
      }
    ],
    "demo": true
  },
  {
    "name": "Scale",
    "badge": null,
    "price": "Custom",
    "unit": null,
    "note": "Volume pricing from $50K / month",
    "description": "For finance teams running multiple entities and currencies.",
    "emailPlaceholder": "What’s your work email?",
    "cta": {
      "label": "Talk to sales",
      "href": "./contact"
    },
    "groups": [
      {
        "title": "Everything in Growth, plus",
        "items": [
          "Multi-entity accounts",
          "SSO, SCIM and audit log",
          "Custom ERP integrations",
          "Dedicated finance partner"
        ]
      }
    ],
    "demo": true
  }
] as const;

export const comparison = [
  {
    "category": "Payments",
    "rows": [
      {
        "feature": "Payment methods",
        "values": [
          "40",
          "128",
          "128"
        ]
      },
      {
        "feature": "Invoices and payment links",
        "values": [
          true,
          true,
          true
        ]
      },
      {
        "feature": "Subscriptions and usage billing",
        "values": [
          "No",
          true,
          true
        ]
      },
      {
        "feature": "Same-day settlement",
        "values": [
          "No",
          true,
          true
        ]
      }
    ],
    "demo": true
  },
  {
    "category": "Cards and spend",
    "rows": [
      {
        "feature": "Virtual cards",
        "values": [
          "10",
          "Unlimited",
          "Unlimited"
        ]
      },
      {
        "feature": "Metal physical cards",
        "values": [
          "No",
          true,
          true
        ]
      },
      {
        "feature": "Cashback",
        "values": [
          "1%",
          "1.5%",
          "Custom"
        ]
      },
      {
        "feature": "Approval rules",
        "values": [
          "Basic",
          true,
          true
        ]
      }
    ],
    "demo": true
  },
  {
    "category": "Treasury and AI",
    "rows": [
      {
        "feature": "Treasury yield",
        "values": [
          "No",
          "4.2%",
          "4.2%+"
        ]
      },
      {
        "feature": "Auto-sweep",
        "values": [
          "No",
          true,
          true
        ]
      },
      {
        "feature": "Saro AI",
        "values": [
          "Trial",
          true,
          true
        ]
      }
    ],
    "demo": true
  },
  {
    "category": "Admin and security",
    "rows": [
      {
        "feature": "Roles and permissions",
        "values": [
          "Basic",
          true,
          true
        ]
      },
      {
        "feature": "SSO and SCIM",
        "values": [
          "No",
          "No",
          true
        ]
      },
      {
        "feature": "Audit log",
        "values": [
          "No",
          true,
          true
        ]
      },
      {
        "feature": "Multi-entity",
        "values": [
          "No",
          "No",
          true
        ]
      }
    ],
    "demo": true
  },
  {
    "category": "Support",
    "rows": [
      {
        "feature": "Email support",
        "values": [
          true,
          true,
          true
        ]
      },
      {
        "feature": "Priority chat",
        "values": [
          "No",
          true,
          true
        ]
      },
      {
        "feature": "Dedicated finance partner",
        "values": [
          "No",
          "No",
          true
        ]
      }
    ],
    "demo": true
  }
] as const;

export const fees = [
  {
    "item": "Opening an account",
    "detail": "No paperwork fees",
    "saro": "Free",
    "demo": true
  },
  {
    "item": "Card payments",
    "detail": "Per successful payment",
    "saro": "From 0.9%",
    "demo": true
  },
  {
    "item": "Global payouts",
    "detail": "Fee varies by route",
    "saro": "From 0.4%",
    "demo": true
  },
  {
    "item": "Currency conversion",
    "detail": "Mid-market rate plus",
    "saro": "0.3%",
    "demo": true
  },
  {
    "item": "Metal cards",
    "detail": "Shipped to 60 countries",
    "saro": "Free",
    "demo": true
  },
  {
    "item": "Treasury management",
    "detail": "Fund costs passed through",
    "saro": "$0",
    "demo": true
  }
] as const;
