import Link from 'next/link'
import { LEGAL_ENTITY, List, Strong, type LegalSection } from '../../../Components/legal/legal-page'
import { rubricTests } from '../../../lib/stat-rubrica'
import { ageLabel, RubricTable, rubricScore } from './rubric-table'

const link = 'font-semibold text-[#B4FF45] underline-offset-4 hover:underline'
const attributes = [...new Set(rubricTests.map((test) => test.atributo))]
const ranges = [...new Map(rubricTests[0].bandas.map((band) => [band.edadMin, band])).values()]
const beep = rubricTests.find((test) => test.slug === 'resistencia-beep-20m')!
const beepMan = beep.bandas.find((band) => band.sexo === 'masculino' && band.edadMin === 18)!
const beepWoman = beep.bandas.find((band) => band.sexo === 'femenino' && band.edadMin === 18)!

export const sections: LegalSection[] = [
  {
    id: 'que-es',
    title: 'Qué es esta rúbrica',
    content: (
      <>
        <p>
          La ficha técnica de AthlonX convierte el resultado de cada test físico en un <Strong>puntaje de 0 a 100</Strong>, que es el que se ve en la gráfica de atributos. Para eso cada test tiene una
          rúbrica: el resultado que vale 100 (la <Strong>meta</Strong>) y el que vale 0 (el <Strong>piso</Strong>), distintos según el sexo y la edad de la persona.
        </p>
        <p>
          100 puntos equivalen a un 10: es el nivel de un atleta en muy buena forma para su edad, no un récord. Esta página publica la rúbrica completa, con los datos exactos y las fórmulas, para que
          cualquier jugador, coach o familia pueda revisar de dónde sale cada puntaje.
        </p>
      </>
    ),
  },
  {
    id: 'alcance',
    title: 'Para qué sirve y para qué no',
    content: (
      <>
        <p>
          Hoy la rúbrica cubre <Strong>atributos físicos generales</Strong>: {attributes.join(', ').toLowerCase()}. Son capacidades comunes a casi todos los deportes y se miden con tests de campo que
          un coach puede aplicar con un cronómetro, una cinta métrica y conos.
        </p>
        <List
          items={[
            'No mide habilidades propias de un deporte (técnica, táctica o posiciones). Esas rúbricas llegarán por deporte más adelante.',
            'Los tests que crea un equipo para su propio uso no forman parte de esta rúbrica.',
            'Es una guía para seguir el progreso de cada persona, no para descartar ni seleccionar jugadores por un solo número.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'validacion',
    title: 'Quién la hizo y qué aval tiene',
    content: (
      <>
        <p>
          La rúbrica la elaboró <Strong>el equipo de AthlonX</Strong> y la aprobaron <Strong>coaches</Strong>. Las metas y los pisos se ajustaron a partir de tablas
          de condición física de uso común (ver Referencias) y de la experiencia de esos coaches.
        </p>
        <p>
          <Strong>
            No está aprobada, certificada ni avalada por ninguna institución gubernamental, federación deportiva, universidad ni organismo independiente del área.
          </Strong>{' '}
          Tampoco es una evaluación médica. Si un equipo necesita una evaluación con validez oficial, debe hacerla un profesional o una institución acreditada.
        </p>
      </>
    ),
  },
  {
    id: 'calculo',
    title: 'Cómo se calcula el puntaje',
    content: (
      <>
        <p>Todos los tests usan la misma fórmula, una línea recta entre el piso y la meta del sexo y la edad de la persona:</p>
        <p className="rounded-[14px] border border-[#B4FF45]/25 bg-[#B4FF45]/[0.06] px-5 py-4 font-mono text-[15px] text-[#B4FF45]">puntaje = (resultado − piso) ÷ (meta − piso) × 100</p>
        <List
          items={[
            <>
              <Strong>Límites:</Strong> el puntaje nunca baja de 0 ni pasa de 100. Superar la meta da 100; quedar por debajo del piso da 0.
            </>,
            <>
              <Strong>Redondeo:</Strong> se redondea al entero más cercano.
            </>,
            <>
              <Strong>Más es mejor y menos es mejor:</Strong> en los tests de tiempo (sprint y T-test) la meta es menor que el piso, y la misma fórmula da más puntos a los tiempos más bajos.
            </>,
            <>
              <Strong>Fuerza:</Strong> es el promedio de sus tres tests (flexiones, abdominales y sentadillas, cada uno con su propio puntaje). Hacen falta los tres para que el atributo tenga
              puntaje.
            </>,
            <>
              <Strong>Último resultado:</Strong> cada atributo usa el resultado más reciente de su test.
            </>,
          ]}
        />
        <p>
          <Strong>Ejemplo con el Beep:</Strong> un hombre de 25 años tiene meta {beepMan.puntaje100} y piso {beepMan.puntaje0}. Si llega al nivel 9: (9 − {beepMan.puntaje0}) ÷ ({beepMan.puntaje100} −{' '}
          {beepMan.puntaje0}) × 100 = <Strong>{rubricScore(9, beepMan)} puntos</Strong>. Una mujer de 25 años con el mismo nivel 9 (meta {beepWoman.puntaje100}, piso {beepWoman.puntaje0}) obtiene{' '}
          <Strong>{rubricScore(9, beepWoman)} puntos</Strong>, porque la rúbrica compara a cada persona con su sexo y su edad.
        </p>
      </>
    ),
  },
  {
    id: 'edad-sexo',
    title: 'Edad y sexo',
    content: (
      <>
        <p>
          Hay una rúbrica distinta para <Strong>hombres</Strong> y para <Strong>mujeres</Strong>, y {ranges.length} rangos de edad:{' '}
          {ranges.map((band) => ageLabel(band)).join(', ')}. Los rangos de 50–64 y 65+ evitan comparar a los adultos mayores con atletas jóvenes.
        </p>
        <List
          items={[
            'La edad se calcula con la fecha de nacimiento del perfil, al día en que se consulta la ficha. Cuando una persona cambia de rango de edad, sus resultados se comparan con el rango nuevo.',
            'El sexo es el que la persona indica en su perfil.',
            'Sin fecha de nacimiento o sin sexo en el perfil no hay puntaje: el resultado se guarda y se muestra, pero el atributo aparece como "sin referencia". No se inventan valores.',
            'Por ahora no hay rúbrica para menores de 12 años.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'registro',
    title: 'Cómo se registra cada test',
    content: (
      <>
        <p>Cada test se registra en su propia unidad. El coach anota el resultado en la ficha del jugador:</p>
        <List
          items={rubricTests.map((test) => (
            <>
              <Strong>{test.nombre}</Strong> ({test.atributo.toLowerCase()}, en {test.unidad}): {test.comoSeRegistra}
            </>
          ))}
        />
        <p>
          El Beep se registra por nivel entero, sin vueltas: en un grupo grande, un coach no puede anotar con exactitud la vuelta en la que se detiene cada persona.
        </p>
      </>
    ),
  },
  {
    id: 'tablas',
    title: 'Tablas de puntuación por test',
    content: (
      <>
        <p>
          Estos son los datos exactos que usa la app. En cada test: la meta (vale 100) y el piso (vale 0) por rango de edad, para hombres y mujeres, con su fórmula y un ejemplo resuelto.
        </p>
        <div className="space-y-6">
          {rubricTests.map((test) => (
            <RubricTable key={test.slug} test={test} />
          ))}
        </div>
      </>
    ),
  },
  {
    id: 'uso-responsable',
    title: 'Uso responsable y seguridad',
    content: (
      <List
        items={[
          'Haz un calentamiento antes de cualquier test y detenlo si la persona siente dolor, mareo o falta de aire fuera de lo normal.',
          'Las personas con lesiones, condiciones médicas o de 50 años en adelante deben contar con la autorización de su médico antes de los tests de máximo esfuerzo (Beep y sprint).',
          'Los menores de edad hacen los tests con la supervisión de un adulto responsable.',
          'El clima, la superficie y el calzado cambian los resultados. Para comparar en el tiempo, repite cada test en condiciones parecidas.',
          'Un puntaje bajo no es un diagnóstico: indica dónde trabajar, no el valor de una persona como deportista.',
        ]}
      />
    ),
  },
  {
    id: 'referencias',
    title: 'Referencias consultadas',
    content: (
      <>
        <p>Las metas y los pisos se ajustaron tomando como punto de partida estas fuentes. No son una copia de sus tablas:</p>
        <List
          items={[
            'Léger, L. A., Mercier, D., Gadoury, C. y Lambert, J. (1988). The multistage 20 metre shuttle run test for aerobic fitness. Journal of Sports Sciences, 6(2), 93–101.',
            'American College of Sports Medicine (ACSM). ACSM’s Guidelines for Exercise Testing and Prescription.',
            'The Cooper Institute. FitnessGram: estándares de condición física para niños y adolescentes.',
            'Semenick, D. (1990). The T-test. NSCA Journal, 12(1), 36–37.',
          ]}
        />
      </>
    ),
  },
  {
    id: 'cambios',
    title: 'Cambios en la rúbrica',
    content: (
      <>
        <p>
          La rúbrica puede cambiar a medida que los coaches la usen y recibamos comentarios. Cuando cambie, actualizaremos esta página y su versión. Como el puntaje se calcula al ver la ficha,
          los resultados anteriores también se mostrarán con la rúbrica nueva.
        </p>
        <p>
          Si eres coach y quieres proponer un ajuste, escríbenos a{' '}
          <a className={link} href={`mailto:${LEGAL_ENTITY.email}`}>
            {LEGAL_ENTITY.email}
          </a>{' '}
          o desde{' '}
          <Link className={link} href="/contactanos">
            Contáctanos
          </Link>
          .
        </p>
      </>
    ),
  },
]
