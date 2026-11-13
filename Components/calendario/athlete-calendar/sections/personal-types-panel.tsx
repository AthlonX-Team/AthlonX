import { PersonalTypesSheet } from '../../personal-types-sheet/personal-types-sheet/personal-types-sheet'
import type { AthleteVm } from '../vm'

export function PersonalTypesPanel({ vm }: { vm: AthleteVm }) {
  const { loadFeed, loadTypes, setTypesOpen, types, typesOpen, userId } = vm
  return (
    <>
      {typesOpen && userId && (
        <PersonalTypesSheet
          types={types}
          userId={userId}
          onChanged={async () => {
            await loadTypes()
            await loadFeed()
          }}
          onClose={() => setTypesOpen(false)}
        />
      )}
    </>
  )
}
