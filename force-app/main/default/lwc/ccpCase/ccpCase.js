import { LightningElement, api } from "lwc";
import TIME_ZONE from "@salesforce/i18n/timeZone";
import LOCALE from "@salesforce/i18n/locale";
import processCaseAction from "@salesforce/apex/CcpCaseController.processCaseAction";
import { showSuccess, showError, customDE } from "c/ccpUtils";

const completedStatus = [
  "Rejected",
  "Accepted",
  "On Hold",
  "Not Required",
  "Not Supported",
  "Done",
];
export default class CcpCase extends LightningElement {
  @api caseDetail;
  @api caseClass;

  caseId;
  caseNumber;
  type;
  prior;
  status;
  subject;
  createdDate;
  estHrs;
  estStatus;
  actualSpHrs;
  tz = TIME_ZONE;
  lc = LOCALE;
  openApprove = false;
  openAccept = false;
  caseDetailOpen = false;

  get ctnClass() {
    return "slds-text-body_small slds-truncate case " + this.caseClass;
  }

  get priorClass() {
    switch (this.prior) {
      case "High":
        return "case__prior--high";
      case "Medium":
        return "case__prior--medium";
      case "Low":
        return "case__prior--low";
      default:
        return "";
    }
  }

  get needEst() {
    return !this.estStatus && this.estHrs && !completedStatus.includes(this.status);
  }

  get readyStt() {
    return this.status === "Ready For Testing";
  }

  get needAction() {
    return this.readyStt || this.needEst;
  }

  connectedCallback() {
    if (this.caseDetail) {
      this.caseId = this.caseDetail.id;
      this.caseNumber = this.caseDetail.caseNumber;
      this.type = this.caseDetail.type;
      this.prior = this.caseDetail.prior;
      this.status = this.caseDetail.status;
      this.subject = this.caseDetail.subject;
      this.createdDate = this.caseDetail.createdDate;
      this.estHrs = this.caseDetail.estHrs;
      this.estStatus = this.caseDetail.estStatus;
      this.actualSpHrs = this.caseDetail.actualSpHrs;
    }
  }

  // Start: Case approval
  openConfirmFromChild(e) {
    this.handleOpenConfirm(e.detail);
  }
  openConfirm(e) {
    e.stopPropagation();
    this.handleOpenConfirm(e.target.name);
  }
  handleOpenConfirm(name) {
    if (name === "confirmEst") {
      this.openApprove = true;
    } else if (name === "confirmTest") {
      this.openAccept = true;
    }
  }
  closeConfirm() {
    this.openApprove = false;
    this.openAccept = false;
  }

  handleConfirmation(e) {
    const confirmEl = this.template.querySelector("c-ccp-confirm");
    confirmEl?.loading(true);
    const { name, isApprove, reason } = e.detail;
    const actionType = name === "est" ? "estimation" : "test" ? "testing" : "";
    const action = isApprove ? "Approve" : "Reject";
    const request = {
      caseId: this.caseId,
      actionType,
      action,
      reason,
    };
    const requestStr = JSON.stringify(request);

    processCaseAction({ requestStr: requestStr })
      .then(() => {
        showSuccess(this, "Processed action successfully.");
      })
      .catch((error) => {
        console.log("processCaseAction error:", error);
        showError(this, "Cannot process action. Please contact your administrator.");
      })
      .finally(() => {
        confirmEl?.loading(false);
        this.closeConfirm();
        customDE(this, "refreshcases", null, true, true);
      });
  }
  // End: Case approval

  // Start: Case approval
  openCase() {
    this.caseDetailOpen = true;
  }

  closeCase() {
    this.caseDetailOpen = false;
  }
}