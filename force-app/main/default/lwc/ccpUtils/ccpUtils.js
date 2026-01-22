// v1.0.0 - CCP Support (support@crosscloudpartners.com - Cross Cloud Partners) - 6 Feb 2021
// Desc: Create new
// v1.0.1 - Jacky Lee (jacky.lee@crosscloudpartners.com - Cross Cloud Partners) - 30 Apr 2023
// Desc:
// - Add datediff function
// v1.0.2 - Hilbert Nguyen (hilbert.nguyen@crosscloudpartners.com - Cross Cloud Partners) - 15 Dec 2023
// Desc:
// - Add handleKeyDown function
// v1.0.3 - Hilbert Nguyen (hilbert.nguyen@crosscloudpartners.com - Cross Cloud Partners) - 12 Aug 2024
// Desc:
// - Add showSuccess, showError, showInfo, showWarning, customDE, handleKeydown
import { ShowToastEvent } from "lightning/platformShowToastEvent";
import getOrgAndUserInfo from "@salesforce/apex/CcpContractController.getOrgAndUserInfo";

let orgInfoPromise = null;
let orgInfo = null;
const fetchOrgAndUserInfo = async () => {
  if (orgInfo) {
    // Return cached orgInfo if already fetched
    return Promise.resolve(orgInfo);
  }
  if (!orgInfoPromise) {
    // Fetch metadata and cache it
    orgInfoPromise = await getOrgAndUserInfo()
      .then((data) => {
        orgInfo = JSON.parse(data);
      })
      .catch((error) => {
        console.error("Error fetching org and user information:", error);
        orgInfoPromise = null; // Reset promise if there was an error
        throw error;
      });
  }
  return orgInfoPromise;
};
fetchOrgAndUserInfo();

const getValueFromEvent = function (event) {
  let result;
  if (event.target && event.target.type) {
    if (event.target.type === "checkbox" || event.target.type === "toggle") {
      return event.target.checked;
    } else if (event.target.type === "number") {
      return Number(event.target.value);
    } else {
      return event.target.value;
    }
  }
  if (event.detail) {
    if (event.detail.selectedValue) {
      result = event.detail.selectedValue;
    } else if (event.detail.value) {
      result = event.detail.value;
    } else if (event.detail.selectedValues) {
      result = [];
      event.detail.selectedValues.forEach((item) => {
        result.push(item.value);
      });
    }
  }
  return result;
};

const datediff = function (firstDate, secondDate) {
  const dateRemain =
    Math.round((secondDate - firstDate) / (1000 * 60 * 60 * 24)) + 1;
  if (dateRemain < 0) return 0;
  else return dateRemain;
};

// Handle Key Down Behaviour
const handleKeyDown = function (event, component) {
  // Escape modal
  if (event.code === "Escape") {
    component.showModal = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }
};

// Show success toast message
const showSuccess = (component, successMsg) => {
  component.dispatchEvent(
    new ShowToastEvent({
      title: "Success",
      message: successMsg || "Successfully updated.",
      variant: "success",
    })
  );
};

// Show error toast message
const showError = (component, errorMsg) => {
  component.dispatchEvent(
    new ShowToastEvent({
      title: "Error",
      message: errorMsg || "Something went wrong.",
      variant: "error",
    })
  );
};

// Show info toast message
const showInfo = (component, infoMsg) => {
  component.dispatchEvent(
    new ShowToastEvent({
      title: "Info",
      message: infoMsg || "There is an info.",
    })
  );
};

// Show info toast message
const showWarning = (component, warningMsg) => {
  component.dispatchEvent(
    new ShowToastEvent({
      title: "Warning",
      message: warningMsg || "There is a warning.",
      variant: "warning",
    })
  );
};

// Custom dispatch event
const customDE = (
  component,
  eventName,
  detail,
  bubbles = false,
  composed = false
) => {
  component.dispatchEvent(
    new CustomEvent(eventName, {
      detail,
      bubbles,
      composed,
    })
  );
};

// Handle key down
const handleKeydown = (component, e) => {
  if (e.code === "Escape") {
    e.preventDefault();
    e.stopImmediatePropagation();
    customDE(component, "close");
  }
};

const caseTypes = [
  { label: "Support Only", value: "Support Only" },
  { label: "Training", value: "Training" },
  { label: "Support and Training", value: "Support and Training" },
  { label: "Technincal Issue", value: "Technical Issue" },
];
const casePriors = [
  { label: "High", value: "High" },
  { label: "Medium", value: "Medium" },
  { label: "Low", value: "Low" },
];

const openCaseStts = {
  New: "new",
  Planned: "planned",
  "In Progress": "inProgress",
  "Ready For Testing": "ready",
  Accepted: "accepted",
};
const closedCaseStts = {
  "On Hold": "hold",
  "Not Required": "notRequired",
  "Not Supported": "notSupported",
  Rejected: "rejected",
  Done: "done",
};

export {
  orgInfo,
  getValueFromEvent,
  datediff,
  handleKeyDown,
  showSuccess,
  showError,
  showInfo,
  showWarning,
  customDE,
  handleKeydown,
  caseTypes,
  casePriors,
  openCaseStts,
  closedCaseStts,
};