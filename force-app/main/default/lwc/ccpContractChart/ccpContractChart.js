import { LightningElement, api, track } from "lwc";
import chartjs from "@salesforce/resourceUrl/ChartJs";
import { loadScript } from "lightning/platformResourceLoader";
import { notifyRecordUpdateAvailable } from "lightning/uiRecordApi";
import getChart from "@salesforce/apex/CcpContractController.getChart";
import { showError, customDE } from "c/ccpUtils";

export default class CcpContractChart extends LightningElement {
  @api conExpired;
  @api contract;
  @track charts;
  @track chart;

  chartDraw;
  chartType = "fortnight"; // Default is fornight
  isRendered = false;
  showSpinner = false;

  get wVar() {
    return this.chartType == "week" ? "brand" : "neutral";
  }
  get fVar() {
    return this.chartType == "fortnight" ? "brand" : "neutral";
  }
  get mVar() {
    return this.chartType == "month" ? "brand" : "neutral";
  }

  renderedCallback() {
    if (this.isRendered) return;
    if (!this.conExpired) {
      loadScript(this, chartjs)
        .then(() => {
          this.fetchChartData();
        })
        .catch((error) => {
          showError(this, error?.body?.message);
        });
    }
    this.isRendered = true;
  }

  fetchChartData() {
    this.showSpinner = true;
    getChart()
      .then((data) => {
        this.charts = JSON.parse(data);
        this.updateChart();
      })
      .catch((error) => {
        showError(this, error?.body?.message);
      })
      .finally(() => {
        this.showSpinner = false;
      });
  }

  updateChart() {
    this.chartType = localStorage.getItem("chartType") || this.chartType;
    this.chart = this.charts[this.chartType];

    if (this.chartDraw) {
      this.chartDraw.destroy();
    }
    this.drawChart();
  }

  drawChart() {
    const labels = this.chart.labelL;
    const forecasts = this.chart.forecastL;
    const remainings = this.chart.remL;
    const actuals = this.chart.actualL;

    let canvas = this.template.querySelector("canvas");
    let context = canvas?.getContext("2d");

    if (context) {
      this.chartDraw = new window.Chart(context, {
        type: "line",
        data: {
          labels: labels,
          datasets: [
            {
              data: forecasts,
              label: "Planned Support Hours",
              borderColor: "#3B82F6", // Brand Primary
              lineTension: 0.4, // Smooth curve
              borderWidth: 2,
              pointBackgroundColor: "#3B82F6",
              fill: false,
            },
            {
              data: remainings,
              label: "Remaining Support Hours",
              borderColor: "#F59E0B", // Warning
              lineTension: 0.4,
              borderWidth: 2,
              pointBackgroundColor: "#F59E0B",
              fill: false,
            },
            {
              data: actuals,
              label: "Used Support Hours",
              borderColor: "#10B981", // Success
              lineTension: 0.4,
              borderWidth: 2,
              pointBackgroundColor: "#10B981",
              fill: false,
            },
          ],
        },
        options: {
          title: {
            display: false, // Hidden, using HTML header
          },
          legend: {
            labels: {
                fontColor: '#94A3B8' // text-secondary
            }
          },
          scales: {
            xAxes: [
              {
                gridLines: {
                  display: true,
                  color: 'rgba(255, 255, 255, 0.05)',
                  zeroLineColor: 'rgba(255, 255, 255, 0.1)'
                },
                ticks: {
                    fontColor: '#94A3B8'
                }
              },
            ],
            yAxes: [
              {
                gridLines: {
                    color: 'rgba(255, 255, 255, 0.05)',
                    zeroLineColor: 'rgba(255, 255, 255, 0.1)'
                },
                ticks: {
                  min: 0,
                  fontColor: '#94A3B8'
                },
              },
            ],
          },
          maintainAspectRatio: false,
        },
      });
    }
  }

  changeChartView(e) {
    const chartType = e.target.dataset.id;
    localStorage.setItem("chartType", chartType);
    this.chartType = chartType;
    this.updateChart();
  }

  refresh() {
    notifyRecordUpdateAvailable([{ recordId: this.recordId }])
      .then(() => {
        this.fetchChartData();
      })
      .catch((error) => {
        showError(this, error?.body?.message);
      });
  }

  // renew() {
  //   customDE(this, "renewcontract");
  // }
}