/** Starts an active-watch session using wall-clock timestamps. */
export function startAdWatch(now, isVisible) {
  return {
    startedAt: now,
    activeWatchMs: 0,
    activeSince: isVisible ? now : null,
  }
}

/** Returns accumulated visible watch time without mutating the session. */
export function getActiveWatchMs(session, now) {
  if (!session) return 0
  const activeSegment = session.activeSince === null ? 0 : Math.max(0, now - session.activeSince)
  return session.activeWatchMs + activeSegment
}

/** Pauses or resumes a session while accumulating only completed active segments. */
export function setAdWatchActive(session, isActive, now) {
  if (!session) return session
  if (isActive && session.activeSince === null) {
    return { ...session, activeSince: now }
  }
  if (!isActive && session.activeSince !== null) {
    return {
      ...session,
      activeWatchMs: getActiveWatchMs(session, now),
      activeSince: null,
    }
  }
  return session
}

/** Verifies duration, watching state, and uniqueness before an ad reward is accepted. */
export function isAdWatchVerified({ watchedMs, duration, adStatus, alreadyCredited }) {
  return Number.isFinite(watchedMs)
    && Number.isFinite(duration)
    && duration > 0
    && watchedMs >= duration * 1000 - 500
    && adStatus === 'watching'
    && !alreadyCredited
}
