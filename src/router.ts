import { createRouter as _createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";

const routes: RouteRecordRaw[] = [
  { path: "/", redirect: "/patients" },
  { path: "/patients", name: "patients", component: () => import("./views/PatientsListView.vue") },
  { path: "/providers", name: "providers", component: () => import("./views/ProvidersListView.vue") },
  { path: "/:pathMatch(.*)*", name: "not-found", component: () => import("./views/NotFoundView.vue") }
];

export function createRouter() {
  return _createRouter({
    history: createWebHistory(),
    routes
  });
}