import { useState } from 'react'
import { Button, Callout, Card, CardBody, CardHeader, Field, Select, useToast } from '@/design-system'
import { SIMULATION_SCENARIOS, useSimulatePayment, type PaymentRequest, type SimulationScenario } from './api'

/**
 * Mode test uniquement : injecte une transaction simulée que le serveur traite comme une vraie
 * (vérification, rattachement, finalité). Le serveur refuse cette action en production.
 */
export function SimulationPanel({ request }: { request: PaymentRequest }) {
  const toast = useToast()
  const simulate = useSimulatePayment(request.id)
  const [scenario, setScenario] = useState<SimulationScenario>('exact')

  const run = async () => {
    try {
      const result = await simulate.mutateAsync(scenario)
      toast.show({ tone: 'info', title: 'Transaction simulée injectée', description: `Hash ${result.tx_hash}` })
    } catch (error) {
      toast.show({ tone: 'danger', title: 'Simulation impossible', description: error instanceof Error ? error.message : undefined })
    }
  }

  return (
    <Card>
      <CardHeader title="Simuler un paiement" level={3} />
      <CardBody className="ks-stack">
        <Callout tone="info" title="Simulation : aucune transaction réelle">
          Les transferts simulés portent un hash « sim_… » et le badge « Simulation ». Ils ne peuvent jamais être rattachés à
          une demande de production.
        </Callout>
        <Field label="Scénario">
          <Select value={scenario} onChange={(e) => setScenario(e.target.value as SimulationScenario)}>
            {SIMULATION_SCENARIOS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </Field>
        <div>
          <Button variant="secondary" onClick={() => void run()} loading={simulate.isPending}>
            Lancer la simulation
          </Button>
        </div>
      </CardBody>
    </Card>
  )
}
