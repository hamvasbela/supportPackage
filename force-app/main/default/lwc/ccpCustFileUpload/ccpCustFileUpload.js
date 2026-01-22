import { LightningElement, api } from "lwc";
import { customDE } from "c/ccpUtils";

export default class CcpCustFileUpload extends LightningElement {
  @api isDisabled;
  @api isMultiple;

  fileCount = 0;
  formEl;
  inpEl;
  dropzoneEl;
  isExceedLimit = false;
  isRendered = false;

  renderedCallback() {
    if (this.isRendered) return;
    this.formEl = this.template.querySelector(".slds-form-element");
    this.inpEl = this.template.querySelector(".slds-file-selector__input");
    this.dropzoneEl = this.template.querySelector(
      ".slds-file-selector__dropzone"
    );
    this.isRendered = true;
  }

  toggleDropzoneClass(isAdd) {
    if (isAdd) this.dropzoneEl?.classList.add("slds-has-drag-over");
    else this.dropzoneEl?.classList.remove("slds-has-drag-over");
  }

  toggleErrClass(isAdd) {
    if (isAdd) this.formEl?.classList.add("slds-has-error");
    else this.formEl?.classList.remove("slds-has-error");
  }

  dragOver(e) {
    e.preventDefault();
    this.toggleDropzoneClass(true);
  }
  dragLeave(e) {
    e.preventDefault();
    this.toggleDropzoneClass(false);
  }
  drop(e) {
    e.preventDefault();
    this.toggleDropzoneClass(false);
    this.uploadFile();
  }

  uploadFile() {
    if (this.inpEl) {
      for (var i = 0; i < this.inpEl.files.length; i++) {
        const file = this.inpEl.files[i];
        const sizeInKb = parseInt(file.size / 1024); // Calculate size in kbyte
        if (sizeInKb > 3500) {
          // Lightning-input only allows < 3500kb file
          this.isExceedLimit = true;
          this.toggleErrClass(true);
          break;
        } else {
          this.isExceedLimit = false;
          this.toggleErrClass(false);
          const reader = new FileReader();
          reader.onload = () => {
            this.fileCount++; // Use this to track the order of the file
            const base64 = "base64,";
            const content = reader.result.indexOf(base64) + base64.length;
            const fileContent = reader.result.substring(content);
            // Update file
            customDE(this, "uploadfile", {
              file: {
                addedOrder: this.fileCount,
                pathOnClient: file.name,
                title: file.name,
                versionData: fileContent,
                size: sizeInKb,
              },
            });
          };
          reader.readAsDataURL(file);
        }
      }
    }
  }
}