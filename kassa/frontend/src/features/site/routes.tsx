import type { FeatureRoutes } from '../types'
import { ContactPage } from './ContactPage'
import { DevelopersPage } from './DevelopersPage'
import { FaqPage } from './FaqPage'
import { FeaturesPage } from './FeaturesPage'
import { PaymentsPolicyPage, PrivacyPage, TermsPage } from './LegalPages'
import { PricingPage } from './PricingPage'
import { SecurityPage } from './SecurityPage'
import { SolutionsPage } from './SolutionsPage'

// Site public : contenu des pages (les documents juridiques sont des versions à faire valider).
export const routes: FeatureRoutes = {
  public: [
    { path: 'features', element: <FeaturesPage /> },
    { path: 'solutions', element: <SolutionsPage /> },
    { path: 'pricing', element: <PricingPage /> },
    { path: 'security', element: <SecurityPage /> },
    { path: 'developers', element: <DevelopersPage /> },
    { path: 'faq', element: <FaqPage /> },
    { path: 'contact', element: <ContactPage /> },
    { path: 'legal/terms', element: <TermsPage /> },
    { path: 'legal/privacy', element: <PrivacyPage /> },
    { path: 'legal/payments', element: <PaymentsPolicyPage /> },
  ],
}
