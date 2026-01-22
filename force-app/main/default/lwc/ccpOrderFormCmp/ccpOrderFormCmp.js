import { LightningElement, api, track } from 'lwc';
import getOrgId from '@salesforce/apex/OrderFormController.getOrgId';

const TAX_RATES = {
    'VN': { name: 'VAT', rate: 0.10 },
    'AU': { name: 'GST', rate: 0.10 },
    'US': { name: 'Sales Tax (Est.)', rate: 0.08 },
    'CA': { name: 'GST/HST', rate: 0.13 },
    'CN': { name: 'VAT', rate: 0.13 },
    'FR': { name: 'TVA', rate: 0.20 },
    'DE': { name: 'VAT', rate: 0.19 }
};

const HOURLY_RATE = 150; // Example hourly rate

export default class CcpOrderFormCmp extends LightningElement {
  showSpinner = false;
  requestOrder = true;
  @api contact = {};
  orderInfo = {};
  dataSubmission = [];
  
  @track selectedCountry = '';
  @track subtotal = 0;
  @track taxAmount = 0;
  @track totalAmount = 0;
  @track taxLabel = 'Tax';

  contractTermOptions = [
    {label: '3 Months', value: '3'},
    {label: '6 Months', value: '6'},
    {label: '12 Months', value: '12'},
  ];
  
  countryOptions = [
      { label: 'Vietnam', value: 'VN' },
      { label: 'Australia', value: 'AU' },
      { label: 'United States', value: 'US' },
      { label: 'Canada', value: 'CA' },
      { label: 'China', value: 'CN' },
      { label: 'France', value: 'FR' },
      { label: 'Germany', value: 'DE' }
  ];

  value = ['3'];

  handleTermChange(event) {
    this.template.querySelector('[data-name="term"]').value = event.detail.value;
    this.orderInfo.term = event.detail.value;
  }

  handleFirstNameChange(event) {
    this.contact.firstName = event.target.value;
  }
  handleLastNameChange(event) {
    this.contact.lastName = event.target.value;
  }
  handleEmailChange(event) {
    this.contact.email = event.target.value;
  }
  handlePhoneChange(event){
    this.contact.phone = event.target.value
  }

  handleCountryChange(event) {
      this.selectedCountry = event.detail.value;
      this.calculateTotals();
  }

  handleTotalHoursChange(event) {
    this.orderInfo.totalHours = Number(event.target.value);
    this.calculateTotals();
  }

  calculateTotals() {
      const hours = this.orderInfo.totalHours || 0;
      this.subtotal = hours * HOURLY_RATE;
      
      if (this.selectedCountry && TAX_RATES[this.selectedCountry]) {
          const taxInfo = TAX_RATES[this.selectedCountry];
          this.taxLabel = `${taxInfo.name} (${(taxInfo.rate * 100).toFixed(0)}%)`;
          this.taxAmount = this.subtotal * taxInfo.rate;
      } else {
          this.taxLabel = 'Tax';
          this.taxAmount = 0;
      }
      
      this.totalAmount = this.subtotal + this.taxAmount;
  }

  renderedCallback() {
    getOrgId().then(result=> {
      // console.log(result);
      this.orderInfo.orgId = result;
    })
  }
  handleFormSubmit() {
    this.dataSubmission = [this.contact, this.orderInfo, {
        country: this.selectedCountry,
        subtotal: this.subtotal,
        tax: this.taxAmount,
        total: this.totalAmount
    }];
    console.log('Submitting:', JSON.stringify(this.dataSubmission));
    // Add actual submission logic here
  }
}