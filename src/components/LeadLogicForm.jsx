import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { attachMagnetic } from '../lib/attachMagnetic'
import '../styles/contact-form.css'

gsap.registerPlugin(ScrollTrigger)

const widgetSrc = (campaign) => `https://docs.emailagency.com/form/embed/js/form-embed/idom/docs.emailagency.com/akey/dd66202d-6b53-11ed-bdfa-fa163eff53f0/code/${campaign}`

// Loads the loader script + the LlForm widget script once per page load
// (they're global, not per-instance) and resolves once LlForm is ready.
//
// Only ONE campaign can live in a document: every campaign's scripts declare
// the same globals (class LlForm, const instanceDomain). Loading a second set
// throws, leaving the first campaign's class in place, so the new page would
// show, and submit to, the other campaign's form. needsReload() catches that.
let loadedCampaign = null
let scriptsReady = null
const needsReload = (campaign) => loadedCampaign !== null && loadedCampaign !== campaign

function loadScriptsOnce(campaign, loaderSrc) {
  if (!scriptsReady) {
    loadedCampaign = campaign
    scriptsReady = new Promise((resolve) => {
      const loader = document.createElement('script')
      loader.src = loaderSrc
      loader.onload = () => {
        const widget = document.createElement('script')
        widget.src = widgetSrc(campaign)
        widget.onload = () => {
          // The vendor script also starts the form on window.onload. We start
          // it ourselves below, so cancel that or it can run twice.
          window.onload = null
          resolve()
        }
        document.head.appendChild(widget)
      }
      document.body.appendChild(loader)
    })
  }
  return scriptsReady
}

/**
 * LeadLogic form embed. Renders the #ll-form target the vendor script
 * populates, with a thick-border/grow-on-scroll treatment on its fields.
 * Defaults to the contact form (EACONTACT); pass `campaign` and the matching
 * `loaderSrc` to mount a different one. `labels` (field id -> text) overrides
 * the vendor's field labels; keep it a constant so effects don't re-run.
 *
 * A JSX <script> tag doesn't execute (React inserts it as an inert DOM
 * node), so the vendor script has to be added the normal DOM way instead.
 * And form.min.js's own follow-up steps are gated behind DOMContentLoaded
 * (to inject the widget script) and window.onload (to instantiate and show
 * the form) — both of which fire once on the real page load, long before a
 * client-side route change could mount a second instance of this
 * component — so those steps are triggered manually here instead, once per
 * mount, rather than relying on events that won't fire again.
 */
export default function LeadLogicForm({ campaign = 'EACONTACT', loaderSrc = '/form.min.js', labels }) {
  const containerRef = useRef(null)

  useEffect(() => {
    // A different campaign's scripts are already in this document (client-side
    // navigation between form pages): start over with a real page load.
    if (needsReload(campaign)) {
      window.location.reload()
      return
    }
    let cancelled = false
    loadScriptsOnce(campaign, loaderSrc).then(() => {
      if (cancelled) return
      setTimeout(() => {
        if (cancelled) return
        const init = document.createElement('script')
        init.textContent = 'window.Form = new LlForm(); window.Form.initiate();'
        document.head.appendChild(init)
      }, 400)
    })
    return () => { cancelled = true }
  }, [campaign, loaderSrc])

  // #ll-form's fields are injected by the vendor widget on its own timeline
  // (an AJAX call that can land well after this component mounts), so a
  // MutationObserver rather than a fixed timeout is what catches them.
  // Each .form-control starts as a 5x5px box (thick border via
  // contact-form.css) and grows to its natural size as it scrolls into
  // view — a one-shot reveal per field, not a reversible scrub, so a field
  // never shrinks back down under someone mid-typing in it.
  useEffect(() => {
    const seen = new WeakSet()

    const growIn = (field) => {
      if (seen.has(field)) return
      seen.add(field)
      // A fixed tween width would wrap the input below its "$" addon.
      if (field.closest('.input-group')) return
      const { width, height } = field.getBoundingClientRect()
      gsap.set(field, { width: 5, height: 5, overflow: 'hidden' })
      gsap.to(field, {
        width, height,
        duration: 0.7,
        ease: 'power3.out',
        // Hand sizing back to CSS, or the field keeps this pixel width when
        // the window is resized.
        onComplete: () => gsap.set(field, { clearProps: 'width,height,overflow' }),
        scrollTrigger: { trigger: field, start: 'top 90%' },
      })
    }

    const scan = () => {
      containerRef.current?.querySelectorAll('.form-control').forEach(growIn)
    }

    const observer = new MutationObserver(scan)
    if (containerRef.current) {
      observer.observe(containerRef.current, { childList: true, subtree: true })
    }
    scan()

    return () => observer.disconnect()
  }, [])

  // Relabel vendor fields once they arrive. The text check keeps our own edit
  // from re-triggering the observer forever.
  useEffect(() => {
    if (!labels) return

    const scan = () => {
      Object.entries(labels).forEach(([id, text]) => {
        const label = containerRef.current?.querySelector(`label[for="${id}"]`)
        if (label && label.textContent !== text) label.textContent = text
      })
    }

    const observer = new MutationObserver(scan)
    if (containerRef.current) {
      observer.observe(containerRef.current, { childList: true, subtree: true })
    }
    scan()

    return () => observer.disconnect()
  }, [labels])

  // Submit button matches index.css's own vendor-override selector
  // (#form-container .btn-primary / button[type="submit"] / input[type="submit"]),
  // found the same MutationObserver way since it arrives on the widget's own
  // timeline rather than at mount.
  useEffect(() => {
    const wired = new WeakSet()
    const cleanups = []

    const scan = () => {
      containerRef.current
        ?.querySelectorAll('#form-container .btn-primary, #form-container button[type="submit"], #form-container input[type="submit"]')
        .forEach((btn) => {
          if (wired.has(btn)) return
          wired.add(btn)
          cleanups.push(attachMagnetic(btn))
        })
    }

    const observer = new MutationObserver(scan)
    if (containerRef.current) {
      observer.observe(containerRef.current, { childList: true, subtree: true })
    }
    scan()

    return () => {
      observer.disconnect()
      cleanups.forEach((fn) => fn())
    }
  }, [])

  return (
    <div className="contact-form-wrap" ref={containerRef}>
      <div id="ll-form"></div>
    </div>
  )
}
