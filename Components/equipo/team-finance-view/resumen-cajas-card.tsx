'use client'

import { Button, Card, CardHeader, inputClass } from '../../mi-equipo/ui'
import { money, FinanceAccount } from '../finance-shared'

// Cajas del equipo: saldo de cada una, alta de nuevas y transferencias entre dos cajas.
export function ResumenCajasCard({
  accounts,
  balances,
  newAccount,
  setNewAccount,
  addAccount,
  transfer,
  setTransfer,
  doTransfer,
}: {
  accounts: FinanceAccount[]
  balances: Map<string, number>
  newAccount: string
  setNewAccount: (value: string) => void
  addAccount: () => Promise<void>
  transfer: { from: string; to: string; amount: string } | null
  setTransfer: (value: { from: string; to: string; amount: string } | null) => void
  doTransfer: () => Promise<void>
}) {
  return (
    <Card className="flex flex-col gap-3">
      <CardHeader id="cajas" title="Cajas" />
      {accounts.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Crea cajas como caja chica, banco o efectivo.</p>}
      {accounts.map((a) => (
        <div key={a.id} className="flex justify-between text-sm">
          <span className="text-[var(--ax-text)]">{a.name}</span>
          <span className="font-semibold tabular-nums text-[var(--ax-text)]">{money(balances.get(a.id))}</span>
        </div>
      ))}
      <div className="flex gap-2">
        <input className={inputClass} value={newAccount} onChange={(e) => setNewAccount(e.target.value)} placeholder="Nueva caja" />
        <Button variant="secondary" onClick={() => void addAccount()}>
          Crear
        </Button>
      </div>
      {accounts.length >= 2 && !transfer && (
        <div>
          <Button variant="secondary" onClick={() => setTransfer({ from: accounts[0].id, to: accounts[1].id, amount: '' })}>
            Transferir entre cajas
          </Button>
        </div>
      )}
      {transfer && (
        <div className="flex flex-col gap-2.5 rounded-[14px] border border-[var(--ax-line)] p-3">
          <select className={inputClass} value={transfer.from} onChange={(e) => setTransfer({ ...transfer, from: e.target.value })}>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                Desde {a.name}
              </option>
            ))}
          </select>
          <select className={inputClass} value={transfer.to} onChange={(e) => setTransfer({ ...transfer, to: e.target.value })}>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                Hacia {a.name}
              </option>
            ))}
          </select>
          <input
            className={inputClass}
            inputMode="decimal"
            value={transfer.amount}
            onChange={(e) => setTransfer({ ...transfer, amount: e.target.value })}
            placeholder="Monto"
          />
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setTransfer(null)}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={() => void doTransfer()}>
              Transferir
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
