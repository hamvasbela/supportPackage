import { LightningElement } from "lwc";

export default class CcpSidebarNav extends LightningElement {
  isRendered = false;
  navItems = [
    { value: "caseList", label: "Cases", iconName: "utility:case" },
    { value: "dashboard", label: "Dashboard", iconName: "utility:graph" },
    { value: "contract", label: "Contract", iconName: "utility:contract_doc" },
  ];
  renderedCallback() {}

  isExpanded = false;
  collapsedWidth;
  mainCtnEl;
  initMainCtnElWidth;

  renderedCallback() {
    if (this.isRendered) return;
    this.mainCtnEl = this.template.querySelector(".sidebar");
    if (this.mainCtnEl) this.initMainCtnElWidth = this.mainCtnEl.getBoundingClientRect().width;
    new Promise(() => {
      if (this.initMainCtnElWidth) this.mainCtnEl.style.width = this.initMainCtnElWidth + "px";
      this.isRendered = true;
    });
  }

  handleToggle() {
    this.isExpanded = !this.isExpanded;
    if (this.mainCtnEl) {
      this.mainCtnEl.classList.toggle("expanded", this.isExpanded);
      //   if (this.isExpanded) {
      //     this.mainCtnEl.style.removeProperty("width");
      //   } else {
      //     this.mainCtnEl.style.width = this.initMainCtnElWidth + "px";
      //   }
    }
  }

  handleNav(event) {
    const page = event.currentTarget.dataset.page;
    this.dispatchEvent(
      new CustomEvent("navigate", {
        detail: { page },
      })
    );
    // Keep sidebar open when navigating
    this.isExpanded = true;
  }

  // Optional: auto-collapse on transition end if you want
  handleTransitionEnd = () => {
    // not needed for now
  };
}