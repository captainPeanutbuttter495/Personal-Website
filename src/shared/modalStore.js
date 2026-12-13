// src/shared/modalStore.js
// One tiny store for "which panel is open". Scenes inside a <Canvas> and
// navbars/modals outside it both use it, so no React context is needed.
import { useEffect, useSyncExternalStore } from "react";

let activePanel = null;
const listeners = new Set();

function emit() {
  listeners.forEach((listener) => listener());
}

export function openModal(panelId) {
  activePanel = panelId;
  emit();
}

export function closeModal() {
  if (activePanel === null) return;
  activePanel = null;
  emit();
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getActivePanel() {
  return activePanel;
}

/** Id of the open panel (or null). Closes the panel when the page unmounts. */
export function useActivePanel() {
  const panel = useSyncExternalStore(subscribe, getActivePanel);
  useEffect(() => closeModal, []);
  return panel;
}
