import { LightningElement, api, track } from "lwc";
import { customDE } from "c/ccpUtils";

export default class CcpNav extends LightningElement {
  @api selectedItem;
  @track isExpanded = true;

  itemClass = `slds-grid slds-grid_vertical-align-center slds-p-around--small nav-item`;

  get navHelper() {
    return {
      label: this.isExpanded ? "Expand" : "Collapse",
      icon: this.isExpanded ? "utility:chevronleft" : "utility:chevronright",
      class: `slds-text-color_weak ${this.itemClass} ${
        this.isExpanded ? "" : "slds-grid_align-center"
      } slds-p-around--x-small nav-item-helper`,
    };
  }

  get navItems() {
    return [
      {
        label: "Overview",
        value: "overview",
        icon: "utility:all",
        class: `${this.itemClass} ${this.selectedItem === "overview" ? "selected" : ""}`,
      },
      {
        label: "Cases",
        value: "caseList",
        icon: "utility:case",
        class: `${this.itemClass} ${this.selectedItem === "caseList" ? "selected" : ""}`,
      },
      // {
      //   label: "Dashboard",
      //   value: "dashboard",
      //   icon: "utility:graph",
      //   class: `${this.itemClass} ${this.selectedItem === "dashboard" ? "selected" : ""}`,
      // },
      // {
      //   label: "Contract",
      //   value: "contract",
      //   icon: "utility:service_contract",
      //   class: `${this.itemClass} ${this.selectedItem === "contract" ? "selected" : ""}`,
      // },
    ];
  }

  get navClass() {
    return `slds-grid slds-grid_vertical slds-grid_align-spread slds-border_right side-nav ${
      this.isExpanded ? "expanded" : "collapsed"
    }`;
  }

  toggleNav() {
    this.isExpanded = !this.isExpanded;
  }

  handleNavClick(event) {
    const value = event.currentTarget.dataset.value;
    console.log("value", value);
    customDE(this, "navigate", value);
  }

  handleRenewClick() {
    customDE(this, "renew");
  }
}
