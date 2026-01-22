import { LightningElement, api, track } from "lwc";

export default class CcpMulti extends LightningElement {
  @api label;
  @api placeholder;
  @api value;
  @api options;
  @track selectedVals = [];

  comboboxCtn;
  isOpen = false;
  listClicked = false;
  isRendered = false;

  //   get ctnClasses() {
  //     return this.isOpen
  //       ? "slds-combobox slds-dropdown-trigger slds-dropdown-trigger_click slds-is-open"
  //       : "slds-combobox slds-dropdown-trigger slds-dropdown-trigger_click";
  //   }

  renderedCallback() {
    if (this.isRendered) return;
    this.comboboxCtn = this.template.querySelector("[data-id='comboboxCtn']");
    this.isRendered = true;
  }

  openMultiPl(e) {
    this.isOpen = !this.isOpen;
    if (this.isOpen) this.comboboxCtn?.classList.add("slds-is-open");
    else this.comboboxCtn?.classList.remove("slds-is-open");
  }

  closeMultiPl = () => {
    this.isOpen = false;
    this.comboboxCtn?.classList.remove("slds-is-open");
  };

  selectOtp() {}
}