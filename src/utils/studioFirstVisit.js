export const INTRO_SEEN_KEY = 'kel-home-intro-last-local-day'
export const VISITOR_ROLE_KEY = 'kel-visitor-role'

export function consumeStudioFirstVisitReset() {
  const url = new URL(window.location.href)
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)
  const studioMode = url.searchParams.get('preview') === 'true' || url.searchParams.get('editMode') === 'local'
  if (!local || !studioMode || url.pathname !== '/' || url.searchParams.get('studioFirstVisit') !== '1') {
    return false
  }

  url.searchParams.delete('studioFirstVisit')
  window.history.replaceState(window.history.state, '', url)
  try {
    window.localStorage.removeItem(INTRO_SEEN_KEY)
    window.localStorage.removeItem(VISITOR_ROLE_KEY)
  } catch { /* Replay still works if storage is unavailable. */ }
  return true
}
