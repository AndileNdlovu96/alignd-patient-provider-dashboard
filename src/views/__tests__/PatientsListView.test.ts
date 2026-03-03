import { describe, it, expect } from "vitest";
import PatientsListView from "../PatientsListView.vue";
import { usePatientsStore } from "../../stores/patientsStore";
import { mountWithPlugins, stubAsyncAction } from "../../test/testUtils";

describe("PatientsListView", () => {
  async function setup() {
    const { wrapper } = await mountWithPlugins(PatientsListView, {
      routes: [
        { path: "/patients", name: "patients", component: PatientsListView },
        { path: "/patients/:id", name: "patient-detail", component: { template: "<div />" } }
      ],
      initialPath: "/patients"
    });

    const store = usePatientsStore();

    // Prevent onMounted() -> store.bootstrap() from overwriting seeded state
    stubAsyncAction(store, "bootstrap");

    // Seed predictable state
    store.loading = false;
    store.error = null;
    store.resetFilters();

    store.patients = [
      {
        id: "1",
        firstName: "Jane",
        lastName: "Doe",
        fullName: "Jane Doe",
        membershipNumber: "MED-123",
        schemeAdministrator: "Discovery Health",
        dependencyCode: "00",
        program: { name: "X", type: "Respiratory", phase: "Standard Ongoing" },
        address: { line1: "1 Road", line2: null, suburb: null, city: "Johannesburg", province: "Gauteng", postalCode: "2000" },
        providers: [],
        providerCount: 0,
        clinicalSummary: []
      },
      {
        id: "2",
        firstName: "John",
        lastName: "Smith",
        fullName: "John Smith",
        membershipNumber: "MED-999",
        schemeAdministrator: "Discovery Health",
        dependencyCode: "00",
        program: { name: "Y", type: "Cardiac", phase: "Remote Intensive" },
        address: { line1: "2 Road", line2: null, suburb: null, city: "Johannesburg", province: "Gauteng", postalCode: "2000" },
        providers: [],
        providerCount: 0,
        clinicalSummary: []
      }
    ] as any;

    // Let Vue render after seeding
    await wrapper.vm.$nextTick();

    return { wrapper, store };
  }

  it("filters patients by search query", async () => {
    const { wrapper, store } = await setup();

    store.setQuery("Jane");
    await wrapper.vm.$nextTick();

    // When there are results, the table renders and has a tbody row per result
    const rows = wrapper.findAll("tbody tr");
    expect(rows).toHaveLength(1);
    expect(rows[0]!.text()).toContain("Jane Doe");
  });

  it("reset restores full list", async () => {
    const { wrapper, store } = await setup();

    store.setQuery("Jane");
    await wrapper.vm.$nextTick();
    expect(wrapper.findAll("tbody tr")).toHaveLength(1);

    store.resetFilters();
    await wrapper.vm.$nextTick();
    expect(wrapper.findAll("tbody tr")).toHaveLength(2);
  });
});