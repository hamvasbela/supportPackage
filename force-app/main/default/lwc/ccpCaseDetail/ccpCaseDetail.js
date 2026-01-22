import { LightningElement, api, track } from "lwc";
import { notifyRecordUpdateAvailable } from "lightning/uiRecordApi";
import upsertCase from "@salesforce/apex/CcpCaseController.upsertCase";
import getClientComms from "@salesforce/apex/CcpCaseController.getClientComms";
import createClientComm from "@salesforce/apex/CcpCaseController.createClientComm";
import {
  getValueFromEvent,
  customDE,
  showSuccess,
  showError,
  caseTypes,
  casePriors,
  handleKeydown,
} from "c/ccpUtils";

export default class CcpCaseDetail extends LightningElement {
  @api caseDetail;
  @api tz;
  @api lc;
  @api caseClass;
  @api needEst;
  @api readyStt;

  @track dcase; // detail case
  @track clientCommM;
  @track newClientComm = {
    caseId: "",
    question: "",
    type: "Communicate",
    fileModel: undefined,
  };

  formats = [
    "size",
    "bold",
    "italic",
    "underline",
    "strike",
    "list",
    "indent",
    "align",
    "link",
    "color",
  ];

  currentDate;
  types = caseTypes;
  priors = casePriors;
  showSpinner = false;
  isRendered = false;

  get hasFile() {
    return this.newClientComm.fileModel;
  }

  get sendEnqDisabled() {
    return !this.hasFile && !this.newClientComm.question;
  }

  connectedCallback() {
    this.dcase = JSON.parse(JSON.stringify(this.caseDetail));
    this.newClientComm.caseId = this.dcase.id;
    this.fetchClientComms();
    this.currentDate = new Date().toLocaleString(this.lc, {
      timeZone: this.tz,
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  renderedCallback() {
    if (this.isRendered) return;
    this.template.querySelector(".slds-modal")?.focus();
    this.isRendered = true;
  }

  fetchClientComms() {
    this.showSpinner = true;

    getClientComms({ caseId: this.dcase.id })
      .then(async (data) => {
        this.clientCommM = await this.groupClientComms(data);
        const chatboxCtnEl = this.template.querySelector(".ccp-chatbox-ctn");
        setTimeout(() => {
          if (chatboxCtnEl) {
            chatboxCtnEl.scrollTop = chatboxCtnEl.scrollHeight - chatboxCtnEl.clientHeight;
          }
        }, 100);
      })
      .catch((error) => {
        console.log("error", error);
        showError(this, error?.body?.message);
      })
      .finally(() => {
        this.showSpinner = false;
      });
  }

  async groupClientComms(rawComms) {
    // 1. Group Communications by displayDate using reduce
    const groupsMap = rawComms.reduce((map, cc) => {
      const comm = {
        ...cc,
        isClient: !cc.answer,
      };

      const createdDate = new Date(cc.createdDate);
      const dayDifference = this.getDayDifference(createdDate);

      let displayDate = this.convertDate(createdDate); // Fallback format

      if (dayDifference === 0) {
        displayDate = "Today";
      } else if (dayDifference === -1) {
        displayDate = "Yesterday";
      }

      let group = map.get(displayDate);

      if (!group) {
        group = {
          displayDate,
          ccs: [],
          sortKey: createdDate.getTime(),
        };
        map.set(displayDate, group);
      }

      group.ccs.push(comm);
      return map;
    }, new Map());

    // 2. Convert Map values to an array for sorting
    const groups = Array.from(groupsMap.values());

    // 3. Sort: oldest → newest, with Yesterday & Today at the end
    groups.sort((a, b) => {
      const dateA = a.sortKey;
      const dateB = b.sortKey;

      // Custom sort logic to push Today/Yesterday to the end
      const isTodayA = a.displayDate === "Today";
      const isTodayB = b.displayDate === "Today";
      const isYestA = a.displayDate === "Yesterday";
      const isYestB = b.displayDate === "Yesterday";

      // Prioritize Today (1) over Yesterday (0) over Regular (-1)
      const rankA = isTodayA ? 1 : isYestA ? 0 : -1;
      const rankB = isTodayB ? 1 : isYestB ? 0 : -1;

      if (rankA !== rankB) {
        return rankA - rankB; // Push higher rank (Today/Yesterday) to end
      }

      // For groups with the same rank (or both regular), sort by time (oldest first)
      return dateA - dateB;
    });

    return groups;
  }

  convertDate(date) {
    return new Date(date).toLocaleString(this.lc, {
      timeZone: this.tz,
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  // Handle getting day difference between today and client communication date
  getDayDifference(date) {
    return Math.floor((new Date() - new Date(date)) / (1000 * 60 * 60 * 24));
  }

  handleKeydown(e) {
    handleKeydown(this, e);
  }

  cancel() {
    customDE(this, "close");
  }

  changeInp(e) {
    const val = getValueFromEvent(e);
    this.dcase[e.target.name] = val;
  }

  // Update case
  save() {
    this.showSpinner = true;
    let requestStr = JSON.stringify(this.dcase);
    upsertCase({ requestStr: requestStr })
      .then(() => {
        showSuccess(this, "Updated case successfully.");
        customDE(this, "refreshcases", null, true, true);
        this.cancel();
      })
      .catch((error) => {
        showError(this, error?.body?.message);
      })
      .finally(() => {
        this.showSpinner = false;
      });
  }

  // Enquiry handle

  get sendEnquiryDisabled() {
    return !this.clientComm || !this.clientComm.question;
  }

  changeQ(e) {
    this.newClientComm.question = getValueFromEvent(e);
  }

  uploadFile(e) {
    this.newClientComm.fileModel = e.detail.file;
  }

  deleteFile() {
    this.newClientComm.fileModel = undefined;
  }

  sendEnq() {
    this.showSpinner = true;
    const requestStr = JSON.stringify(this.newClientComm);
    createClientComm({ requestStr: requestStr })
      .then(() => {
        // Clear data
        this.newClientComm = {
          caseId: this.dcase.id,
          question: "",
          type: "Communicate",
          fileModel: undefined,
        };
        this.refreshChatbox();
      })
      .catch((error) => {
        showError(this, error?.body?.message);
      })
      .finally(() => {
        this.newClientComm.communication = "";
        this.showSpinner = false;
      });
  }

  refreshChatbox() {
    notifyRecordUpdateAvailable([{ recordId: this.dcase.id }])
      .then(() => {
        this.fetchClientComms();
      })
      .catch((error) => {
        showError(this, error?.body?.message);
      });
  }

  openApprove() {
    customDE(this, "openconfirm", "confirmEst");
  }

  openAccept() {
    customDE(this, "openconfirm", "confirmTest");
  }

  renew() {
    customDE(this, "renewcontract", {}, true, true);
  }
}