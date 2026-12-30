import usePageMeta from '../hooks/usePageMeta'
import PageHero from '../components/PageHero'

/*
  Orphan page: reachable only by its direct URL, /campaigns-update.
  Intentionally not linked from the nav, footer, or any other page, left out
  of public/sitemap.xml, and marked noindex. Don't add it to any of those
  unless it's meant to become a public, discoverable page.
*/
export default function CampaignsUpdatePage() {
  usePageMeta(
    'Campaigns Update | Email Agency',
    'Campaign updates from Email Agency.',
    undefined, // no breadcrumb schema on an unlisted page
    true, // noindex
  )

  return (
    <div>
      <PageHero minHeight="32vh">
        <span className="section-label">Email Agency</span>
        <h1 className="page-title">Campaigns Update</h1>
      </PageHero>

      <section className="section" style={{ paddingTop: 48 }}>
        <div className="container">
          <div className="legal-prose">
            <p>Campaign updates will be posted here.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
