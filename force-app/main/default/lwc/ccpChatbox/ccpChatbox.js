import { LightningElement, api } from "lwc";

export default class CcpChatbox extends LightningElement {
  @api clientCommunication;
  @api tz;

  get isRejectEst() {
    return this.clientCommunication.type === "Reject Estimation";
  }

  get isRejectTesting() {
    return this.clientCommunication.type === "Reject Testing";
  }

  get ctnClasses() {
    return (
      "slds-grid slds-grid_vertical " +
      (this.clientCommunication.isClient ? "slds-text-align_right" : "")
    );
  }
}