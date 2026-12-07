import { html, nothing, render } from 'lit'
import './StatusSection.css'
import 'solid-ui/components/error-state'

type ErrorOptions = {
  title?: string
  details?: string
  onRetry?: () => void
}

let nextStatusId = 0

export function getStatusSection(root: ParentNode = document){
  let errorFocusTarget: HTMLElement | null = null

  function showError(message: string, options: ErrorOptions = {}) {
    const statusSection = root.querySelector<HTMLElement>('.sourcePaneStatus')
    if (statusSection) {
      const currentError = statusSection.querySelector('solid-ui-error-state')
      // Preserve startup recovery actions when a background content request fails.
      if (currentError?.getAttribute('title') && !options.title) return
      let activeElement = statusSection.ownerDocument.activeElement
      while (activeElement?.shadowRoot?.activeElement) {
        activeElement = activeElement.shadowRoot.activeElement
      }
      let focusAncestor: Node | null = activeElement
      while (focusAncestor && focusAncestor !== statusSection) {
        focusAncestor = focusAncestor.parentNode
          ?? (focusAncestor instanceof ShadowRoot ? focusAncestor.host : null)
      }
      errorFocusTarget = activeElement instanceof HTMLElement && focusAncestor !== statusSection
        ? activeElement
        : null
      statusSection.dataset.visible = 'true'
      render(html`
        <solid-ui-error-state title=${options.title ?? ''} message=${message} @close=${clearError}>
          ${options.onRetry
            ? html`<button type="button" @click=${options.onRetry}>Try again</button>`
            : nothing}
          ${options.details
            ? html`<details><summary>Technical details</summary><pre>${options.details}</pre></details>`
            : nothing}
        </solid-ui-error-state>
      `, statusSection)
    }
  }

  function showStatus(message: string) {
    const statusSection = root.querySelector<HTMLElement>('.sourcePaneStatus')
    if (statusSection) {
      statusSection.dataset.visible = 'true'
      render(html`<p class="sourcePaneStatusMessage">${message}</p>`, statusSection)
    }
  }

  function clearError() {
    const statusSection = root.querySelector<HTMLElement>('.sourcePaneStatus')
    if (statusSection) {
      statusSection.dataset.visible = 'false'
      render(nothing, statusSection)
    }
    const focusTarget = errorFocusTarget
    errorFocusTarget = null
    if (focusTarget?.isConnected && !focusTarget.hasAttribute('disabled')) {
      focusTarget.focus()
    }
  }

  function renderStatusSection(id = 'source-pane-status') {
    return html`
      <section
        id=${id || `source-pane-status-${++nextStatusId}`}
        class="sourcePaneStatus"
        data-visible="false"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
      </section>
    `
  }
  return {
    renderStatusSection,
    showError,
    showStatus,
    clearError
  }
}
