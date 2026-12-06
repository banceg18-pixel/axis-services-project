import { Card, CardBody, CardHeader, PageHeader } from '@/design-system'
import { BusinessForm, NotificationPreferencesForm } from './BusinessForms'

export function SettingsPage() {
  return (
    <>
      <PageHeader title="Paramètres" description="Profil de l'entreprise, informations de facturation et notifications." />
      <Card>
        <CardHeader title="Entreprise et facturation" />
        <CardBody>
          <BusinessForm />
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Notifications par e-mail" />
        <CardBody>
          <NotificationPreferencesForm />
        </CardBody>
      </Card>
    </>
  )
}
