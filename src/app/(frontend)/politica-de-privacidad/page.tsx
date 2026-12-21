import type { Metadata } from 'next'

import { getPayloadClient } from '@/lib/payload'
import styles from './page.module.css'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Política de privacidad | Henry Pérez',
  description: 'Política de tratamiento de datos personales del sitio de Henry Pérez.',
}

export default async function PrivacyPolicyPage() {
  const payload = await getPayloadClient()
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })

  const siteName = settings.siteName || 'Henry Pérez'
  const { email, phone, address } = settings

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.container}>
          <p className={styles.eyebrow}>AVISO LEGAL</p>
          <h1>Política de tratamiento de datos personales</h1>
          <p className={styles.lead}>
            En cumplimiento de la Ley 1581 de 2012 y el Decreto 1377 de 2013, explicamos cómo
            recolectamos, usamos y protegemos la información que compartes a través de este sitio.
          </p>
        </div>
      </section>

      <section className={styles.content}>
        <div className={styles.container}>
          <h2>1. Responsable del tratamiento</h2>
          <p>
            El responsable del tratamiento de los datos personales recolectados en este sitio es el
            equipo de {siteName}.
          </p>
          {(email || phone || address) && (
            <ul>
              {email && (
                <li>
                  Correo electrónico: <a href={`mailto:${email}`}>{email}</a>
                </li>
              )}
              {phone && <li>Teléfono: {phone}</li>}
              {address && <li>Dirección: {address}</li>}
            </ul>
          )}

          <h2>2. Datos que recolectamos</h2>
          <p>
            Solo recolectamos los datos que nos entregas de forma voluntaria en los formularios:
          </p>
          <ul>
            <li>
              <strong>Postulación al equipo:</strong> nombre, correo electrónico, teléfono, ciudad,
              área de interés, perfil profesional, enlace a LinkedIn y mensaje.
            </li>
            <li>
              <strong>Solicitud de alojamiento en la Posada Villanueva:</strong> datos de
              identificación y contacto del paciente y del acompañante, municipio de origen, lugar
              de remisión u hospitalización, EPS, Sisbén o estrato, fecha de ingreso, descripción
              del caso y observaciones.
            </li>
          </ul>
          <p>
            La información sobre el estado de salud del paciente es un dato sensible. No estás
            obligado a suministrarla; sin embargo, es necesaria para evaluar la solicitud de
            alojamiento.
          </p>

          <h2>3. Finalidades del tratamiento</h2>
          <ul>
            <li>Revisar y responder las postulaciones para sumarse al equipo.</li>
            <li>Evaluar, gestionar y hacer seguimiento a las solicitudes de alojamiento.</li>
            <li>Contactarte en relación con la solicitud o postulación que enviaste.</li>
            <li>Cumplir obligaciones legales y atender requerimientos de autoridades.</li>
          </ul>
          <p>No vendemos ni cedemos tus datos personales a terceros con fines comerciales.</p>

          <h2>4. Derechos de los titulares</h2>
          <p>Como titular de los datos tienes derecho a:</p>
          <ul>
            <li>Conocer, actualizar y rectificar tus datos personales.</li>
            <li>Solicitar prueba de la autorización otorgada.</li>
            <li>Ser informado sobre el uso que se ha dado a tus datos.</li>
            <li>
              Revocar la autorización o solicitar la supresión de tus datos cuando no se respeten
              los principios, derechos y garantías legales.
            </li>
            <li>
              Presentar quejas ante la Superintendencia de Industria y Comercio por infracciones a
              la ley.
            </li>
            <li>Acceder de forma gratuita a tus datos personales.</li>
          </ul>

          <h2>5. Consultas y reclamos</h2>
          <p>
            Para ejercer tus derechos, escríbenos
            {email ? (
              <>
                {' '}
                a <a href={`mailto:${email}`}>{email}</a>
              </>
            ) : (
              ' a través de los canales de contacto publicados en este sitio'
            )}{' '}
            indicando tu nombre, documento de identidad y la solicitud. Las consultas se atenderán
            en un máximo de diez (10) días hábiles y los reclamos en un máximo de quince (15) días
            hábiles, conforme a la ley.
          </p>

          <h2>6. Seguridad y conservación</h2>
          <p>
            Aplicamos medidas técnicas y administrativas razonables para proteger tu información
            contra acceso no autorizado, pérdida o alteración. Conservamos los datos solo durante el
            tiempo necesario para cumplir las finalidades descritas.
          </p>

          <h2>7. Cambios a esta política</h2>
          <p>
            Cualquier cambio sustancial a esta política será publicado en esta página antes de su
            aplicación.
          </p>
        </div>
      </section>
    </main>
  )
}
