import { describe, it, expect } from "vitest";
import { mount } from "@vue/test-utils";
import { createTestingPinia } from "@pinia/testing";
import ProvidersListView from "../ProvidersListView.vue";
import { usePatientsStore } from "../../stores/patientsStore";

describe("ProvidersListView", () => {
  function setup() {
    const wrapper = mount(ProvidersListView, {
      global: {
        plugins: [
          createTestingPinia({
            stubActions: false
          })
        ]
      }
    });

    const store = usePatientsStore();

    // Seed store with predictable providers
    store.providers = [
      {
        id: "pr1",
        name: "Alpha Care",
        type: "Nurse",
        patientCount: 2,
        patients: []
      },
      {
        id: "pr2",
        name: "Beta Hospice",
        type: "Hospice",
        patientCount: 1,
        patients: []
      }
    ] as any;

    return { wrapper, store };
  }

  it("filters by provider type", async () => {
    const { wrapper } = setup();

    const select = wrapper.find("select");
    await select.setValue("Nurse");

    const rows = wrapper.findAll("tbody tr");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.text()).toContain("Alpha Care");
  });

  it("filters by search query", async () => {
    const { wrapper } = setup();

    const input = wrapper.find("input");
    await input.setValue("Beta");

    const rows = wrapper.findAll("tbody tr");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.text()).toContain("Beta Hospice");
  });

  it("shows empty state when no providers match", async () => {
    const { wrapper } = setup();

    const input = wrapper.find("input");
    await input.setValue("DoesNotExist");

    const rows = wrapper.findAll("tbody tr");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.text()).toContain("No providers found.");
  });
});