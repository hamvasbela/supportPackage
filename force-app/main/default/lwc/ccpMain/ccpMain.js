import { LightningElement, track } from "lwc";
import { NavigationMixin } from "lightning/navigation";
import { subscribe, unsubscribe, onError, setDebugFlag, isEmpEnabled } from 'lightning/empApi';
import getContract from "@salesforce/apex/CcpContractController.getContract";
import { orgInfo, showToast } from "c/ccpUtils";

export default class CcpMain extends NavigationMixin(LightningElement) {
  @track selectedNav = "overview";
  contract;
  isContractFetched = false;
  showSpinner = false;
  conExpired = false;

  subscription = {};
  channelName = '/event/Case_Update__e'; // Example channel

  get isPage() {
    return {
      overview: this.selectedNav === "overview",
      caseList: this.selectedNav === "caseList",
      dashboard: this.selectedNav === "dashboard",
      contract: this.selectedNav === "contract",
    };
  }

  get metrics() {
    // TODO: Connect to real data from Apex if available
    return [
        { id: 1, title: 'Check carried out', value: '30', icon: 'utility:check', variant: 'primary', trend: 12 },
        { id: 2, title: 'Turnover', value: '24$', icon: 'utility:money', variant: 'success', trend: 8 },
        { id: 3, title: 'Invoices', value: '50$', icon: 'utility:description', variant: 'warning', trend: -2 },
        { id: 4, title: 'Pending Payment', value: '39$', icon: 'utility:currency', variant: 'danger', trend: 5 }
    ];
  }

  connectedCallback() {
    this.handleSubscribe();
    this.showSpinner = true;
    getContract()
      .then((data) => {
        this.isContractFetched = true;
        if (data) this.contract = data;
        else this.conExpired = true;
      })
      .catch(() => {
        this.conExpired = true;
      })
      .finally(() => {
        this.showSpinner = false;
      });
  }

  disconnectedCallback() {
    this.handleUnsubscribe();
  }

  handleSubscribe() {
    // Standard error handler for the EMP API
    onError((error) => {
        console.error('EMP API error: ', JSON.stringify(error));
    });

    // Subscribe to the platform event
    subscribe(this.channelName, -1, (response) => {
        console.log('New message received: ', JSON.stringify(response));
        showToast(this, 'System Update', 'New case activity detected. Refreshing...', 'info');
        // If we are on the case list, we could trigger a refresh via a shared service or event
        const manager = this.template.querySelector('c-ccp-case-manager');
        if (manager) manager.handleRefresh();
    }).then((subscription) => {
        this.subscription = subscription;
    });
  }

  handleUnsubscribe() {
    unsubscribe(this.subscription, (response) => {
        console.log('Unsubscribed: ', JSON.stringify(response));
    });
  }

  handleNavigate(event) {
    this.selectedNav = event.detail;
  }

  renewContract() {
    console.log('renewContract');
    try {
      const url =
        "https://ccpsupport-dev-ed.my.site.com/renewcontract/s/?" +
        "orgId=" +
        orgInfo.orgId.substring(0, 15) +
        "&firstName=" +
        orgInfo.uFirstname +
        "&lastName=" +
        orgInfo.uLastname +
        "&email=" +
        orgInfo.uEmail;
      console.log("Renewal URL: ", url);
      this[NavigationMixin.Navigate](
        {
          type: "standard__webPage",
          attributes: {
            url: url,
          },
        },
        false
      );
    } catch (error) {
      console.error("Error in contract renewal navigation: ", error);
    }
  }
}