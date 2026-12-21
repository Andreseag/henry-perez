import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { Where } from 'payload'

import { getPayloadClient } from '@/lib/payload'
import { sectorLabels, statusLabels, typeLabels } from '@/lib/gestiones'
import type { Gestione } from '@/payload-types'
import styles from './gestion.module.css'

export const metadata: Metadata = {
  title: 'Gestión | Henry Pérez',
  description: 'Iniciativas, proyectos y resultados de la gestión de Henry Pérez.',
}

const PAGE_SIZE = 24

type GestionPageProps = {
  searchParams: Promise<{ sector?: string; page?: string }>
}

export default async function GestionPage({ searchParams }: GestionPageProps) {
  const { sector, page } = await searchParams
  const activeSector = sector && sector in sectorLabels ? (sector as Gestione['sector']) : null
  const requestedPage = Math.max(1, Number.parseInt(page ?? '1', 10) || 1)

  const where: Where = {
    _status: { equals: 'published' },
    ...(activeSector ? { sector: { equals: activeSector } } : {}),
  }

  const payload = await getPayloadClient()
  const {
    docs: gestiones,
    page: currentPage = 1,
    totalPages,
  } = await payload.find({
    collection: 'gestiones',
    where,
    sort: '-startDate',
    limit: PAGE_SIZE,
    page: requestedPage,
    depth: 1,
    overrideAccess: false,
  })

  if (currentPage > Math.max(totalPages, 1)) notFound()

  const pageHref = (target: number) => {
    const params = new URLSearchParams()
    if (activeSector) params.set('sector', activeSector)
    if (target > 1) params.set('page', String(target))
    const query = params.toString()
    return query ? `/gestion?${query}` : '/gestion'
  }

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.container}>
          <p className={styles.eyebrow}>GESTIÓN</p>
          <h1>Iniciativas, proyectos y resultados</h1>
          <p className={styles.lead}>
            Conoce las gestiones documentadas, su estado actual y las fuentes que las respaldan.
          </p>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.container}>
          <nav className={styles.filters} aria-label="Filtrar por sector">
            <Link
              href="/gestion"
              className={styles.filter}
              aria-current={activeSector ? undefined : 'page'}
            >
              Todas
            </Link>
            {Object.entries(sectorLabels).map(([value, label]) => (
              <Link
                key={value}
                href={`/gestion?sector=${value}`}
                className={styles.filter}
                aria-current={activeSector === value ? 'page' : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>

          {gestiones.length === 0 ? (
            <p className={styles.empty}>
              {activeSector
                ? `Aún no hay gestiones publicadas en ${sectorLabels[activeSector]}.`
                : 'Aún no hay gestiones publicadas.'}
            </p>
          ) : (
            <div className={styles.grid}>
              {gestiones.map((gestion) => {
                const image =
                  gestion.heroImage && typeof gestion.heroImage === 'object'
                    ? gestion.heroImage
                    : null

                return (
                  <Link
                    href={`/gestion/${encodeURIComponent(gestion.slug)}`}
                    className={styles.card}
                    key={gestion.id}
                  >
                    {image?.url && (
                      <div className={styles.cardImage}>
                        <Image
                          src={image.url}
                          alt={image.alt || gestion.title}
                          width={image.width || 800}
                          height={image.height || 600}
                        />
                      </div>
                    )}
                    <div className={styles.cardBody}>
                      <div className={styles.meta}>
                        <span>{sectorLabels[gestion.sector]}</span>
                        <span>{typeLabels[gestion.type]}</span>
                      </div>
                      <h2>{gestion.title}</h2>
                      <p>{gestion.summary}</p>
                      <div className={styles.cardFooter}>
                        <span className={styles.status}>{statusLabels[gestion.gestionStatus]}</span>
                        <span aria-hidden="true">→</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}

          {totalPages > 1 && (
            <nav className={styles.pagination} aria-label="Paginación">
              {currentPage > 1 && (
                <Link href={pageHref(currentPage - 1)} className={styles.filter}>
                  ← Anterior
                </Link>
              )}
              <span>
                Página {currentPage} de {totalPages}
              </span>
              {currentPage < totalPages && (
                <Link href={pageHref(currentPage + 1)} className={styles.filter}>
                  Siguiente →
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>
    </main>
  )
}
