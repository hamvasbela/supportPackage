import { LightningElement, api, track } from "lwc";
import { showError, showSuccess } from "c/ccpUtils";
import updateCaseStatus from "@salesforce/apex/CcpCaseController.updateCaseStatus";

// Define allowed transitions for customers
const ALLOWED_TRANSITIONS = {
  New: ["Closed"], // Can cancel a new case
  "Ready For Testing": ["Accepted", "New"], // Can accept or reject (re-open)
  // Add more as per business logic
};

export default class CcpKanban extends LightningElement {
  _cases = [];
  _statusGroup = "active";
  @track columns = [];

  isLoaded = true;

  @api
  get statusGroup() {
    return this._statusGroup;
  }
  set statusGroup(value) {
    this._statusGroup = value;
    this.processCases();
  }

  @api
  get cases() {
    return this._cases;
  }
  set cases(value) {
    this._cases = value || [];
    this.processCases();
  }

  // Status definitions
  statusMap = [
    { label: "New", value: "New" },
    { label: "Planned", value: "Planned" },
    { label: "In Progress", value: "In Progress" },
    { label: "Ready For Testing", value: "Ready For Testing" },
    { label: "Accepted", value: "Accepted" },
    { label: "Closed", value: "Closed" },
  ];

  archivedStatusMap = [
    { label: "Rejected", value: "Rejected" },
    { label: "Not Supported", value: "Not Supported" },
  ];

  connectedCallback() {
    this.processCases();
  }

  processCases() {
    if (!this._cases) return;

    // Determine columns and map
    const activeMap = this.statusGroup === "active" ? this.statusMap : this.archivedStatusMap;
    const archivedStatuses = this.archivedStatusMap.map((s) => s.value);

    const colMap = activeMap.map((s) => ({
      label: s.label,
      status: s.value,
      cases: [],
      count: 0,
    }));

    this._cases.forEach((c) => {
      // Filter cases based on status group locally for consistency
      const isArchivedCase = archivedStatuses.includes(c.status);
      if (this.statusGroup === "archived" && !isArchivedCase) return;
      if (this.statusGroup === "active" && isArchivedCase) return;

      const col = colMap.find((x) => x.status === c.status);
      if (col) {
        col.cases.push(c);
        col.count++;
      }
    });
    
    this.columns = [...colMap];
  }

  handleDragStart(event) {
    event.dataTransfer.setData("text/plain", event.target.dataset.id);
    event.dataTransfer.effectAllowed = "move";
    event.target.classList.add("dragging");
  }

  handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    event.currentTarget.classList.add("drag-over");
  }

  handleDragLeave(event) {
    event.currentTarget.classList.remove("drag-over");
  }

  async handleDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove("drag-over");

    const caseId = event.dataTransfer.getData("text/plain");
    const targetStatus = event.currentTarget.dataset.status;

    // Find the case
    const caseItem = this._cases.find((c) => c.id === caseId);
    if (!caseItem) return;

    // Validate Transition
    if (this.isValidTransition(caseItem.status, targetStatus)) {
      // Optimistic update
      this.updateLocalState(caseId, targetStatus);

      try {
        await updateCaseStatus({ caseId: caseId, status: targetStatus });
        showSuccess(this, "Status updated successfully");
        this.dispatchEvent(new CustomEvent("refresh"));
      } catch (error) {
        console.error("Error updating status", error);
        showError(this, "Failed to update status: " + error.body?.message);
        // Revert state on error
        this.updateLocalState(caseId, caseItem.status);
      }
    } else {
      showError(this, `Cannot move from ${caseItem.status} to ${targetStatus}`);
    }

    // Cleanup styles
    this.template.querySelectorAll(".dragging").forEach((el) => el.classList.remove("dragging"));
  }

  updateLocalState(caseId, newStatus) {
    // Clone cases to trigger reactivity
    const newCases = this.cases.map((c) => {
      if (c.id === caseId) {
        return { ...c, status: newStatus };
      }
      return c;
    });
    this.cases = newCases;
    this.processCases();
  }

  isValidTransition(currentStatus, targetStatus) {
    if (currentStatus === targetStatus) return false;
    const allowed = ALLOWED_TRANSITIONS[currentStatus];
    return allowed && allowed.includes(targetStatus);
  }
}
