'use client'

import { Dumbbell, Info, Plus } from 'lucide-react';
import Link from 'next/link';
import { LineaEditable } from '../../../../gym/linea-editable';
import { RutinaTarjeta } from '../../../../gym/rutina-tarjeta';
import { Badge, Button, Card, CardHeader, EmptyState, Notice, FieldLabel, inputClass } from '../../../../../mi-equipo/ui';
import { SelectorEjercicios } from '../../../../exercise-picker';
import { nuevaLinea } from '../../../utils';
import type { GymroutinesVm } from '../hooks/use-gym-routines-state';

export function GymroutinesBlock1({ vm }: { vm: GymroutinesVm }) {
  const {
    unidadPorDefecto,
    rutinas,
    limites,
    catalogo,
    propios,
    usados,
    armando,
    editando,
    nombre,
    setNombre,
    lineas,
    setLineas,
    eligiendo,
    setEligiendo,
    confirmar,
    setConfirmar,
    error,
    setError,
    mensaje,
    guardando,
    cerrar,
    abrirNueva,
    abrirEdicion,
    cambiar,
    mover,
    crearEjercicio,
    guardar,
    eliminar,
    sinCupo,
    topeLineas,
  } = vm
  return (
    <>
      {error && <Notice tone="danger" icon={Info}>{error}</Notice>}
      {mensaje && <Notice tone="success" icon={Info}>{mensaje}</Notice>}
      <Card>
              <CardHeader
                id="mis-rutinas"
                title="Mis rutinas"
                subtitle="Las creas tú. AthlonX no las verifica."
                actions={
                  <div className="flex flex-wrap items-center gap-2">
                    {limites && <Badge tone="success">{rutinas.length} de {limites.rutinas}{limites.pro ? '' : ' · Free'}</Badge>}
                    <Button variant="primary" onClick={() => (armando ? cerrar() : abrirNueva())}>
                      {armando ? 'Cerrar' : <><Plus size={14} /> Nueva rutina</>}
                    </Button>
                  </div>
                }
              />
      
              {armando && (
                <div data-editor-rutina className="mt-5 grid gap-4">
                  {sinCupo && (
                    <Notice tone="neutral" icon={Info}>
                      Llegaste al límite de {limites?.rutinas} rutinas del plan Free. <Link href="/planes#personas" className={[
                        'font-semibold text-[var(--ax-accent-text)] underline-offset-4',
                        'hover:underline',
                      ].join(' ')}>Mejora tu plan</Link>.
                    </Notice>
                  )}
                  <label className="block max-w-xl">
                    <FieldLabel>Nombre de la rutina *</FieldLabel>
                    <input className={inputClass} value={nombre} placeholder="Ej. Empuje · Pecho y hombro" onChange={(e) => setNombre(e.target.value)} />
                  </label>
      
                  <div className="flex flex-wrap items-center gap-3">
                    <p className="text-sm font-semibold text-[var(--ax-text)]">Ejercicios de la rutina</p>
                    <Badge tone={lineas.length >= topeLineas ? 'warning' : 'success'}>{lineas.length} de {topeLineas}</Badge>
                    <span className="flex-1" />
                    <Button variant="secondary" onClick={() => setEligiendo((v) => !v)}>
                      {eligiendo ? 'Cerrar catálogo' : <><Plus size={14} /> Agregar ejercicio</>}
                    </Button>
                  </div>
      
                  {eligiendo && (
                    <div className="rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] p-4">
                      <SelectorEjercicios
                        catalogo={catalogo}
                        propios={propios}
                        limites={limites}
                        usados={usados}
                        onCrear={crearEjercicio}
                        porPagina={8}
                        onElegir={(e, propio) => {
                          if (lineas.length >= topeLineas) return setError(`Una rutina admite hasta ${topeLineas} ejercicios en tu plan.`)
                          setLineas((actual) => [...actual, nuevaLinea(e, propio)])
                          setError('')
                        }}
                      />
                    </div>
                  )}
      
                  {lineas.length === 0 ? (
                    <EmptyState icon={Dumbbell} title="Sin ejercicios" description="Agrega ejercicios del catálogo o los tuyos." />
                  ) : (
                    <ul className="grid gap-2.5">
                      {lineas.map((l, i) => (
                        <LineaEditable
                          key={l.clave}
                          linea={l}
                          posicion={i + 1}
                          unidadPorDefecto={unidadPorDefecto}
                          onCambiar={cambiar}
                          onMover={mover}
                          onQuitar={(clave) => setLineas((a) => a.filter((x) => x.clave !== clave))}
                        />
                      ))}
                    </ul>
                  )}
      
                  <div className="flex justify-end gap-2">
                    <Button variant="secondary" onClick={cerrar}>Cancelar</Button>
                    <Button variant="primary" disabled={guardando || sinCupo} onClick={() => void guardar()}>{guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Crear rutina'}</Button>
                  </div>
                </div>
              )}
      
              {!armando && (rutinas.length === 0 ? (
                <div className="mt-5"><EmptyState icon={Dumbbell} title="Sin rutinas todavía" description="Crea tu primera rutina de gimnasio con los ejercicios que uses." /></div>
              ) : (
                <ul className="mt-5 grid gap-3">
                  {rutinas.map((r) => (
                    <RutinaTarjeta
                      key={r.id}
                      rutina={r}
                      confirmando={confirmar === r.id}
                      onEditar={abrirEdicion}
                      onPedirBorrar={(id) => setConfirmar(confirmar === id ? null : id)}
                      onCancelarBorrar={() => setConfirmar(null)}
                      onBorrar={(id) => void eliminar(id)}
                    />
                  ))}
                </ul>
              ))}
      
              {!armando && limites && !limites.pro && rutinas.length >= limites.rutinas && (
                <div className="mt-4">
                  <Notice tone="neutral" icon={Info}>
                    Llegaste al límite de {limites.rutinas} rutinas del plan Free. Con Atleta Pro tienes hasta 50 rutinas, 50 ejercicios por rutina y 300 ejercicios propios. <Link href="/planes#personas" className={[
                      'font-semibold text-[var(--ax-accent-text)] underline-offset-4',
                      'hover:underline',
                    ].join(' ')}>Mejora tu plan</Link>.
                  </Notice>
                </div>
              )}
            </Card>
    </>
  )
}
