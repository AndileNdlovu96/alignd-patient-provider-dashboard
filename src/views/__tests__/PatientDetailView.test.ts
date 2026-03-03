import { describe, it, expect, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { createTestingPinia } from "@pinia/testing";
import { createRouter, createMemoryHistory } from "vue-router";
import PatientDetailView from "../PatientDetailView.vue";

describe("PatientDetailView", () => {
  it("shows not found message when patient does not exist", async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/patients/:id", component: PatientDetailView }
      ]
    });

    router.push("/patients/does-not-exist");
    await router.isReady();

    const wrapper = mount(PatientDetailView, {
      global: {
        plugins: [
          router,
          createTestingPinia({
            createSpy: vi.fn,
            initialState: {
              patients: {
                patients: [],
                providers: [],
                loading: false,
                error: null,
                filters: { programmeType: "All", programmePhase: "All", query: "" }
              }
            }
          })
        ]
      }
    });

    expect(wrapper.text()).toContain("Patient not found");
  });
});