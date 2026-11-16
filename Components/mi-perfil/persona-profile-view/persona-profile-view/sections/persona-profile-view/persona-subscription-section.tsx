import { PlanCard } from '../../../../plan-card'
import type { PersonaprofileviewVm } from '../../_hooks/persona-profile-view-vm'

// Suscripción de la cuenta de persona: plan actual, lo que incluye, precio y vencimiento. "Mejorar plan" abre la vista de planes.
export function PersonaSubscriptionSection({ vm }: { vm: PersonaprofileviewVm }) {
  return <PlanCard accountType="persona" accountId={vm.profile.userId} withFeatures />
}
