import { useCallback, useSyncExternalStore } from 'react'

/**
 * use-handedness — accessibility preferences that most sites ignore:
 * which hand the visitor uses, how much motion they tolerate, how large they need text.
 *
 * Preferences are written on <html> as data attributes, so plain CSS can react to them:
 *   html[data-hand='left'] .fab { left: 1rem; right: auto; }
 *   html[data-motion='reduce'] * { animation: none !important; }
 *
 * No provider needed: a tiny external store shared by every hook call,
 * persisted in localStorage and synced across tabs.
 */

export type Hand = 'right' | 'left'
export type Motion = 'full' | 'reduce'
export type TextSize = 'normal' | 'large'
export type Preferences = { hand: Hand; motion: Motion; text: TextSize }

export type Options = {
  /** localStorage key (default: "use-handedness") */
  storageKey?: string
  /** element that receives the data attributes (default: document.documentElement) */
  target?: () => HTMLElement
}

const DEFAULTS: Preferences = { hand: 'right', motion: 'full', text: 'normal' }
let key = 'use-handedness'
let target: () => HTMLElement = () => document.documentElement

const isBrowser = typeof window !== 'undefined'
const listeners = new Set<() => void>()
let state: Preferences = DEFAULTS

/** first visit: start from what the operating system already says */
function systemDefaults(): Preferences {
  if (!isBrowser) return DEFAULTS
  return {
    ...DEFAULTS,
    motion: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduce' : 'full',
  }
}

function read(): Preferences {
  if (!isBrowser) return DEFAULTS
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null') as Partial<Preferences> | null
    return sanitize({ ...systemDefaults(), ...saved })
  } catch {
    return systemDefaults()
  }
}

function sanitize(p: Partial<Preferences>): Preferences {
  return {
    hand: p.hand === 'left' ? 'left' : 'right',
    motion: p.motion === 'reduce' ? 'reduce' : 'full',
    text: p.text === 'large' ? 'large' : 'normal',
  }
}

function apply(p: Preferences) {
  if (!isBrowser) return
  const d = target().dataset
  d.hand = p.hand
  d.motion = p.motion
  d.text = p.text
}

function emit() {
  listeners.forEach((l) => l())
}

/**
 * Call once, as early as possible (before React renders), to avoid a flash
 * of the wrong layout. Safe to call several times.
 */
export function initPreferences(options: Options = {}): Preferences {
  if (options.storageKey) key = options.storageKey
  if (options.target) target = options.target
  state = read()
  apply(state)
  return state
}

let started = false
function start() {
  if (started || !isBrowser) return
  started = true
  initPreferences()
  // another tab changed the preferences
  window.addEventListener('storage', (e) => {
    if (e.key !== key) return
    state = read()
    apply(state)
    emit()
  })
}

/** update one or more preferences, from anywhere (no hook required) */
export function setPreferences(patch: Partial<Preferences>) {
  start()
  state = sanitize({ ...state, ...patch })
  apply(state)
  if (isBrowser) localStorage.setItem(key, JSON.stringify(state))
  emit()
}

export function getPreferences(): Preferences {
  start()
  return state
}

function subscribe(l: () => void) {
  start()
  listeners.add(l)
  return () => listeners.delete(l)
}

/** all preferences + a setter */
export function usePreferences(): [Preferences, (patch: Partial<Preferences>) => void] {
  const p = useSyncExternalStore(subscribe, getPreferences, () => DEFAULTS)
  return [p, setPreferences]
}

/** just the hand, plus helpers to place things on the hand's side */
export function useHandedness() {
  const [{ hand }] = usePreferences()
  const setHand = useCallback((h: Hand) => setPreferences({ hand: h }), [])
  const toggle = useCallback(() => setPreferences({ hand: getPreferences().hand === 'right' ? 'left' : 'right' }), [])
  return {
    hand,
    setHand,
    toggle,
    /** the side the thumb reaches easily ("right" for right-handed people) */
    near: hand,
    /** the opposite side */
    far: (hand === 'right' ? 'left' : 'right') as Hand,
  }
}

/** true when animations should be reduced (user choice or OS setting) */
export function useReducedMotion(): boolean {
  return usePreferences()[0].motion === 'reduce'
}
