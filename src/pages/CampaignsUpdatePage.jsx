import usePageMeta from '../hooks/usePageMeta'
import PageHero from '../components/PageHero'
import LeadLogicForm from '../components/LeadLogicForm'

// Placeholder gradient until the real hero photo is supplied.
const HERO_IMAGE = '/images/campaigns-update/hero.svg'

const FIELD_LABELS = {
  current_campaign_2: 'Current campaign 2',
  current_campaign_3: 'Current campaign 3',
  current_campaign_4: 'Current campaign 4',
  current_campaign_5: 'Current campaign 5',
  current_campaign_other:
    "Other campaigns you're running, campaigns you'd like to see, or additional notes",
}

/*
  Orphan page: reachable only by its direct URL, /campaigns-update.
  Intentionally not linked from the nav, footer, or any other page, left out
  of public/sitemap.xml, and marked noindex. Don't add links to it or list it
  in the sitemap.

  Affiliates use it to report the campaigns they're running and their pricing.
  The fields come from the CUPDATE form on docs.emailagency.com, loaded by
  public/CRM-form.min.js; edit them there, not here.

  Google Tag Manager is site-wide (index.html), so this page is tracked too.
*/
export default function CampaignsUpdatePage() {
  usePageMeta(
    'Campaigns Update | Email Agency',
    'Campaign updates from Email Agency affiliates.',
    undefined, // no breadcrumb schema on an unlisted page
    true, // noindex
  )

  return (
    <div>
      <PageHero bgImage={HERO_IMAGE}>
        <img
          src="/images/brand/ea-logo-black.png"
          alt="Email Agency"
          style={{ height: 44, marginBottom: 20, background: '#fff', padding: '8px 14px', borderRadius: 8 }}
        />
        <h1 className="page-title">Campaigns Update</h1>
        <p className="page-lead">
          Tell us which programs you&apos;re running and the price point for
          each one.
        </p>
      </PageHero>

      <section className="section" style={{ paddingTop: 56 }}>
        <div className="container" style={{ maxWidth: 900 }}>
          <p className="page-lead" style={{ marginBottom: 32 }}>
            Add up to five campaigns with the price for each.
          </p>
          <LeadLogicForm campaign="CUPDATE" loaderSrc="/CRM-form.min.js" labels={FIELD_LABELS} />
        </div>
      </section>
    </div>
  )
}
