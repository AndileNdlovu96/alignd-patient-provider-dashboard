import { describe, it, expect } from "vitest";
import ProvidersListView from "../ProvidersListView.vue";
import { usePatientsStore } from "../../stores/patientsStore";
import { mountWithPlugins, stubAsyncAction } from "../../test/testUtils";

describe("ProvidersListView", () => {
  async function setup() {
    const { wrapper } = await mountWithPlugins(ProvidersListView, {
      routes: [{ path: "/providers", name: "providers", component: ProvidersListView }],
      initialPath: "/providers"
    });

    const store = usePatientsStore();

    // If your ProvidersListView also calls store.bootstrap() onMounted, stub it.
    if (typeof (store as any).bootstrap === "function") {
      stubAsyncAction(store, "bootstrap");
    }

    store.providers = [
      {
        id: "pr1",
        name: "Alpha Care",
        type: "Independent Nurse",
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

    await wrapper.vm.$nextTick();

    return { wrapper, store };
  }

  it("filters by provider type", async () => {
    const { wrapper } = await setup();

    const select = wrapper.find("select");
    await select.setValue("Independent Nurse");

    const rows = wrapper.findAll("tbody tr");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.text()).toContain("Alpha Care");
  });

  it("filters by search query", async () => {
    const { wrapper } = await setup();

    const input = wrapper.find("input");
    await input.setValue("Beta");

    const rows = wrapper.findAll("tbody tr");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.text()).toContain("Beta Hospice");
  });

  it("shows empty state when no providers match", async () => {
    const { wrapper } = await setup();

    const input = wrapper.find("input");
    await input.setValue("DoesNotExist");

    const rows = wrapper.findAll("tbody tr");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.text()).toContain("No providers found");
  });
});