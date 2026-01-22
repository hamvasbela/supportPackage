import { LightningElement, api, track } from 'lwc';

export default class CcpListView extends LightningElement {
    _cases = [];
    
    @api totalCount = 0;
    @api pageNumber = 1;
    @api pageSize = 10;
    @api sortDirection = 'desc';
    @api sortedBy = 'createdDate';

    @api 
    get cases() {
        return this._cases;
    }
    set cases(val) {
        if (val) {
            this._cases = val.map(c => ({
                ...c,
                statusClass: this.getStatusClass(c.status)
            }));
            // handleSort removed - let parent handle it if server-side
        }
    }

    getStatusClass(status) {
        let base = 'status-badge ';
        switch(status?.toLowerCase()) {
            case 'new': return base + 'status-new';
            case 'in progress': return base + 'status-progress';
            case 'closed': return base + 'status-closed';
            case 'waiting': return base + 'status-waiting';
            default: return base + 'status-default';
        }
    }

    get isSortByCaseNumber() { return this.sortedBy === 'caseNumber' || this.sortedBy === 'CaseNumber'; }
    get isSortBySubject() { return this.sortedBy === 'subject' || this.sortedBy === 'Subject'; }
    get isSortByDate() { return this.sortedBy === 'createdDate' || this.sortedBy === 'CreatedDate'; }
    get isSortByStatus() { return this.sortedBy === 'status' || this.sortedBy === 'Status'; }

    get showingRange() {
        const start = ((this.pageNumber - 1) * this.pageSize) + 1;
        const end = Math.min(this.pageNumber * this.pageSize, this.totalCount);
        return this.totalCount === 0 ? '0' : `${start}-${end}`;
    }

    get isFirstPage() {
        return this.pageNumber <= 1;
    }

    get isLastPage() {
        return (this.pageNumber * this.pageSize) >= this.totalCount;
    }

    onHandleSort(event) {
        const field = event.currentTarget.dataset.field;
        if (!field) return;

        let direction = 'asc';
        if (this.sortedBy === field) {
            direction = this.sortDirection === 'asc' ? 'desc' : 'asc';
        }

        this.dispatchEvent(new CustomEvent('sort', {
            detail: { field: field, direction: direction }
        }));
    }

    handleNext() {
        this.dispatchEvent(new CustomEvent('pagechange', {
            detail: { pageNumber: this.pageNumber + 1 }
        }));
    }

    handlePrev() {
        this.dispatchEvent(new CustomEvent('pagechange', {
            detail: { pageNumber: this.pageNumber - 1 }
        }));
    }

    handleRowClick(event) {
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(new CustomEvent('rowaction', {
            detail: { id: id, action: 'view' }
        }));
    }
}