import { LightningElement, api } from "lwc";
import { customDE, handleKeydown } from "c/ccpUtils";

export default class CcpConfirm extends LightningElement {
  @api title;
  @api name;
  @api description;
  @api yesLabel;
  @api noLabel;

  reason;
  isReject = false;
  isRendered = false;
  showSpinner = false;

  get isSaveReasonDisabled() {
    return !this.reason;
  }

  renderedCallback() {
    if (this.isRendered) return;
    this.template.querySelector(".slds-modal")?.focus();
    this.isRendered = true;
  }

  handleKeydown(e) {
    handleKeydown(this, e);
  }

  cancel() {
    customDE(this, "close");
  }

  back() {
    this.isReject = false;
  }

  yes() {
    customDE(this, "confirm", { name: this.name, isApprove: true });
  }

  no() {
    this.isReject = true;
  }

  updateReason(e) {
    this.reason = e.detail.value;
  }

  sendReason() {
    customDE(this, "confirm", {
      name: this.name,
      isApprove: false,
      reason: this.reason,
    });
  }

  @api loading(e) {
    this.showSpinner = e;
  }
}