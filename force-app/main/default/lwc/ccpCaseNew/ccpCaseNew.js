import { LightningElement, api, track } from "lwc";
import upsertCase from "@salesforce/apex/CcpCaseController.upsertCase";
import {
  getValueFromEvent,
  datediff,
  customDE,
  handleKeydown,
  showSuccess,
  showError,
  showWarning,
  caseTypes,
  casePriors,
} from "c/ccpUtils";

export default class CcpCaseNew extends LightningElement {
  @api content;
  @api contract;

  @track ncase; // new case
  @track suggestedArticles = [];

  orgInfo;
  remD; // remaining date of the contract
  error;
  types = caseTypes;
  priors = casePriors;
  fileCount = 0;
  fileReload = false;
  showSpinner = false;
  isRendered = false;

  get hasFiles() {
    return this.ncase?.fileL?.length > 0;
  }

  get isSaveDisabled() {
    return (
      !this.isDisabled &&
      (!this.ncase.subject || !this.ncase.description || !this.ncase.prior)
    );
  }

  get isDisabled() {
    if (!this.contract) return true;
    const { type, remSpHrs, endD } = this.contract;
    return (
      (type === "Post Project" || type === "Prepaid Contract") &&
      (remSpHrs <= 0 || datediff(Date.now(), Date.parse(endD) <= 0))
    );
  }

  connectedCallback() {
    this.initCase();
  }

  renderedCallback() {
    if (this.isRendered) return;
    this.template.querySelector(".slds-modal")?.focus();
    this.isRendered = true;
  }

  initCase() {
    this.ncase = {
      subject: "",
      description: "",
      prior: "",
      type: "",
      fileL: [],
    };
    this.suggestedArticles = [];
  }

  changeInp(e) {
    const field = e.target.dataset.name;
    const val = getValueFromEvent(e);
    this.ncase[field] = val;

    if (field === 'subject' && val.length > 5) {
      this.findSuggestions(val);
    }
  }

  findSuggestions(subject) {
    // Mock Article Search (Phase 2 Feature)
    const allArticles = [
      { id: '1', title: 'How to reset your CCP password', snippet: 'To reset your password, navigate to the login page and click "Forgot Password". You will receive an email with instructions.' },
      { id: '2', title: 'Configuring API integration', snippet: 'Follow these steps to generate your unique client ID and secret key for external integration.' },
      { id: '3', title: 'Understanding Support Contracts', snippet: 'Contracts are categorized as Post Project, Prepaid, or Ad-hoc. Each has different billing cycles.' },
      { id: '4', title: 'How to upload multiple files', snippet: 'You can select multiple files at once in the file picker or drag and drop onto the upload zone.' }
    ];

    this.suggestedArticles = allArticles.filter(a => 
      a.title.toLowerCase().includes(subject.toLowerCase()) || 
      subject.toLowerCase().includes(a.title.toLowerCase().split(' ')[0])
    );
  }

  uploadFile(e) {
    this.ncase.fileL.push(e.detail.file);
  }

  async deleteFile(e) {
    this.fileReload = true;
    await this.delFileByCount(e.target.closest("[data-count]").dataset.count);
    this.fileReload = false;
  }

  // Delete file by the order it's selected
  async delFileByCount(order) {
    const files = this.ncase.fileL;
    const index = files.findIndex(
      (file) => file.addedOrder.toString() === order
    );
    if (index !== -1) {
      files.splice(index, 1);
    }
  }

  handleKeydown(e) {
    handleKeydown(this, e);
  }

  cancel() {
    customDE(this, "close");
  }

  saveNNew() {
    this.submit(false);
  }

  save() {
    this.submit(true);
  }

  submit(isSaveOnly) {
    if (!this.isDisabled) {
      this.showSpinner = true;
      const requestStr = JSON.stringify(this.ncase);
      upsertCase({ requestStr })
        .then(() => {
          showSuccess(this, "Successfully request a case.");
          if (isSaveOnly) customDE(this, "close");
          else this.initCase();
        })
        .catch((error) => {
          showError(this, error?.body?.message);
        })
        .finally(() => {
          customDE(this, "refresh");
          this.showSpinner = false;
        });
    } else {
      showWarning(
        this,
        "Contract is expired or running out of support hours. Please click Renew Contract to purchase more."
      );
    }
  }

  renew() {
    customDE(this, "renewcontract", {}, true, true);
  }
}