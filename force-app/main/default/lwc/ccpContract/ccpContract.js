import { LightningElement, api } from "lwc";
import TIME_ZONE from "@salesforce/i18n/timeZone";
import ccpMascot from "@salesforce/resourceUrl/ccpMascot";
import { datediff, customDE } from "c/ccpUtils";

export default class CcpContract extends LightningElement {
  @api contract;
  @api conExpired;

  conNumber;
  startD;
  endD;
  remDays;
  remSpHrs;
  type;
  status;
  tz = TIME_ZONE;
  ccpMascot = ccpMascot;
  isDepleted = false;
  almostExpired = false;
  conExpiredMsg =
    "The Service Support contract has been expired. For continuous and optimal support, please click the button below.";
  almostExpiredMsg =
    "The Service Support contract is approaching expiration, or the support hours are nearly depleted. For continuous and optimal support, please click the button below.";

  get needInform() {
    return this.conExpired || this.almostExpired;
  }

  connectedCallback() {
    if (this.contract) {
      this.conNumber = this.contract.contractNumber;
      this.remSpHrs = this.contract.remSpHrs;
      this.startD = this.contract.startD;
      this.endD = this.contract.endD;
      this.remDays = datediff(Date.now(), Date.parse(this.contract.endD));
      this.type = this.contract.type;
      this.status = this.contract.status;
      if (this.type === "Prepaid Contract") {
        if (this.remDays <= 0 || this.remSpHrs <= 0) {
          this.isDepleted = true;
          this.almostExpired = false;
        } else if (this.remDays <= 5 || this.remSpHrs <= 5) {
          this.almostExpired = true;
          this.isDepleted = false;
        }
      }
    }
  }

  renew() {
    customDE(this, "renewcontract", null, true, true);
  }
}
