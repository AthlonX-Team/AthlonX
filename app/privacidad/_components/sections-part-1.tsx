import { LEGAL_ENTITY, List, Strong, operatorText, LegalSection } from '../../../Components/legal/legal-page'

export const sectionsPart1: LegalSection[] = [
  {
    id: 'responsable',
    title: 'Quién es el responsable',
    content: (
      <>
        <p>
          AthlonX ({LEGAL_ENTITY.site}) es una plataforma de gestión deportiva operada por <Strong>{LEGAL_ENTITY.name}</Strong>
          {operatorText()} (en adelante, &quot;AthlonX&quot;, &quot;nosotros&quot;).
        </p>
        <p>
          AthlonX es el responsable del tratamiento de los datos personales que se registran en la plataforma. Para cualquier asunto relacionado con tus datos puedes escribirnos a{' '}
          <a className="font-semibold text-[#B4FF45] underline-offset-4 hover:underline" href={`mailto:${LEGAL_ENTITY.email}`}>
            {LEGAL_ENTITY.email}
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: 'marco-legal',
    title: 'Marco legal',
    content: (
      <>
        <p>
          Esta política se rige por las leyes de la República de Panamá, en particular la <Strong>Ley 81 de 26 de marzo de 2019, sobre Protección de Datos
          Personales</Strong>, y su reglamento, el{' '}
          <Strong>Decreto Ejecutivo 285 de 28 de mayo de 2021</Strong>. La autoridad de control en materia de protección de datos es la Autoridad Nacional de Transparencia y Acceso a la Información
          (ANTAI).
        </p>
        <p>Por ahora AthlonX presta su servicio en Panamá. Si en el futuro se ofrece en otros países, esta política se actualizará para incluir las normas que correspondan.</p>
      </>
    ),
  },
  {
    id: 'nuestro-compromiso',
    title: 'Nuestro compromiso con tus datos',
    content: (
      <>
        <p>Los datos personales que ingresas en AthlonX se usan únicamente para prestarte el servicio que elegiste. En concreto:</p>
        <List
          items={[
            <>
              <Strong>No vendemos, alquilamos ni cedemos</Strong> tus datos personales a terceros.
            </>,
            <>
              <Strong>No los usamos con fines publicitarios</Strong> ni para crear perfiles comerciales, y no mostramos anuncios basados en tu información.
            </>,
            <>
              <Strong>No los manipulamos ni los usamos para fines distintos</Strong> a los descritos en esta política.
            </>,
            <>Solo los entregaremos cuando lo exija la ley o lo solicite formalmente una autoridad competente, como se explica en la sección &quot;Cuándo compartimos tus datos&quot;.</>,
          ]}
        />
      </>
    ),
  },
  {
    id: 'datos',
    title: 'Qué datos recopilamos',
    content: (
      <>
        <p>
          <Strong>Datos de tu cuenta.</Strong> Nombre, apellido, correo electrónico, nombre de usuario, contraseña (que guardamos cifrada; nadie en AthlonX puede verla) y tu código AthlonX.
        </p>
        <p>
          <Strong>Datos de perfil que decides agregar.</Strong> Foto, teléfono, fecha de nacimiento, país y tipo de sangre. Son opcionales y puedes cambiarlos o borrarlos desde Mi perfil.
        </p>
        <p>
          <Strong>Actividad deportiva.</Strong> Tus roles (atleta, entrenador, staff o directivo), los equipos, divisiones y organizaciones a las que perteneces, tu dorsal y posición, convocatorias,
          asistencia, estadísticas, eventos de partidos y torneos, y las actividades de tu calendario.
        </p>
        <p>
          <Strong>Cuentas de equipo y de organización.</Strong> Nombre, disciplina, ubicación, logotipo y miembros. Si el equipo usa Finanzas, también los registros que el propio equipo ingresa
          (cuotas, movimientos y presupuestos).
        </p>
        <p>
          <Strong>Si entras con Google.</Strong> Recibimos tu nombre, tu correo y tu foto de perfil de Google. No recibimos ni guardamos tu contraseña de Google.
        </p>
        <p>
          <Strong>Si conectas Google Calendar.</Strong> Solo si tú lo autorizas, usamos el permiso que otorgas para crear y actualizar tus eventos de AthlonX en un calendario llamado
          &quot;AthlonX&quot; dentro de tu cuenta de Google, y para leer los cambios que hagas en ese calendario. No leemos ni modificamos tus otros calendarios. Puedes retirar el permiso cuando
          quieras.
        </p>
        <p>
          <Strong>Uso limitado de los datos de Google.</Strong> El uso que AthlonX hace de la información recibida de las API de Google, y su transferencia a cualquier
          otra aplicación, se ajusta a la{' '}
          <a className="font-semibold text-[#B4FF45] underline-offset-4 hover:underline" href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">
            Política de Datos del Usuario de los Servicios de API de Google
          </a>
          , incluidos los requisitos de Uso Limitado. En concreto: usamos esos datos solo para mostrar y sincronizar tus eventos entre AthlonX y tu calendario «AthlonX»;
          no los vendemos, no los usamos
          para publicidad, no los transferimos a terceros salvo para prestar este servicio o cumplir la ley, no los usamos para entrenar modelos de inteligencia artificial y ninguna persona los lee,
          salvo con tu permiso, por seguridad o por obligación legal.
        </p>
        <p lang="en" className="italic">
          AthlonX&apos;s use and transfer to any other app of information received from Google APIs will adhere to the Google API Services User Data Policy, including the Limited Use requirements.
        </p>
        <p>
          <Strong>Datos técnicos.</Strong> Fecha de tu último acceso, datos de sesión y preferencias que tu navegador guarda para que la plataforma funcione (por ejemplo,
          el tema claro u oscuro y el
          menú). No usamos cookies publicitarias ni herramientas de rastreo de terceros.
        </p>
        <p>
          <Strong>Datos sensibles.</Strong> El tipo de sangre y cualquier dato de salud o de carga deportiva se consideran datos sensibles. Solo se registran si tú, o tu equipo con tu autorización,
          los ingresan; se muestran únicamente a ti y a tu equipo, y puedes eliminarlos cuando quieras.
        </p>
      </>
    ),
  },
  {
    id: 'finalidades',
    title: 'Para qué usamos tus datos',
    content: (
      <List
        items={[
          'Crear y administrar tu cuenta y permitirte iniciar sesión.',
          'Mostrar tu perfil a otras personas según la privacidad que configures.',
          'Gestionar equipos, plantillas, torneos, partidos, estadísticas, convocatorias, entrenamientos y calendarios.',
          'Enviarte avisos dentro de la app y, si así lo eliges en Mi perfil → Conexiones, también por correo.',
          'Administrar tu plan, sus límites y, cuando corresponda, los pagos.',
          'Mantener la seguridad de la plataforma, prevenir fraudes y usos indebidos.',
          'Responder tus consultas y solicitudes sobre tus datos.',
          'Cumplir las obligaciones que nos imponga la ley.',
        ]}
      />
    ),
  },
]
