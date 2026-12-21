import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import {
  type JSXConvertersFunction,
  LinkJSXConverter,
  RichText,
} from '@payloadcms/richtext-lexical/react'

import { getPayloadClient } from '@/lib/payload'
import { formatDate, sectorLabels, statusLabels, typeLabels } from '@/lib/gestiones'
import styles from '../gestion.module.css'

const richTextConverters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({
    internalDocToHref: ({ linkNode }) => {
      const doc = linkNode.fields.doc
      if (doc?.relationTo !== 'gestiones' || typeof doc.value !== 'object') return '#'

      return `/gestion/${encodeURIComponent(String(doc.value.slug))}`
    },
  }),
})

type GestionDetailProps = {
  params: Promise<{ slug: string }>
}

const decodeSlug = (slug: string) => {
  try {
    return decodeURIComponent(slug)
  } catch {
    return slug
  }
}

const getGestion = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'gestiones',
    where: {
      slug: { equals: slug },
      _status: { equals: 'published' },
    },
    limit: 1,
    depth: 2,
    overrideAccess: false,
  })

  return docs[0] ?? null
})

export async function generateMetadata({ params }: GestionDetailProps): Promise<Metadata> {
  const { slug } = await params
  const gestion = await getGestion(decodeSlug(slug))

  if (!gestion) return {}

  return {
    title: `${gestion.metaTitle || gestion.title} | Henry Pérez`,
    description: gestion.metaDescription || gestion.summary,
  }
}

export default async function GestionDetailPage({ params }: GestionDetailProps) {
  const { slug } = await params
  const gestion = await getGestion(decodeSlug(slug))

  if (!gestion) notFound()

  const heroImage =
    gestion.heroImage && typeof gestion.heroImage === 'object' ? gestion.heroImage : null
  const startDate = formatDate(gestion.startDate)
  const endDate = formatDate(gestion.endDate)

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.container}>
          <Link href="/gestion" className={styles.back}>
            ← Todas las gestiones
          </Link>
          <div className={styles.meta}>
            <span>{sectorLabels[gestion.sector]}</span>
            <span>{typeLabels[gestion.type]}</span>
            <span>{statusLabels[gestion.gestionStatus]}</span>
          </div>
          <h1>{gestion.title}</h1>
          <p className={styles.lead}>{gestion.summary}</p>
          {(startDate || endDate) && (
            <p className={styles.dates}>
              {startDate && <>Inicio: {startDate}</>}
              {startDate && endDate && ' · '}
              {endDate && <>Finalización: {endDate}</>}
            </p>
          )}
        </div>
      </section>

      <section className={styles.section}>
        <div className={`${styles.container} ${styles.detail}`}>
          {heroImage?.url && (
            <Image
              className={styles.detailImage}
              src={heroImage.url}
              alt={heroImage.alt || gestion.title}
              width={heroImage.width || 1200}
              height={heroImage.height || 800}
            />
          )}

          <RichText
            className={styles.richText}
            converters={richTextConverters}
            data={gestion.content}
          />

          {gestion.henryRole && (
            <div className={styles.block}>
              <h2>Participación de Henry Pérez</h2>
              <p>{gestion.henryRole}</p>
            </div>
          )}

          {!!gestion.results?.length && (
            <div className={styles.block}>
              <h2>Resultados e indicadores</h2>
              <dl className={styles.results}>
                {gestion.results.map((result) => (
                  <div key={result.id || result.label}>
                    <dt>{result.label}</dt>
                    {result.value && <dd>{result.value}</dd>}
                  </div>
                ))}
              </dl>
            </div>
          )}

          {!!gestion.gallery?.length && (
            <div className={styles.block}>
              <h2>Galería</h2>
              <div className={styles.gallery}>
                {gestion.gallery.map((item) => {
                  const image = typeof item.image === 'object' ? item.image : null
                  if (!image?.url) return null

                  return (
                    <figure key={item.id || image.id}>
                      <Image
                        src={image.url}
                        alt={image.alt || item.caption || gestion.title}
                        width={image.width || 800}
                        height={image.height || 600}
                      />
                      {item.caption && <figcaption>{item.caption}</figcaption>}
                    </figure>
                  )
                })}
              </div>
            </div>
          )}

          {!!gestion.documents?.length && (
            <div className={styles.block}>
              <h2>Documentos relacionados</h2>
              <ul className={styles.list}>
                {gestion.documents.map((doc) => {
                  const file = typeof doc.file === 'object' ? doc.file : null
                  if (!file?.url) return null

                  return (
                    <li key={doc.id || doc.title}>
                      <a href={file.url} target="_blank" rel="noreferrer">
                        {doc.title} ↗
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}

          {!!gestion.sources?.length && (
            <div className={styles.block}>
              <h2>Fuentes y evidencias</h2>
              <ul className={styles.list}>
                {gestion.sources.map((source) => (
                  <li key={source.id || source.title}>
                    {source.url ? (
                      <a href={source.url} target="_blank" rel="noreferrer">
                        {source.title} ↗
                      </a>
                    ) : (
                      <strong>{source.title}</strong>
                    )}
                    {source.notes && <p>{source.notes}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
