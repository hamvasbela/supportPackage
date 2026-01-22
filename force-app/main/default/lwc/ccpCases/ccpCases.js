import { LightningElement, api } from "lwc";

export default class CcpCases extends LightningElement {
  @api cases;
  @api caseClass;
}