import { Link, useParams } from 'react-router'
import { Card, CardBody, PageHeader } from '@/design-system'
import { PaymentRequestDetailView } from './PaymentRequestDetail'

export function PaymentRequestDetailPage() {
  const { id = '' } = useParams()
  return (
    <>
      <PageHeader crumb={<Link to="/app/payment-requests">Demandes de paiement</Link>} title="Détail de la demande" />
      <Card style={{ maxWidth: 760 }}>
        <CardBody>
          <PaymentRequestDetailView id={id} />
        </CardBody>
      </Card>
    </>
  )
}
