import { mount, type MountingOptions } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { createRouter, createMemoryHistory, type RouteRecordRaw } from "vue-router";
import { vi } from "vitest";

/**
 * Creates a Pinia instance for component tests.
 * We use real Pinia (not createTestingPinia) so we can freely:
 * - seed store state
 * - spy/stub specific actions like bootstrap()
 */
export function createTestPinia() {
  const pinia = createPinia();
  setActivePinia(pinia);
  return pinia;
}

/**
 * Creates a deterministic router for tests (memory history).
 * This avoids relying on browser APIs and fixes "router injection not found".
 */
export function createTestRouter(routes: RouteRecordRaw[], initialPath = "/") {
  const router = createRouter({
    history: createMemoryHistory(),
    routes
  });

  router.push(initialPath);
  return router;
}

/**
 * Helper to mount a component with Pinia + Router installed.
 */
export async function mountWithPlugins<T>(
  component: any,
  {
    routes = [],
    initialPath = "/",
    mountingOptions = {}
  }: {
    routes?: RouteRecordRaw[];
    initialPath?: string;
    mountingOptions?: MountingOptions<T>;
  } = {}
) {
  const pinia = createTestPinia();
  const router = createTestRouter(routes, initialPath);

  await router.isReady();

  const wrapper = mount(component, {
    global: {
      plugins: [pinia, router]
    },
    ...(mountingOptions as any)
  });

  return { wrapper, pinia, router };
}

/**
 * Small utility: stub an async store action to avoid hitting mockApi during view tests.
 */
export function stubAsyncAction<T extends object, K extends keyof T>(
  obj: T,
  key: K
) {
  const spy = vi.spyOn(obj as any, key as any).mockResolvedValue(undefined);
  return spy;
}