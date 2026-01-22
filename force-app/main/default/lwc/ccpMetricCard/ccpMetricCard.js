import { LightningElement, api } from 'lwc';

export default class CcpMetricCard extends LightningElement {
    @api title;
    @api value;
    @api icon;
    @api trend; // Number, positive or negative
    @api variant = 'primary'; // primary, success, warning, danger

    get iconClass() {
        // Returns a class that sets the background color of the icon circle based on variant
        return `icon-container bg-${this.variant}`;
    }

    get trendClass() {
        if (!this.trend) return '';
        return this.trend > 0 ? 'text-success' : 'text-danger';
    }
}