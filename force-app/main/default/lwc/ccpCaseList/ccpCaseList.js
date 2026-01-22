import { LightningElement, api, track } from "lwc";
import { notifyRecordUpdateAvailable } from "lightning/uiRecordApi";
import getCases from "@salesforce/apex/CcpCaseController.getCases";
import {
  showError,
  customDE,
  showSuccess,
  openCaseStts,
  closedCaseStts,
} from "c/ccpUtils";

const readyCaseStt = {
  "Ready For Testing": "ready",
};
export default class CcpCaseList extends LightningElement {
  @api contract;
  @api conExpired;
  @track retrieveCases;
  @track cases = [];
  cCtnCls = "slds-col slds-p-horizontal_small slds-size_1-of-5"; // case container classes
  viewOpts = [
    { label: "Open cases", value: "open" },
    { label: "Closed cases", value: "closed" },
    { label: "Required estimation approval cases", value: "estimation" },
    { label: "Required accept testing cases", value: "ready" },
  ];
  focusView = "open";
  modalOpen = false;
  showOpenCases = true;

  get sttTitles() {
    return Object.keys(
      this.focusView === "closed"
        ? closedCaseStts
        : this.focusView === "ready"
        ? readyCaseStt
        : openCaseStts
    );
  }

  connectedCallback() {
    if (!this.conExpired) {
      this.initCases(openCaseStts, this.cases);
      this.fetchCases();
    }
  }

  // Init cases with status. Note: clear the array first
  initCases(statuses, target) {
    // target = [];
    Object.keys(statuses).forEach((sttKey) => {
      target.push({
        sttLabel: sttKey,
        sttVal: statuses[sttKey],
        caseClass: "case--" + statuses[sttKey],
        cases: [],
      });
    });
  }

  async fetchCases() {
    customDE(this, "loading", true);
    getCases()
      .then((data) => {
        this.retrieveCases = data;
        this.distributeCases(data, this.cases, this.focusView);
      })
      .catch((error) => {
        console.log("fetchCases error", error);
        showError(this, error?.body?.message);
      })
      .finally(() => {
        customDE(this, "loading", false);
      });
  }

  // Push cases by status
  distributeCases(data, cases, focusView) {
    // Create a map for quick lookup by status
    const sttMap = new Map();
    cases.forEach((c) => sttMap.set(c.sttLabel, c));
    const isFocusValid = (c) => {
      return (
        ["open", "closed"].includes(focusView) ||
        (focusView === "estimation" && !c.estStatus) ||
        (focusView === "ready" && c.status === "Ready For Testing")
      );
    };

    data.forEach((c) => {
      if (isFocusValid(c)) {
        const sttMapItem = sttMap.get(c.status);
        if (sttMapItem) sttMapItem.cases.push(c);
      }
    });
    cases = [...sttMap.values()];
  }

  changeView(e) {
    this.focusView = e.detail.value;
    this.updateCases(true);
  }

  updateCases(distributeHere) {
    this.cases = [];
    const caseStts =
      this.focusView === "closed"
        ? closedCaseStts
        : this.focusView === "ready"
        ? readyCaseStt
        : openCaseStts;
    this.initCases(caseStts, this.cases);
    if (distributeHere)
      this.distributeCases(this.retrieveCases, this.cases, this.focusView);
  }

  refreshFromChild() {
    this.refresh(false);
  }
  refreshHere() {
    this.refresh(true);
  }

  refresh(showNoti) {
    notifyRecordUpdateAvailable([{}])
      .then(async () => {
        await this.fetchCases();
        this.updateCases();
        if (showNoti) showSuccess(this, "Refreshed case list.");
      })
      .catch((error) => {
        showError(this, error?.body?.message);
      });
  }

  raiseCase() {
    this.modalOpen = true;
  }

  closeModal() {
    this.modalOpen = false;
  }

  renew() {
    customDE(this, "renewcontract");
  }
}